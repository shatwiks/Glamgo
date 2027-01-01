import re
import secrets
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy import func
from sqlalchemy.orm import Session
from backend.app.core.config import settings
from backend.app.core.database import get_db
from backend.app.core.rate_limit import RateLimiter
from backend.app.api.deps import get_current_user, get_optional_current_user
from backend.app.models.user import User, UserRole, Address, Notification
from backend.app.models.admin import DeletedUserAudit
from backend.app.models.telemetry import DevicePushToken
from backend.app.services.cache_service import cache_service
from backend.app.schemas.user import (
    UserResponse, UserUpdate, AddressCreate, AddressResponse, NotificationResponse
)

router = APIRouter()
rewards_limiter = RateLimiter(requests=10, window_seconds=60, prefix="rewards")
push_token_limiter = RateLimiter(requests=30, window_seconds=60, prefix="push_tokens")

GIFT_CARDS_CATALOG = {
    "GLAM500": {"code": "GLAM500", "title": "The Signature Gift Card", "amount": 500.0},
    "LUXE1000": {"code": "LUXE1000", "title": "The Atelier Ritual Card", "amount": 1000.0},
    "BRIDAL2500": {"code": "BRIDAL2500", "title": "The Bridal Suite Card", "amount": 2500.0},
}
REFERRAL_BONUS_AMOUNT = 300.0


class RewardsSummaryResponse(BaseModel):
    referral_code: str
    wallet_credits: float
    referral_bonus_amount: float = REFERRAL_BONUS_AMOUNT
    gift_cards: List[Dict[str, Any]] = []


class RewardRedeemRequest(BaseModel):
    code: str


class RewardRedeemResponse(BaseModel):
    code: str
    kind: str
    credited_amount: float
    wallet_credits: float
    message: str


def _ensure_user_referral_code(db: Session, user: User) -> str:
    if user.referral_code and user.referral_code.strip():
        return user.referral_code.strip()
    alnum = re.sub(r"[^A-Za-z0-9]", "", user.full_name or user.email or "GLAM").upper()
    prefix = (alnum[:4] or "GLAM").ljust(4, "X")
    code = f"GLAM-{prefix}{int(user.id):03d}"
    user.referral_code = code
    db.commit()
    db.refresh(user)
    return code


@router.get("/profile", response_model=UserResponse)
def get_profile(user: User = Depends(get_current_user)):
    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.full_name,
        phone=user.phone,
        role=user.role,
        is_active=user.is_active
    )


@router.put("/profile", response_model=UserResponse)
def update_profile(
    data: UserUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if data.name is not None:
        user.full_name = data.name.strip()
    if data.phone is not None:
        raw_phone = data.phone.strip()
        norm_phone = "".join(ch for ch in raw_phone if ch.isdigit())
        if len(norm_phone) > 10 and norm_phone.startswith("91"):
            norm_phone = norm_phone[-10:]
        if len(norm_phone) >= 7:
            last4 = norm_phone[-4:]
            cands = db.query(User).filter(User.id != user.id, User.phone.isnot(None), User.phone.ilike(f"%{last4}%")).all()
            for cand in cands:
                cd = "".join(ch for ch in (cand.phone or "") if ch.isdigit())
                if len(cd) > 10 and cd.startswith("91"):
                    cd = cd[-10:]
                if cd == norm_phone:
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail="This mobile number is already linked to another account.",
                    )
        user.phone = raw_phone
    if data.email is not None:
        norm_email = data.email.strip().lower()
        if norm_email != (user.email or "").lower():
            # Check case-insensitive uniqueness
            existing = db.query(User).filter(func.lower(User.email) == norm_email, User.id != user.id).first()
            if existing:
                raise HTTPException(status_code=400, detail="Email is already in use by another account.")
            user.email = norm_email

    db.commit()
    db.refresh(user)

    return UserResponse(
        id=user.id,
        email=user.email,
        name=user.full_name,
        phone=user.phone,
        role=user.role,
        is_active=user.is_active
    )


@router.get("/addresses", response_model=List[AddressResponse])
def get_addresses(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Address).filter(Address.user_id == user.id).all()


@router.post("/addresses", response_model=AddressResponse)
def add_address(
    addr: AddressCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    make_default = bool(addr.is_default)
    if make_default:
        db.query(Address).filter(Address.user_id == user.id, Address.is_default == True).update({"is_default": False})  # noqa: E712
    new_addr = Address(
        user_id=user.id,
        label=addr.label.strip(),
        text=addr.text.strip(),
        city=addr.city.strip() if addr.city else "Bengaluru",
        is_default=make_default
    )
    db.add(new_addr)
    db.commit()
    db.refresh(new_addr)
    return new_addr


@router.delete("/addresses/{address_id}")
def delete_address(
    address_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    addr = db.query(Address).filter(Address.id == address_id, Address.user_id == user.id).first()
    if not addr:
        raise HTTPException(status_code=404, detail="Address not found.")
    db.delete(addr)
    db.commit()
    return {"message": "Address deleted successfully"}


class PushTokenRegisterRequest(BaseModel):
    token: str = Field(..., min_length=1, max_length=255)
    platform: str = Field(default="android", max_length=32)
    device_name: Optional[str] = Field(default=None, max_length=120)


class PushTokenDeleteRequest(BaseModel):
    token: str = Field(..., min_length=1, max_length=255)


@router.get("/notifications", response_model=List[NotificationResponse])
def get_notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).all()


@router.patch("/notifications/read-all")
def mark_all_notifications_read(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    updated = (
        db.query(Notification)
        .filter(Notification.user_id == user.id, Notification.is_read == False)
        .update({Notification.is_read: True}, synchronize_session=False)
    )
    db.commit()
    return {"updated": int(updated or 0)}


@router.patch("/notifications/{notification_id}/read")
def mark_notification_read(
    notification_id: int,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    notif = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == user.id)
        .first()
    )
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    notif.is_read = True
    db.commit()
    return {"id": notif.id, "is_read": True}


@router.post("/push-tokens", dependencies=[Depends(push_token_limiter)])
def register_push_token(
    payload: PushTokenRegisterRequest,
    user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db),
):
    token_clean = payload.token.strip()
    if not token_clean or not token_clean.startswith(("ExponentPushToken[", "ExpoPushToken[")):
        raise HTTPException(status_code=400, detail="Valid Expo push token is required.")
    existing = db.query(DevicePushToken).filter(DevicePushToken.token == token_clean).first()
    now_utc = datetime.now(timezone.utc)
    if existing:
        if user is not None:
            existing.user_id = user.id
        existing.platform = (payload.platform or "android").strip()[:32]
        existing.device_name = payload.device_name.strip()[:120] if payload.device_name else existing.device_name
        existing.is_active = True
        existing.updated_at = now_utc
    else:
        db.add(
            DevicePushToken(
                user_id=user.id if user is not None else None,
                token=token_clean,
                platform=(payload.platform or "android").strip()[:32],
                device_name=payload.device_name.strip()[:120] if payload.device_name else None,
                is_active=True,
                created_at=now_utc,
                updated_at=now_utc,
            )
        )
    db.commit()
    return {"registered": True, "token": token_clean, "guest": user is None}


@router.delete("/push-tokens")
def unregister_push_token(
    payload: PushTokenDeleteRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    token_clean = payload.token.strip()
    row = (
        db.query(DevicePushToken)
        .filter(DevicePushToken.user_id == user.id, DevicePushToken.token == token_clean)
        .first()
    )
    if row:
        row.is_active = False
        row.updated_at = datetime.now(timezone.utc)
        db.commit()
    return {"removed": True}


def _demo_gift_cards_enabled() -> bool:
    if (settings.ENVIRONMENT or "").strip().lower() == "production":
        return bool(getattr(settings, "ALLOW_DEMO_GIFT_CARDS", False))
    return True


@router.get("/rewards", response_model=RewardsSummaryResponse)
def get_my_rewards(
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ref_code = _ensure_user_referral_code(db, user)
    visible_cards = list(GIFT_CARDS_CATALOG.values()) if _demo_gift_cards_enabled() else []
    return RewardsSummaryResponse(
        referral_code=ref_code,
        wallet_credits=float(user.wallet_credits or 0.0),
        referral_bonus_amount=REFERRAL_BONUS_AMOUNT,
        gift_cards=visible_cards,
    )


@router.post("/rewards/redeem", response_model=RewardRedeemResponse, dependencies=[Depends(rewards_limiter)])
def redeem_reward_code(
    payload: RewardRedeemRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    code = (payload.code or "").strip().upper()
    if not code:
        raise HTTPException(status_code=400, detail="Please enter a gift card or referral code.")

    locked_user = db.query(User).filter(User.id == user.id).with_for_update().first()
    if not locked_user:
        raise HTTPException(status_code=404, detail="User account not found.")

    my_ref_code = _ensure_user_referral_code(db, locked_user)
    if code == my_ref_code.upper():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot redeem your own referral code."
        )

    audit_marker = f"[CODE:{code}]"
    existing_claim = db.query(Notification).filter(
        Notification.user_id == locked_user.id,
        Notification.type == "reward",
        Notification.text.contains(audit_marker)
    ).first()
    if existing_claim:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Code '{code}' has already been redeemed on your account."
        )

    if code in GIFT_CARDS_CATALOG:
        if not _demo_gift_cards_enabled():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Code '{code}' is not a valid GlamGo Gift Card or referral code."
            )
        gc = GIFT_CARDS_CATALOG[code]
        amount = float(gc["amount"])
        locked_user.wallet_credits = float(locked_user.wallet_credits or 0.0) + amount
        db.add(Notification(
            user_id=locked_user.id,
            type="reward",
            text=f"Redeemed {gc['title']} (+₹{amount:.0f} wallet credit) {audit_marker}"
        ))
        db.commit()
        db.refresh(locked_user)
        return RewardRedeemResponse(
            code=code,
            kind="gift_card",
            credited_amount=amount,
            wallet_credits=float(locked_user.wallet_credits or 0.0),
            message=f"₹{amount:.0f} gift card credited to your GlamGo wallet!",
        )

    # Prevent multi-referrer farming: each user can claim at most ONE referral welcome bonus ever
    prior_referral_claim = db.query(Notification).filter(
        Notification.user_id == locked_user.id,
        Notification.type == "reward",
        Notification.text.contains("Referral welcome bonus credited")
    ).first()
    if prior_referral_claim:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A referral welcome bonus has already been redeemed on your account."
        )

    referrer = db.query(User).filter(
        User.referral_code == code,
        User.is_active == True
    ).with_for_update().first()
    if not referrer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Code '{code}' is not a valid GlamGo Gift Card or referral code."
        )

    if referrer.id == locked_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot redeem your own referral code."
        )

    bonus = REFERRAL_BONUS_AMOUNT
    locked_user.wallet_credits = float(locked_user.wallet_credits or 0.0) + bonus
    referrer.wallet_credits = float(referrer.wallet_credits or 0.0) + bonus

    db.add(Notification(
        user_id=locked_user.id,
        type="reward",
        text=f"Referral welcome bonus credited (+₹{bonus:.0f}) from {referrer.full_name} {audit_marker}"
    ))
    db.add(Notification(
        user_id=referrer.id,
        type="reward",
        text=f"Your friend {locked_user.full_name} redeemed your referral code {code} (+₹{bonus:.0f} wallet credit)."
    ))
    db.commit()
    db.refresh(locked_user)
    return RewardRedeemResponse(
        code=code,
        kind="referral",
        credited_amount=bonus,
        wallet_credits=float(locked_user.wallet_credits or 0.0),
        message=f"Referral code applied! ₹{bonus:.0f} added to your wallet (and ₹{bonus:.0f} sent to {referrer.full_name}).",
    )


class SelfDeleteAccountRequest(BaseModel):
    confirmation: str = Field(..., min_length=1, max_length=20)
    reason: Optional[str] = Field(default=None, max_length=400)
    source_panel: str = Field(default="profile", max_length=50)


@router.post("/me/delete-account")
def delete_my_account(
    payload: SelfDeleteAccountRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.confirmation.strip().upper() != "DELETE":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please type DELETE to confirm account deletion.",
        )
    if user.role == UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Administrator accounts cannot be self-deleted.",
        )

    from backend.app.api.v1.admin import _deactivate_partner_assets

    now = datetime.now(timezone.utc)
    db.add(
        DeletedUserAudit(
            original_user_id=user.id,
            full_name=user.full_name,
            email=user.email,
            phone=user.phone,
            role=user.role.value,
            deleted_by="self",
            deleted_by_admin_id=None,
            source_panel=(payload.source_panel or "profile").strip()[:50],
            reason=(payload.reason or "").strip()[:400] or None,
            original_created_at=user.created_at,
            deleted_at=now,
        )
    )
    _deactivate_partner_assets(db, user.id)
    db.query(DevicePushToken).filter(DevicePushToken.user_id == user.id).delete(synchronize_session=False)

    user.is_active = False
    user.full_name = "Deleted User"
    user.email = f"deleted_{user.id}_{secrets.token_hex(4)}@deleted.glamgo.invalid"
    user.phone = None
    user.otp_code_hash = None
    user.otp_expires_at = None
    user.reset_token_hash = None
    user.reset_token_expires_at = None
    db.commit()
    cache_service.invalidate_catalog()
    return {"deleted": True, "user_id": user.id}
