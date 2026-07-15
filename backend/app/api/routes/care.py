import secrets
from datetime import timedelta
from uuid import UUID

from fastapi import APIRouter, HTTPException, Response
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import DB, CurrentUser, Patient
from app.core.security import hash_token, now_utc
from app.models import (
    CareLink,
    Meal,
    Medication,
    Notification,
    Passport,
    PassportShare,
    User,
)
from app.repositories.common import owned, record, replace_fields, save
from app.schemas.contracts import CareInviteIn, PassportIn, PermissionsIn

router = APIRouter(tags=["care circle and passport"])


def passport_response(db: Session, user_id: UUID) -> dict:
    user = db.get(User, user_id)
    if user is None or not user.is_active or user.deleted_at is not None:
        raise HTTPException(404, "Passport not found.")
    passport = db.get(Passport, user_id)
    values = PassportIn().model_dump() if passport is None else record(passport)
    values.pop("user_id", None)
    return {"name": user.full_name, **values}


@router.get("/care-circle")
def care_circle(db: DB, user: CurrentUser):
    return [
        record(row)
        for row in db.scalars(
            select(CareLink)
            .where(
                or_(CareLink.patient_id == user.id, CareLink.caregiver_id == user.id)
            )
            .order_by(CareLink.created_at)
            .limit(100)
        )
    ]


@router.post("/care-circle/invite", status_code=201)
def invite(data: CareInviteIn, db: DB, patient: Patient):
    caregiver = db.scalar(
        select(User).where(
            User.email == str(data.email).lower(),
            User.role == "caregiver",
            User.is_active.is_(True),
            User.deleted_at.is_(None),
        )
    )
    if caregiver is None:
        raise HTTPException(404, "Caregiver account not found.")
    link = CareLink(patient_id=patient.id, caregiver_id=caregiver.id)
    db.add(link)
    db.add(
        Notification(
            user_id=caregiver.id,
            title="Care Circle invitation",
            message=f"{patient.full_name} invited you to their Care Circle.",
        )
    )
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "This invitation or connection already exists.")
    db.refresh(link)
    return record(link)


@router.post("/care-circle/{link_id}/accept")
def accept(link_id: UUID, db: DB, user: CurrentUser):
    link = db.scalar(
        select(CareLink)
        .where(CareLink.id == link_id, CareLink.caregiver_id == user.id)
        .with_for_update()
    )
    if link is None or user.role != "caregiver":
        raise HTTPException(404, "Invitation not found.")
    if link.status != "pending":
        raise HTTPException(409, "Invitation is no longer pending.")
    link.status = "active"
    return record(save(db, link))


@router.put("/care-circle/{link_id}/permissions")
def permissions(link_id: UUID, data: PermissionsIn, db: DB, patient: Patient):
    link = db.scalar(
        select(CareLink).where(
            CareLink.id == link_id, CareLink.patient_id == patient.id
        )
    )
    if link is None:
        raise HTTPException(404, "Connection not found.")
    replace_fields(link, data.model_dump())
    return record(save(db, link))


@router.delete("/care-circle/{link_id}", status_code=204)
def remove_link(link_id: UUID, db: DB, user: CurrentUser):
    link = db.scalar(
        select(CareLink).where(
            CareLink.id == link_id,
            or_(CareLink.patient_id == user.id, CareLink.caregiver_id == user.id),
        )
    )
    if link is None:
        raise HTTPException(404, "Connection not found.")
    db.delete(link)
    db.commit()
    return Response(status_code=204)


@router.get("/care-circle/patients/{patient_id}/summary")
def shared_summary(patient_id: UUID, db: DB, user: CurrentUser):
    link = db.scalar(
        select(CareLink).where(
            CareLink.patient_id == patient_id,
            CareLink.caregiver_id == user.id,
            CareLink.status == "active",
        )
    )
    if link is None or user.role != "caregiver":
        raise HTTPException(404, "Connection not found.")
    result = {}
    if link.medications:
        result["medications"] = [
            record(row)
            for row in db.scalars(
                select(Medication)
                .where(Medication.user_id == patient_id)
                .order_by(Medication.created_at)
                .limit(500)
            )
        ]
    if link.nutrition:
        result["meals"] = [
            record(row)
            for row in db.scalars(
                select(Meal)
                .where(Meal.user_id == patient_id)
                .order_by(Meal.date.desc())
                .limit(50)
            )
        ]
    if link.emergency:
        result["passport"] = passport_response(db, patient_id)
    return result


@router.get("/passport")
def passport(db: DB, user: CurrentUser):
    return passport_response(db, user.id)


@router.put("/passport")
def update_passport(data: PassportIn, db: DB, user: CurrentUser):
    # Lock the parent row, including when the passport does not exist yet.
    db.scalar(select(User).where(User.id == user.id).with_for_update())
    item = db.get(Passport, user.id)
    if item is None:
        item = Passport(user_id=user.id)
    replace_fields(item, data.model_dump())
    save(db, item)
    return passport_response(db, user.id)


@router.post("/passport/shares", status_code=201)
def share_passport(response: Response, db: DB, user: CurrentUser):
    token = secrets.token_urlsafe(32)
    share = save(
        db,
        PassportShare(
            user_id=user.id,
            token_hash=hash_token(token),
            expires_at=now_utc() + timedelta(hours=24),
        ),
    )
    response.headers["Cache-Control"] = "no-store"
    return {
        "id": share.id,
        "token": token,
        "expires_at": share.expires_at,
        "api_path": f"/api/v1/public/passports/{token}",
    }


@router.delete("/passport/shares/{share_id}", status_code=204)
def revoke_share(share_id: UUID, db: DB, user: CurrentUser):
    share = owned(db, PassportShare, share_id, user.id)
    share.revoked = True
    db.commit()
    return Response(status_code=204)


@router.get("/public/passports/{token}")
def public_passport(token: str, response: Response, db: DB):
    if len(token) > 128:
        raise HTTPException(404, "Share unavailable.")
    share = db.scalar(
        select(PassportShare).where(
            PassportShare.token_hash == hash_token(token),
            PassportShare.revoked.is_(False),
            PassportShare.expires_at > now_utc(),
        )
    )
    if share is None:
        raise HTTPException(404, "Share unavailable.")
    response.headers["Cache-Control"] = "no-store"
    response.headers["Referrer-Policy"] = "no-referrer"
    return passport_response(db, share.user_id)
