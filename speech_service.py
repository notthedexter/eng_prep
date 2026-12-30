import asyncio
import base64
import io
import os
import wave
from typing import Optional, Tuple

import av
from google import genai
from google.genai import types
from gtts import gTTS

PCM_RATE = 16000
PCM_CHUNK_BYTES = 3200  # 100 ms of 16 kHz mono 16-bit audio
TTS_MIME_WAV = "audio/wav"
TTS_MIME_MP3 = "audio/mpeg"


class SpeechServiceError(Exception):
    """Raised when remote speech-to-text fails."""


def _get_stt_model() -> str:
    return os.getenv("STT_MODEL", "").strip() or "gemini-transcribe-live-1"


def _get_tts_model() -> str:
    return os.getenv("TTS_MODEL", "").strip() or "gemini-3.8-live"


def _get_gemini_client() -> genai.Client:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise SpeechServiceError("GEMINI_API_KEY is not configured.")
    # The Live models and Gemini 3.x TTS are served only on the v1beta API.
    # google-genai 3.x defaults to v1, so ask for v1beta explicitly.
    return genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})


def _decode_to_pcm(audio_bytes: bytes) -> bytes:
    """Decode browser audio (webm, mp4, ogg, wav) to 16 kHz mono 16-bit PCM."""
    with av.open(io.BytesIO(audio_bytes)) as container:
        stream = container.streams.audio[0]
        resampler = av.AudioResampler(format="s16", layout="mono", rate=PCM_RATE)
        pcm = bytearray()
        for frame in container.decode(stream):
            for out_frame in resampler.resample(frame):
                pcm.extend(bytes(out_frame.planes[0])[: out_frame.samples * 2])
        for out_frame in resampler.resample(None):
            pcm.extend(bytes(out_frame.planes[0])[: out_frame.samples * 2])
    return bytes(pcm)


async def _live_transcribe(pcm: bytes) -> str:
    """Stream PCM to the Gemini Live transcription model and return the text."""
    client = _get_gemini_client()
    config = types.LiveConnectConfig(
        response_modalities=["TEXT"],
        input_audio_transcription=types.AudioTranscriptionConfig(),
    )
    duration = len(pcm) / (PCM_RATE * 2)
    timeout = min(30.0, 4.0 + duration)
    chunks = []

    async def receive(session):
        async for message in session.receive():
            content = message.server_content
            if content is None:
                continue
            transcription = content.input_transcription
            if transcription and transcription.text:
                chunks.append(transcription.text)
            if content.generation_complete or content.turn_complete:
                break

    async with client.aio.live.connect(model=_get_stt_model(), config=config) as session:
        for start in range(0, len(pcm), PCM_CHUNK_BYTES):
            chunk = pcm[start : start + PCM_CHUNK_BYTES]
            await session.send_realtime_input(
                audio=types.Blob(data=chunk, mime_type=f"audio/pcm;rate={PCM_RATE}")
            )
        await session.send_realtime_input(audio_stream_end=True)
        try:
            await asyncio.wait_for(receive(session), timeout=timeout)
        except asyncio.TimeoutError:
            pass  # silent clip: no transcription arrives
    return "".join(chunks).strip()


def _is_live_model(model: str) -> bool:
    return "live" in model.lower()


def _generate_transcribe(audio_bytes: bytes, mime_type: str) -> str:
    """Transcribe audio with a non-Live Gemini model (used when STT_MODEL is not Live)."""
    client = _get_gemini_client()
    prompt = (
        "Transcribe this audio in English. "
        "Provide only the transcribed text without any additional commentary."
    )
    response = client.models.generate_content(
        model=_get_stt_model(),
        contents=[
            types.Content(
                role="user",
                parts=[
                    types.Part.from_text(text=prompt),
                    types.Part.from_bytes(data=audio_bytes, mime_type=mime_type),
                ],
            )
        ],
    )
    return (response.text or "").strip()


def transcribe_audio(audio_bytes: bytes, mime_type: str) -> str:
    """Transcribe in-memory audio bytes. Uses the Live model for Live STT_MODEL values."""
    if not _is_live_model(_get_stt_model()):
        try:
            return _generate_transcribe(audio_bytes, mime_type)
        except SpeechServiceError:
            raise
        except Exception as exc:
            raise SpeechServiceError(
                "Speech recognition is busy right now. Please try again or type your reply."
            ) from exc
    try:
        pcm = _decode_to_pcm(audio_bytes)
    except Exception as exc:
        raise SpeechServiceError(
            "Could not read the recording. Please try again or type your reply."
        ) from exc
    if not pcm:
        return ""
    try:
        return asyncio.run(_live_transcribe(pcm))
    except SpeechServiceError:
        raise
    except Exception as exc:
        raise SpeechServiceError(
            "Speech recognition is busy right now. Please try again or type your reply."
        ) from exc


async def _live_tts_wav(reply_text: str) -> Optional[bytes]:
    """Speak reply_text with the Gemini Live model and return a WAV file."""
    client = _get_gemini_client()
    config = types.LiveConnectConfig(
        response_modalities=["AUDIO"],
        system_instruction=(
            "You are a text-to-speech engine. Say the user's text exactly, word for word. "
            "Do not add, remove or change any words."
        ),
        output_audio_transcription=types.AudioTranscriptionConfig(),
    )
    pcm = bytearray()
    sample_rate = 24000
    audio_mime = ""

    async def receive(session):
        nonlocal sample_rate, audio_mime
        async for message in session.receive():
            content = message.server_content
            if content is None:
                continue
            if content.model_turn:
                for part in content.model_turn.parts or []:
                    inline = getattr(part, "inline_data", None)
                    if inline and inline.data:
                        pcm.extend(inline.data)
                        audio_mime = inline.mime_type or ""
            if content.generation_complete or content.turn_complete:
                break

    async with client.aio.live.connect(model=_get_tts_model(), config=config) as session:
        await session.send_client_content(
            turns=types.Content(role="user", parts=[types.Part(text=f"Say exactly: {reply_text}")]),
            turn_complete=True,
        )
        try:
            await asyncio.wait_for(receive(session), timeout=15.0)
        except asyncio.TimeoutError:
            pass
    if not pcm:
        return None
    for param in audio_mime.split(";"):
        if param.strip().lower().startswith("rate="):
            sample_rate = int(param.split("=", 1)[1])
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(sample_rate)
        wav.writeframes(bytes(pcm))
    return buffer.getvalue()


def _gtts_mp3(reply_text: str) -> bytes:
    """Synthesize English speech to MP3 bytes using gTTS (fallback)."""
    tts = gTTS(text=reply_text, lang="en", slow=False)
    buffer = io.BytesIO()
    tts.write_to_fp(buffer)
    return buffer.getvalue()


async def generate_tts_base64(reply_text: str) -> Tuple[Optional[str], str]:
    """Return (base64 audio, MIME type) in memory, or (None, mime) on failure."""
    if not reply_text.strip():
        return None, TTS_MIME_WAV
    try:
        wav = await _live_tts_wav(reply_text)
        if wav:
            return base64.b64encode(wav).decode("ascii"), TTS_MIME_WAV
    except Exception:
        pass
    try:
        mp3 = await asyncio.to_thread(_gtts_mp3, reply_text)
        if mp3:
            return base64.b64encode(mp3).decode("ascii"), TTS_MIME_MP3
    except Exception:
        pass
    return None, TTS_MIME_WAV
