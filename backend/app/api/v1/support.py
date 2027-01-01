from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.app.api.deps import get_current_user, get_optional_current_user
from backend.app.core.database import get_db
from backend.app.core.rate_limit import RateLimiter
from backend.app.models.admin import SiteSetting, SupportInquiry
from backend.app.models.user import User

router = APIRouter()
cms_router = APIRouter()
support_limiter = RateLimiter(requests=10, window_seconds=300, prefix="support")

DEFAULT_CMS_SETTINGS: Dict[str, str] = {
    "announcement_enabled": "false",
    "announcement_text": "",
    "featured_coupon": "GLAM10",
    "support_hours": "Daily, 8:00 AM – 9:00 PM IST",
    "support_phone": "+91 63608 49512",
    "support_email": "care@glamgo.in",
    "maintenance_notice": "",
}

ALLOWED_CMS_KEYS = set(DEFAULT_CMS_SETTINGS.keys())


class SupportInquiryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    email: str = Field(..., min_length=5, max_length=255)
    phone: Optional[str] = Field(default=None, max_length=50)
    category: str = Field(default="general", max_length=50)
    subject: str = Field(..., min_length=3, max_length=200)
    message: str = Field(..., min_length=5, max_length=2500)


def _serialize_inquiry(row: SupportInquiry) -> Dict[str, Any]:
    return {
        "id": row.id,
        "user_id": row.user_id,
        "name": row.name,
        "email": row.email,
        "phone": row.phone or "",
        "category": row.category,
        "subject": row.subject,
        "message": row.message,
        "status": row.status,
        "admin_reply": row.admin_reply or "",
        "created_at": row.created_at.isoformat() if row.created_at else None,
        "updated_at": row.updated_at.isoformat() if row.updated_at else None,
    }


def load_cms_settings(db: Session) -> Dict[str, str]:
    merged = dict(DEFAULT_CMS_SETTINGS)
    for row in db.query(SiteSetting).all():
        if row.key in ALLOWED_CMS_KEYS:
            merged[row.key] = str(row.value or "")
    return merged


@router.post("/inquiries", dependencies=[Depends(support_limiter)])
def create_support_inquiry(
    payload: SupportInquiryCreate,
    user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    email_clean = payload.email.strip().lower()
    if "@" not in email_clean or "." not in email_clean.split("@")[-1]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter a valid email address.",
        )
    cat = (payload.category or "general").strip().lower()[:50]
    if cat not in ("general", "booking", "order", "payment", "partner", "refund", "technical"):
        cat = "general"

    now = datetime.now(timezone.utc)
    row = SupportInquiry(
        user_id=user.id if user else None,
        name=payload.name.strip()[:150],
        email=email_clean[:255],
        phone=(payload.phone or "").strip()[:50] or None,
        category=cat,
        subject=payload.subject.strip()[:200],
        message=payload.message.strip()[:2500],
        status="open",
        created_at=now,
        updated_at=now,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return _serialize_inquiry(row)


@router.get("/inquiries/my")
def get_my_support_inquiries(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    rows: List[SupportInquiry] = (
        db.query(SupportInquiry)
        .filter(SupportInquiry.user_id == user.id)
        .order_by(SupportInquiry.created_at.desc())
        .limit(50)
        .all()
    )
    return [_serialize_inquiry(r) for r in rows]


@cms_router.get("/public")
def get_public_cms(db: Session = Depends(get_db)):
    return load_cms_settings(db)
