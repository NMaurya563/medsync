import pytest
from pydantic import ValidationError

from app.schemas.contracts import DoseIn, MedicationIn, RegisterIn
from app.services.orders import TRANSITIONS


def test_public_signup_cannot_create_admin():
    with pytest.raises(ValidationError):
        RegisterIn(
            name="Test Admin",
            email="admin@example.com",
            password="long-password-123",
            role="admin",
        )


@pytest.mark.parametrize("status", ["skipped", "snoozed"])
def test_dose_requires_status_details(status):
    with pytest.raises(ValidationError):
        DoseIn(scheduled_date="2026-10-05", status=status)


def test_taken_dose_clears_snooze():
    dose = DoseIn(
        scheduled_date="2026-10-05",
        status="taken",
        snoozed_until="2026-10-05T10:00:00Z",
    )
    assert dose.snoozed_until is None


def test_medication_timezone():
    assert MedicationIn(
        name="Test", dose="1 tablet", reminder_time="09:00", timezone="Asia/Kolkata"
    )
    with pytest.raises(ValidationError):
        MedicationIn(
            name="Test", dose="1 tablet", reminder_time="09:00", timezone="Invalid/Zone"
        )


def test_terminal_order_states():
    assert not TRANSITIONS["Delivered"]
    assert not TRANSITIONS["Cancelled"]
    assert "Delivered" not in TRANSITIONS["Pending"]
