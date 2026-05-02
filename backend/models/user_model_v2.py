# backend/models/user_model.py  (UPDATED — Day 8-10)
"""
User Model — Updated with Stripe + Multi-tenancy fields
"""

from sqlalchemy import Column, String, Boolean, DateTime, Enum as SAEnum, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import uuid
import enum
from datetime import datetime, timezone

from backend.config.database import Base


class UserRole(str, enum.Enum):
    ADMIN     = "admin"
    DEVELOPER = "developer"
    VIEWER    = "viewer"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)

    # ── Identity ──────────────────────────────────────────────────────────────
    email             = Column(String(255), unique=True, nullable=False, index=True)
    username          = Column(String(100), unique=True, nullable=False, index=True)
    hashed_password   = Column(String(255), nullable=False)
    full_name         = Column(String(255), nullable=True)

    # ── Role & Status ─────────────────────────────────────────────────────────
    role              = Column(SAEnum(UserRole), default=UserRole.DEVELOPER, nullable=False)
    is_active         = Column(Boolean, default=True)
    is_verified       = Column(Boolean, default=False)

    # ── Billing Plan ──────────────────────────────────────────────────────────
    plan                    = Column(String(50), default="free")
    monthly_request_limit   = Column(Integer, default=10_000)
    requests_this_month     = Column(Integer, default=0)

    # ── Stripe Fields (NEW — Day 8) ───────────────────────────────────────────
    stripe_customer_id   = Column(String(255), nullable=True, index=True)
    has_payment_method   = Column(Boolean, default=False)
    # Stores the Stripe PaymentMethod ID for quick display
    default_payment_last4 = Column(String(4), nullable=True)
    default_payment_brand = Column(String(20), nullable=True)   # "visa", "mastercard"

    # ── Timestamps ────────────────────────────────────────────────────────────
    created_at    = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at    = Column(DateTime(timezone=True),
                          default=lambda: datetime.now(timezone.utc),
                          onupdate=lambda: datetime.now(timezone.utc))
    last_login_at = Column(DateTime(timezone=True), nullable=True)

    # ── Relationships ─────────────────────────────────────────────────────────
    api_keys      = relationship("APIKey",      back_populates="user", cascade="all, delete-orphan")
    usage_records = relationship("UsageRecord", back_populates="user")

    def __repr__(self):
        return f"<User {self.email} | Role: {self.role} | Plan: {self.plan}>"
