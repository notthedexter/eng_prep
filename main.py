import json
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.staticfiles import StaticFiles
from pydantic import TypeAdapter, ValidationError

from gemini_service import (
    GeminiConfigError,
    GeminiRateLimitError,
    GeminiServiceError,
    GeminiUnavailableError,
    generate_session_report,
    generate_turn_from_text,
)
from schemas import HistoryItem, ReportRequest, ReportResponse, TurnFeedback, TurnResponse
from speech_service import SpeechServiceError, generate_tts_base64, transcribe_audio

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
SCENARIOS_PATH = BASE_DIR / "scenarios.json"
PUBLIC_DIR = BASE_DIR / "public"
HISTORY_ADAPTER = TypeAdapter(List[HistoryItem])

MAX_AUDIO_BYTES = 3 * 1024 * 1024
ALLOWED_AUDIO_MIME_TYPES = {
    "audio/webm",
    "audio/mp4",
    "audio/ogg",
    "audio/wav",
}
MIME_ALIASES = {
    "audio/x-wav": "audio/wav",
    "audio/x-m4a": "audio/mp4",
}
EXT_TO_MIME = {
    ".webm": "audio/webm",
    ".mp4": "audio/mp4",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg",
    ".wav": "audio/wav",
}

app = FastAPI(title="Virtual Role-Play Simulator")


def load_scenarios() -> list:
    """Read scenario definitions from scenarios.json."""
    with SCENARIOS_PATH.open("r", encoding="utf-8") as file:
        return json.load(file)


def get_scenario_by_id(scenario_id: str) -> Optional[dict]:
    """Find one scenario dictionary by its id."""
    for scenario in load_scenarios():
        if scenario["id"] == scenario_id:
            return scenario
    return None


def normalize_audio_mime_type(audio: UploadFile) -> str:
    """Strip codec parameters and validate supported audio MIME types."""
    raw_type = (audio.content_type or "").split(";", 1)[0].strip().lower()
    raw_type = MIME_ALIASES.get(raw_type, raw_type)

    if not raw_type or raw_type == "application/octet-stream":
        ext = Path(audio.filename or "").suffix.lower()
        raw_type = EXT_TO_MIME.get(ext, "")

    if raw_type not in ALLOWED_AUDIO_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio type. Please use webm, mp4, ogg, or wav.",
        )
    return raw_type


@app.get("/api/scenarios")
def get_scenarios() -> list:
    """Return all role-play levels."""
    return load_scenarios()


@app.post("/api/turn", response_model=TurnResponse)
async def post_turn(
    scenario_id: str = Form(...),
    history: str = Form("[]"),
    audio: Optional[UploadFile] = File(default=None),
    text: Optional[str] = Form(default=None),
) -> TurnResponse:
    """Process one learner turn (Whisper STT -> Gemma chat -> Edge TTS)."""
    scenario = get_scenario_by_id(scenario_id)
    if scenario is None:
        raise HTTPException(status_code=400, detail="Unknown scenario_id.")

    try:
        raw_history = json.loads(history)
        history_items = HISTORY_ADAPTER.validate_python(raw_history)
    except (json.JSONDecodeError, ValidationError) as exc:
        raise HTTPException(status_code=400, detail="Invalid history format.") from exc

    if len(history_items) > 20:
        raise HTTPException(status_code=400, detail="History cannot exceed 20 messages.")

    cleaned_text = text.strip() if text else ""
    if len(cleaned_text) > 500:
        raise HTTPException(status_code=400, detail="Text must be 500 characters or fewer.")

    audio_bytes = b""
    audio_mime = ""
    if audio is not None and (audio.filename or audio.content_type):
        audio_mime = normalize_audio_mime_type(audio)
        audio_bytes = await audio.read()
        if len(audio_bytes) > MAX_AUDIO_BYTES:
            raise HTTPException(
                status_code=413,
                detail="Audio file is too large (max 3 MB).",
            )

    if not history_items and not cleaned_text and not audio_bytes:
        opening_line = scenario["opening_line"]
        opening_audio, opening_mime = await generate_tts_base64(opening_line)
        return TurnResponse(
            transcript=None,
            reply=opening_line,
            feedback=None,
            goal_reached=False,
            audio_base64=opening_audio,
            audio_mime=opening_mime,
        )

    if not audio_bytes and not cleaned_text:
        raise HTTPException(
            status_code=400,
            detail="Please record audio or type a message.",
        )

    learner_text = cleaned_text
    if audio_bytes:
        try:
            learner_text = await run_in_threadpool(transcribe_audio, audio_bytes, audio_mime)
        except SpeechServiceError as exc:
            raise HTTPException(status_code=503, detail=str(exc)) from exc

        if not learner_text:
            silent_reply = "Sorry, I didn't catch that. Could you please say it again?"
            silent_audio, silent_mime = await generate_tts_base64(silent_reply)
            return TurnResponse(
                transcript="",
                reply=silent_reply,
                feedback=TurnFeedback(
                    good="You started your turn.",
                    improve="Your recording sounded silent or unclear. Try speaking a bit closer to the microphone.",
                    better_phrase=scenario["hints"][0],
                    appropriateness="appropriate",
                ),
                goal_reached=False,
                audio_base64=silent_audio,
                audio_mime=silent_mime,
            )

    try:
        result = await generate_turn_from_text(scenario, history_items, learner_text)
    except GeminiConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except GeminiRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except GeminiUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GeminiServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    reply_audio, reply_mime = await generate_tts_base64(result.reply)
    return TurnResponse(
        transcript=learner_text,
        reply=result.reply,
        feedback=result.feedback,
        goal_reached=result.goal_reached,
        audio_base64=reply_audio,
        audio_mime=reply_mime,
    )


@app.post("/api/report", response_model=ReportResponse)
async def post_report(payload: ReportRequest) -> ReportResponse:
    """Generate an end-of-session evaluation report."""
    scenario = get_scenario_by_id(payload.scenario_id)
    if scenario is None:
        raise HTTPException(status_code=400, detail="Unknown scenario_id.")

    has_learner_turn = any(item.role == "learner" for item in payload.history)
    if not has_learner_turn:
        raise HTTPException(
            status_code=400,
            detail="Complete at least one turn before requesting a report.",
        )

    try:
        return await generate_session_report(scenario, payload.history)
    except GeminiConfigError as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except GeminiRateLimitError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    except GeminiUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except GeminiServiceError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc


if PUBLIC_DIR.is_dir():
    app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="static")
