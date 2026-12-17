"""익스텐션의 요청을 받아 횟수를 확인하고 AI에게 넘긴다. 대화 내용은 저장하지도 기록하지도 않는다."""
import logging
import os
from functools import lru_cache
from pathlib import Path
from typing import Annotated

import anthropic
from fastapi import Depends, FastAPI, HTTPException, Request
from pydantic import BaseModel, Field

from director import Labels, NoScenes, Scenes, shorten, suggest
from limits import DailyLimit

log = logging.getLogger("uvicorn.error")
app = FastAPI(title="원픽 for zeta 서버", docs_url=None, redoc_url=None, openapi_url=None)


class Message(BaseModel):
    mine: bool
    text: str = Field(min_length=1, max_length=1500)


class Ask(BaseModel):
    story: list[Message] = Field(min_length=1, max_length=20)
    recent: list[str] = Field(default=[], max_length=12)


class Replies(BaseModel):
    replies: list[Annotated[str, Field(min_length=1, max_length=1500)]] = Field(min_length=1, max_length=3)


@lru_cache
def ai() -> anthropic.Anthropic:
    key = Path(os.environ.get("API_KEY_FILE", "/run/secrets/anthropic_key")).read_text().strip()
    if not key:
        raise HTTPException(503, "not_ready")
    return anthropic.Anthropic(api_key=key, timeout=8.0, max_retries=1)


def get_ai() -> anthropic.Anthropic:
    try:
        return ai()
    except OSError:
        raise HTTPException(503, "not_ready")


@lru_cache
def get_limit() -> DailyLimit:
    return DailyLimit(
        os.environ.get("LIMIT_DB", "/data/limits.db"),
        per_person=int(os.environ.get("PER_PERSON", "200")),
        total=int(os.environ.get("PER_DAY", "1000")),
    )


@app.get("/health")
def health():
    return {"ok": True}


def run(request: Request, limit: DailyLimit, work):
    """횟수를 하나 쓰고 work를 한다. AI가 실패하면 이유를 응답 코드로 바꾼다."""
    blocked = limit.take(request.client.host)
    if blocked:
        raise HTTPException(429, blocked)
    try:
        return work()
    except NoScenes as e:
        log.warning("no scenes: %s", e)
        raise HTTPException(502, "no_scenes")
    except anthropic.APIStatusError as e:
        log.warning("ai status %s", e.status_code)  # 내용은 남기지 않는다
        raise HTTPException(502, "ai_error")
    except anthropic.APIConnectionError:
        log.warning("ai unreachable")
        raise HTTPException(504, "ai_timeout")


@app.post("/suggest")
def post_suggest(ask: Ask, request: Request, client=Depends(get_ai), limit: DailyLimit = Depends(get_limit)) -> Scenes:
    story = [m.model_dump() for m in ask.story]
    return run(request, limit, lambda: Scenes(scenes=suggest(client, story, [r[:20] for r in ask.recent])))


@app.post("/shorten")
def post_shorten(ask: Replies, request: Request, client=Depends(get_ai), limit: DailyLimit = Depends(get_limit)) -> Labels:
    return run(request, limit, lambda: Labels(labels=shorten(client, ask.replies)))
