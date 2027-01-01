from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON, func
from sqlalchemy.orm import relationship
from backend.app.core.database import Base


class AdminAuditLog(Base):
    __tablename__ = "admin_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, ForeignKey("users.id", ondelete="RESTRICT"), nullable=False, index=True)
    action = Column(String(100), nullable=False, index=True)
    target_type = Column(String(50), nullable=False)
    target_id = Column(String(100), nullable=False)
    ip_address = Column(String(45), nullable=True)
    details = Column(JSON, default=dict)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), server_default=func.now(), nullable=False, index=True)

    admin = relationship("User", foreign_keys=[admin_id])


class DeletedUserAudit(Base):
    __tablename__ = "deleted_user_audits"

    id = Column(Integer, primary_key=True, index=True)
    original_user_id = Column(Integer, nullable=False, index=True)
    full_name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=True)
    role = Column(String(50), nullable=False, index=True)
    deleted_by = Column(String(20), nullable=False)  # "self" | "admin"
    deleted_by_admin_id = Column(Integer, nullable=True)
    source_panel = Column(String(50), default="profile", nullable=False)
    reason = Column(Text, nullable=True)
    original_created_at = Column(DateTime, nullable=True)
    deleted_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)


class BroadcastCampaign(Base):
    __tablename__ = "broadcast_campaigns"

    id = Column(Integer, primary_key=True, index=True)
    admin_id = Column(Integer, nullable=True, index=True)
    title = Column(String(150), nullable=False)
    body = Column(Text, nullable=False)
    target = Column(String(50), nullable=False)
    channels_json = Column(Text, default='["push"]', nullable=False)
    recipient_count = Column(Integer, default=0, nullable=False)
    push_sent = Column(Integer, default=0, nullable=False)
    push_failed = Column(Integer, default=0, nullable=False)
    in_app_sent = Column(Integer, default=0, nullable=False)
    email_sent = Column(Integer, default=0, nullable=False)
    email_failed = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)


class SupportInquiry(Base):
    __tablename__ = "support_inquiries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    name = Column(String(150), nullable=False)
    email = Column(String(255), nullable=False, index=True)
    phone = Column(String(50), nullable=True)
    category = Column(String(50), default="general", nullable=False)
    subject = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)
    status = Column(String(30), default="open", nullable=False, index=True)  # "open" | "in_progress" | "resolved"
    admin_reply = Column(Text, nullable=True)
    resolved_by_admin_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False, index=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)


class SiteSetting(Base):
    __tablename__ = "site_settings"

    key = Column(String(100), primary_key=True)
    value = Column(Text, default="", nullable=False)
    updated_by_admin_id = Column(Integer, nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
