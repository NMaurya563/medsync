from datetime import date, time
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import (
    AwareDatetime,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
    model_validator,
)

ShortText = Annotated[str, Field(min_length=1, max_length=160)]
Password = Annotated[str, Field(min_length=12, max_length=128)]


class InputModel(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True,
    )


class RegisterIn(InputModel):
    name: Annotated[str, Field(min_length=2, max_length=120)]
    email: EmailStr
    password: Password
    phone: Annotated[str, Field(max_length=32)] = ""
    role: Literal["patient", "caregiver", "seller"] = "patient"

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.lower()


class LoginIn(InputModel):
    email: EmailStr
    password: Annotated[str, Field(min_length=1, max_length=128)]


class RefreshIn(InputModel):
    refresh_token: Annotated[str, Field(min_length=20, max_length=4096)]


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    full_name: str
    email: EmailStr
    phone: str | None
    role: str
    is_active: bool


class ProfileIn(InputModel):
    name: Annotated[str, Field(min_length=2, max_length=120)]
    phone: Annotated[str, Field(max_length=32)] = ""


class TokenOut(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserOut


class MedicationIn(InputModel):
    name: ShortText
    dose: Annotated[str, Field(min_length=1, max_length=120)]
    reminder_time: time
    timezone: str = "Asia/Kolkata"
    instruction: Annotated[str, Field(max_length=2000)] = ""
    active: bool = True

    @field_validator("name")
    @classmethod
    def medication_name_length(cls, value: str) -> str:
        if len(value) > 120:
            raise ValueError("Medication name must be at most 120 characters.")
        return value

    @field_validator("timezone")
    @classmethod
    def valid_timezone(cls, value: str) -> str:
        try:
            ZoneInfo(value)
        except ZoneInfoNotFoundError as exc:
            raise ValueError("Unknown IANA timezone.") from exc
        return value


class DoseIn(InputModel):
    scheduled_date: date
    status: Literal["taken", "skipped", "snoozed"]
    reason: Annotated[str, Field(max_length=2000)] = ""
    snoozed_until: AwareDatetime | None = None

    @model_validator(mode="after")
    def validate_status(self):
        if self.status == "skipped" and not self.reason:
            raise ValueError("Provide a reason for skipping this dose.")

        if self.status == "snoozed" and self.snoozed_until is None:
            raise ValueError("Provide snoozed_until.")

        if self.status != "snoozed":
            self.snoozed_until = None

        return self


class VaccineIn(InputModel):
    name: Annotated[str, Field(min_length=1, max_length=120)]
    due_date: date
    completed_date: date | None = None
    notes: Annotated[str, Field(max_length=2000)] = ""


class MealIn(InputModel):
    name: ShortText
    meal_type: Literal["Breakfast", "Lunch", "Dinner", "Snack"]
    date: date
    calories: Annotated[int, Field(ge=0, le=20000)]
    protein: Annotated[float, Field(ge=0, le=2000)] = 0
    carbs: Annotated[float, Field(ge=0, le=2000)] = 0
    fat: Annotated[float, Field(ge=0, le=2000)] = 0


class ProductIn(InputModel):
    name: ShortText
    category: Annotated[str, Field(min_length=1, max_length=80)]
    description: Annotated[str, Field(max_length=5000)] = ""
    unit: Annotated[str, Field(min_length=1, max_length=80)]
    price: Annotated[
        Decimal,
        Field(ge=0, max_digits=12, decimal_places=2),
    ]
    stock: Annotated[int, Field(ge=0, le=1000000)]
    low_stock_threshold: Annotated[int, Field(ge=0, le=100000)] = 5
    prescription_required: bool = False
    active: bool = True


class OrderItemIn(InputModel):
    product_id: UUID
    quantity: Annotated[int, Field(ge=1, le=100)]


class CheckoutIn(InputModel):
    items: Annotated[list[OrderItemIn], Field(min_length=1, max_length=100)]
    delivery_address: Annotated[str, Field(min_length=10, max_length=1000)]


class OrderStatusIn(InputModel):
    status: Literal["Packing", "Out for delivery", "Delivered", "Cancelled"]


class PostIn(InputModel):
    title: ShortText
    body: Annotated[str, Field(min_length=1, max_length=5000)]
    anonymous: bool = False


class CommentIn(InputModel):
    body: Annotated[str, Field(min_length=1, max_length=1000)]


class CareInviteIn(InputModel):
    email: EmailStr


class PermissionsIn(InputModel):
    medications: bool = False
    nutrition: bool = False
    emergency: bool = False


class PassportIn(InputModel):
    blood_group: Annotated[str, Field(max_length=20)] = ""
    allergies: Annotated[list[ShortText], Field(max_length=50)] = Field(
        default_factory=list
    )
    conditions: Annotated[list[ShortText], Field(max_length=50)] = Field(
        default_factory=list
    )
    medicines: Annotated[list[ShortText], Field(max_length=50)] = Field(
        default_factory=list
    )
    emergency_contact: Annotated[str, Field(max_length=120)] = ""
    emergency_phone: Annotated[str, Field(max_length=32)] = ""


class JournalIn(InputModel):
    title: ShortText
    body: Annotated[str, Field(min_length=1, max_length=10000)]