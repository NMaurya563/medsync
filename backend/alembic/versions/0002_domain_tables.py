"""Add MedSync domain tables. Frozen schema; independent of future model edits."""

import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import JSONB, UUID

from alembic import op

revision = "0002_domain_tables"
down_revision = "0001_create_users"
branch_labels = None
depends_on = None


def identity():
    return sa.Column("id", UUID(as_uuid=True), primary_key=True)


def user_fk(name="user_id", cascade=True, primary_key=False):
    return sa.Column(
        name,
        UUID(as_uuid=True),
        sa.ForeignKey("users.id", ondelete="CASCADE" if cascade else None),
        nullable=False,
        primary_key=primary_key,
    )


def timestamps():
    return [
        sa.Column(
            name,
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        )
        for name in ("created_at", "updated_at")
    ]


def column(name, type_, nullable=False):
    return sa.Column(name, type_, nullable=nullable)


def upgrade():
    op.create_table(
        "auth_sessions",
        identity(),
        user_fk(),
        column("refresh_hash", sa.String(64)),
        column("expires_at", sa.DateTime(timezone=True)),
        column("revoked", sa.Boolean()),
    )
    op.create_table(
        "medications",
        identity(),
        user_fk(),
        *timestamps(),
        column("name", sa.String(120)),
        column("dose", sa.String(120)),
        column("reminder_time", sa.Time()),
        column("timezone", sa.String(80)),
        column("instruction", sa.Text()),
        column("active", sa.Boolean()),
    )
    op.create_table(
        "dose_logs",
        identity(),
        user_fk(),
        *timestamps(),
        sa.Column(
            "medication_id",
            UUID(as_uuid=True),
            sa.ForeignKey("medications.id", ondelete="CASCADE"),
            nullable=False,
        ),
        column("scheduled_date", sa.Date()),
        column("status", sa.String(20)),
        column("reason", sa.Text()),
        column("snoozed_until", sa.DateTime(timezone=True), True),
        sa.UniqueConstraint(
            "medication_id", "scheduled_date", name="uq_dose_logs_medication_id"
        ),
        sa.CheckConstraint(
            "status IN ('taken', 'skipped', 'snoozed')",
            name=op.f("ck_dose_logs_valid_status"),
        ),
    )
    op.create_table(
        "vaccines",
        identity(),
        user_fk(),
        *timestamps(),
        column("name", sa.String(120)),
        column("due_date", sa.Date()),
        column("completed_date", sa.Date(), True),
        column("notes", sa.Text()),
    )
    op.create_table(
        "meals",
        identity(),
        user_fk(),
        *timestamps(),
        column("name", sa.String(160)),
        column("meal_type", sa.String(20)),
        column("date", sa.Date()),
        column("calories", sa.Integer()),
        column("protein", sa.Float()),
        column("carbs", sa.Float()),
        column("fat", sa.Float()),
        sa.CheckConstraint(
            "calories >= 0 AND protein >= 0 AND carbs >= 0 AND fat >= 0",
            name=op.f("ck_meals_nonnegative_nutrition"),
        ),
    )
    op.create_table(
        "products",
        identity(),
        user_fk("seller_id", False),
        *timestamps(),
        column("name", sa.String(160)),
        column("category", sa.String(80)),
        column("description", sa.Text()),
        column("unit", sa.String(80)),
        column("price", sa.Numeric(12, 2)),
        column("stock", sa.Integer()),
        column("low_stock_threshold", sa.Integer()),
        column("prescription_required", sa.Boolean()),
        column("active", sa.Boolean()),
        sa.CheckConstraint("price >= 0", name=op.f("ck_products_nonnegative_price")),
        sa.CheckConstraint("stock >= 0", name=op.f("ck_products_nonnegative_stock")),
    )
    op.create_table(
        "orders",
        identity(),
        user_fk(cascade=False),
        user_fk("seller_id", False),
        *timestamps(),
        column("items", JSONB()),
        column("delivery_address", sa.Text()),
        column("total", sa.Numeric(12, 2)),
        column("status", sa.String(40)),
        column("payment_method", sa.String(40)),
    )
    op.create_table(
        "posts",
        identity(),
        user_fk(),
        *timestamps(),
        column("title", sa.String(160)),
        column("body", sa.Text()),
        column("anonymous", sa.Boolean()),
        column("hidden", sa.Boolean()),
    )
    op.create_table(
        "comments",
        identity(),
        user_fk(),
        *timestamps(),
        sa.Column(
            "post_id",
            UUID(as_uuid=True),
            sa.ForeignKey("posts.id", ondelete="CASCADE"),
            nullable=False,
        ),
        column("body", sa.Text()),
    )
    op.create_table(
        "post_likes",
        sa.Column(
            "post_id",
            UUID(as_uuid=True),
            sa.ForeignKey("posts.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        user_fk(primary_key=True),
    )
    op.create_table(
        "care_links",
        identity(),
        user_fk("patient_id"),
        user_fk("caregiver_id"),
        *timestamps(),
        column("status", sa.String(20)),
        column("medications", sa.Boolean()),
        column("nutrition", sa.Boolean()),
        column("emergency", sa.Boolean()),
        sa.UniqueConstraint(
            "patient_id", "caregiver_id", name="uq_care_links_patient_id"
        ),
        sa.CheckConstraint(
            "patient_id <> caregiver_id", name=op.f("ck_care_links_different_users")
        ),
    )
    op.create_table(
        "passports",
        user_fk(primary_key=True),
        *timestamps(),
        column("blood_group", sa.String(20)),
        column("allergies", JSONB()),
        column("conditions", JSONB()),
        column("medicines", JSONB()),
        column("emergency_contact", sa.String(120)),
        column("emergency_phone", sa.String(32)),
    )
    op.create_table(
        "passport_shares",
        identity(),
        user_fk(),
        column("token_hash", sa.String(64)),
        column("expires_at", sa.DateTime(timezone=True)),
        column("revoked", sa.Boolean()),
    )
    op.create_table(
        "journal_entries",
        identity(),
        user_fk(),
        *timestamps(),
        column("title", sa.String(160)),
        column("body", sa.Text()),
    )
    op.create_table(
        "notifications",
        identity(),
        user_fk(),
        *timestamps(),
        column("title", sa.String(160)),
        column("message", sa.Text()),
        column("read", sa.Boolean()),
    )
    for table, fields in INDEXES.items():
        for field in fields:
            op.create_index(
                f"ix_{table}_{field}",
                table,
                [field],
                unique=(table == "passport_shares" and field == "token_hash"),
            )


INDEXES = {
    "auth_sessions": ["user_id"],
    "medications": ["user_id"],
    "dose_logs": ["user_id", "medication_id"],
    "vaccines": ["user_id"],
    "meals": ["user_id", "date"],
    "products": ["seller_id", "name", "category"],
    "orders": ["user_id", "seller_id"],
    "posts": ["user_id"],
    "comments": ["user_id", "post_id"],
    "care_links": ["patient_id", "caregiver_id"],
    "passport_shares": ["user_id", "token_hash"],
    "journal_entries": ["user_id"],
    "notifications": ["user_id"],
}


def downgrade():
    for table in (
        "notifications",
        "journal_entries",
        "passport_shares",
        "passports",
        "care_links",
        "post_likes",
        "comments",
        "posts",
        "orders",
        "products",
        "meals",
        "vaccines",
        "dose_logs",
        "medications",
        "auth_sessions",
    ):
        op.drop_table(table)
