import json
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, Literal, Optional
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session

from backend.app.api.deps import get_optional_current_user, require_admin
from backend.app.core.database import get_db
from backend.app.core.rate_limit import RateLimiter
from backend.app.models.telemetry import AppTelemetryEvent
from backend.app.models.user import User

router = APIRouter()
telemetry_limiter = RateLimiter(requests=60, window_seconds=60, prefix="telemetry")

_SENSITIVE_KEY_TOKENS = ("password", "token", "secret", "authorization", "otp", "cookie", "key")


def _sanitize_value(val: Any) -> Any:
    if isinstance(val, str):
        return val[:1500]
    if isinstance(val, (int, float, bool)) or val is None:
        return val
    if isinstance(val, dict):
        return {
            str(k)[:80]: _sanitize_value(v)
            for k, v in list(val.items())[:25]
            if not any(tok in str(k).lower() for tok in _SENSITIVE_KEY_TOKENS)
        }
    if isinstance(val, list):
        return [_sanitize_value(item) for item in val[:20]]
    return str(val)[:500]


def _sanitize_metadata(raw: Optional[Dict[str, Any]]) -> Optional[str]:
    if not raw or not isinstance(raw, dict):
        return None
    cleaned = _sanitize_value(raw)
    try:
        serialized = json.dumps(cleaned)
    except Exception:
        return None
    return serialized[:3500]


class TelemetryEventCreate(BaseModel):
    event_type: Literal["funnel", "client_error"] = "funnel"
    event_name: str = Field(..., min_length=1, max_length=100)
    platform: str = Field(default="web", min_length=1, max_length=32)
    screen: Optional[str] = Field(default=None, max_length=100)
    metadata: Optional[Dict[str, Any]] = None


@router.post("/events", dependencies=[Depends(telemetry_limiter)])
def record_telemetry_event(
    payload: TelemetryEventCreate,
    user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    row = AppTelemetryEvent(
        user_id=user.id if user else None,
        event_type=payload.event_type,
        event_name=payload.event_name.strip()[:100],
        platform=payload.platform.strip()[:32] or "web",
        screen=payload.screen.strip()[:100] if payload.screen else None,
        metadata_json=_sanitize_metadata(payload.metadata),
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return {"recorded": True, "id": row.id}


@router.get("/summary")
def get_telemetry_summary(
    days: int = Query(7, ge=1, le=90),
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    bind = db.get_bind()
    is_sqlite = bool(bind and bind.dialect.name == "sqlite")
    now_utc = datetime.now(timezone.utc)
    since = (now_utc.replace(tzinfo=None) if is_sqlite else now_utc) - timedelta(days=days)

    funnel_rows = (
        db.query(AppTelemetryEvent.event_name, func.count(AppTelemetryEvent.id))
        .filter(
            AppTelemetryEvent.event_type == "funnel",
            AppTelemetryEvent.created_at >= since,
        )
        .group_by(AppTelemetryEvent.event_name)
        .all()
    )
    funnel_counts = {name: int(cnt) for name, cnt in funnel_rows}

    error_count = (
        db.query(func.count(AppTelemetryEvent.id))
        .filter(
            AppTelemetryEvent.event_type == "client_error",
            AppTelemetryEvent.created_at >= since,
        )
        .scalar()
        or 0
    )

    recent_error_rows = (
        db.query(AppTelemetryEvent)
        .filter(
            AppTelemetryEvent.event_type == "client_error",
            AppTelemetryEvent.created_at >= since,
        )
        .order_by(AppTelemetryEvent.created_at.desc())
        .limit(20)
        .all()
    )
    recent_errors = []
    for r in recent_error_rows:
        parsed_meta = None
        if r.metadata_json:
            try:
                parsed_meta = json.loads(r.metadata_json)
            except Exception:
                parsed_meta = {"raw": r.metadata_json[:500]}
        recent_errors.append({
            "id": r.id,
            "event_name": r.event_name,
            "platform": r.platform,
            "screen": r.screen,
            "metadata": parsed_meta,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        })

    return {
        "window_days": days,
        "funnel_counts": funnel_counts,
        "error_count": int(error_count),
        "recent_errors": recent_errors,
    }
