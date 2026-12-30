from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class HistoryItem(BaseModel):
    role: Literal["learner", "character"]
    text: str


class TurnFeedback(BaseModel):
    good: str = Field(description="One specific thing the learner did well.")
    improve: str = Field(description="One short, encouraging point to improve.")
    better_phrase: str = Field(description="A natural, polite alternative phrase.")
    appropriateness: Literal["appropriate", "too_direct", "too_informal", "too_formal"]


class GeminiTurnOutput(BaseModel):
    transcript: str = Field(description="Exact text of what the learner said without correcting grammar.")
    reply: str = Field(description="In-character reply in at most 2 sentences and 40 words.")
    feedback: TurnFeedback
    goal_reached: bool = Field(description="True only when the learner has achieved the scenario goal.")


class TurnResponse(BaseModel):
    transcript: Optional[str] = None
    reply: str
    feedback: Optional[TurnFeedback] = None
    goal_reached: bool = False
    audio_base64: Optional[str] = None
    audio_mime: str = "audio/wav"


class ReportRequest(BaseModel):
    scenario_id: str
    history: List[HistoryItem] = Field(max_length=20)


class ReportResponse(BaseModel):
    task_completion: int = Field(description="Score from 1 (low) to 5 (high) for completing the task.")
    language: int = Field(description="Score from 1 (low) to 5 (high) for grammar and vocabulary.")
    appropriateness: int = Field(description="Score from 1 (low) to 5 (high) for politeness and register.")
    strengths: List[str] = Field(description="Exactly 2 short, encouraging strengths.")
    next_steps: List[str] = Field(description="Exactly 2 concrete, actionable next steps.")
    summary: str = Field(description="Short encouraging summary of the session in 2-3 sentences.")
