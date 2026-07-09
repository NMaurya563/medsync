import uuid
from datetime import date, datetime, time
from decimal import Decimal

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    Time,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin


class IdMixin:
    id: Mapped[uuid.UUID] = mapped_column(
        primary_key=True,
        default=uuid.uuid4,
    )


class OwnedMixin:
    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )


class AuthSession(IdMixin, Base):
    __tablename__ = "auth_sessions"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )

    refresh_hash: Mapped[str] = mapped_column(String(64))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)


class Medication(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "medications"

    name: Mapped[str] = mapped_column(String(120))
    dose: Mapped[str] = mapped_column(String(120))
    reminder_time: Mapped[time] = mapped_column(Time)
    timezone: Mapped[str] = mapped_column(String(80), default="Asia/Kolkata")
    instruction: Mapped[str] = mapped_column(Text, default="")
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class DoseLog(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "dose_logs"

    __table_args__ = (
        UniqueConstraint("medication_id", "scheduled_date"),
        CheckConstraint(
            "status IN ('taken', 'skipped', 'snoozed')",
            name="valid_status",
        ),
    )

    medication_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("medications.id", ondelete="CASCADE"),
        index=True,
    )

    scheduled_date: Mapped[date] = mapped_column(Date)
    status: Mapped[str] = mapped_column(String(20))
    reason: Mapped[str] = mapped_column(Text, default="")
    snoozed_until: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )


class Vaccine(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "vaccines"

    name: Mapped[str] = mapped_column(String(120))
    due_date: Mapped[date] = mapped_column(Date)
    completed_date: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str] = mapped_column(Text, default="")


class Meal(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "meals"

    __table_args__ = (
        CheckConstraint(
            "calories >= 0 AND protein >= 0 AND carbs >= 0 AND fat >= 0",
            name="nonnegative_nutrition",
        ),
    )

    name: Mapped[str] = mapped_column(String(160))
    meal_type: Mapped[str] = mapped_column(String(20))
    date: Mapped[date] = mapped_column(Date, index=True)
    calories: Mapped[int] = mapped_column(Integer)

    protein: Mapped[float]
    carbs: Mapped[float]
    fat: Mapped[float]


class Product(IdMixin, TimestampMixin, Base):
    __tablename__ = "products"

    __table_args__ = (
        CheckConstraint("price >= 0", name="nonnegative_price"),
        CheckConstraint("stock >= 0", name="nonnegative_stock"),
    )

    seller_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    name: Mapped[str] = mapped_column(String(160), index=True)
    category: Mapped[str] = mapped_column(String(80), index=True)
    description: Mapped[str] = mapped_column(Text, default="")
    unit: Mapped[str] = mapped_column(String(80))
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    stock: Mapped[int] = mapped_column(Integer, default=0)
    low_stock_threshold: Mapped[int] = mapped_column(Integer, default=5)
    prescription_required: Mapped[bool] = mapped_column(Boolean, default=False)
    active: Mapped[bool] = mapped_column(Boolean, default=True)


class Order(IdMixin, TimestampMixin, Base):
    __tablename__ = "orders"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    seller_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id"),
        index=True,
    )

    # Immutable purchase snapshots: later catalogue edits do not alter orders.
    items: Mapped[list[dict]] = mapped_column(JSONB)
    delivery_address: Mapped[str] = mapped_column(Text)
    total: Mapped[Decimal] = mapped_column(Numeric(12, 2))
    status: Mapped[str] = mapped_column(String(40), default="Pending")
    payment_method: Mapped[str] = mapped_column(
        String(40),
        default="Cash on delivery",
    )


class Post(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "posts"

    title: Mapped[str] = mapped_column(String(160))
    body: Mapped[str] = mapped_column(Text)
    anonymous: Mapped[bool] = mapped_column(Boolean, default=False)
    hidden: Mapped[bool] = mapped_column(Boolean, default=False)


class Comment(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "comments"

    post_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("posts.id", ondelete="CASCADE"),
        index=True,
    )

    body: Mapped[str] = mapped_column(Text)


class PostLike(Base):
    __tablename__ = "post_likes"

    post_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("posts.id", ondelete="CASCADE"),
        primary_key=True,
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )


class CareLink(IdMixin, TimestampMixin, Base):
    __tablename__ = "care_links"

    __table_args__ = (
        UniqueConstraint("patient_id", "caregiver_id"),
        CheckConstraint("patient_id <> caregiver_id", name="different_users"),
    )

    patient_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )

    caregiver_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        index=True,
    )

    status: Mapped[str] = mapped_column(String(20), default="pending")
    medications: Mapped[bool] = mapped_column(Boolean, default=False)
    nutrition: Mapped[bool] = mapped_column(Boolean, default=False)
    emergency: Mapped[bool] = mapped_column(Boolean, default=False)


class Passport(OwnedMixin, TimestampMixin, Base):
    __tablename__ = "passports"

    user_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        primary_key=True,
    )

    blood_group: Mapped[str] = mapped_column(String(20), default="")
    allergies: Mapped[list[str]] = mapped_column(JSONB, default=list)
    conditions: Mapped[list[str]] = mapped_column(JSONB, default=list)
    medicines: Mapped[list[str]] = mapped_column(JSONB, default=list)
    emergency_contact: Mapped[str] = mapped_column(String(120), default="")
    emergency_phone: Mapped[str] = mapped_column(String(32), default="")


class PassportShare(IdMixin, OwnedMixin, Base):
    __tablename__ = "passport_shares"

    token_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked: Mapped[bool] = mapped_column(Boolean, default=False)


class JournalEntry(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "journal_entries"

    title: Mapped[str] = mapped_column(String(160))
    body: Mapped[str] = mapped_column(Text)


class Notification(IdMixin, OwnedMixin, TimestampMixin, Base):
    __tablename__ = "notifications"

    title: Mapped[str] = mapped_column(String(160))
    message: Mapped[str] = mapped_column(Text)
    read: Mapped[bool] = mapped_column(Boolean, default=False)