from datetime import date, timedelta
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query, Response
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.api.dependencies import DB, CurrentUser
from app.core.security import now_utc
from app.models import DoseLog, JournalEntry, Meal, Medication, Notification, Vaccine
from app.repositories.common import owned, record, replace_fields, save
from app.schemas.contracts import DoseIn, JournalIn, MealIn, MedicationIn, VaccineIn

router = APIRouter(tags=["health records"])


@router.get("/medications")
def medications(db: DB, user: CurrentUser):
    return [
        record(row)
        for row in db.scalars(
            select(Medication)
            .where(Medication.user_id == user.id)
            .order_by(Medication.created_at)
            .limit(500)
        )
    ]


@router.post("/medications", status_code=201)
def add_medication(data: MedicationIn, db: DB, user: CurrentUser):
    return record(save(db, Medication(user_id=user.id, **data.model_dump())))


@router.put("/medications/{medication_id}")
def update_medication(
    medication_id: UUID, data: MedicationIn, db: DB, user: CurrentUser
):
    item = owned(db, Medication, medication_id, user.id)
    replace_fields(item, data.model_dump())
    return record(save(db, item))


@router.delete("/medications/{medication_id}", status_code=204)
def delete_medication(medication_id: UUID, db: DB, user: CurrentUser):
    db.delete(owned(db, Medication, medication_id, user.id))
    db.commit()
    return Response(status_code=204)


@router.put("/medications/{medication_id}/dose")
def update_dose(medication_id: UUID, data: DoseIn, db: DB, user: CurrentUser):
    owned(db, Medication, medication_id, user.id)
    values = data.model_dump()
    statement = insert(DoseLog).values(
        user_id=user.id, medication_id=medication_id, **values
    )
    log_id = db.scalar(
        statement.on_conflict_do_update(
            index_elements=[DoseLog.medication_id, DoseLog.scheduled_date],
            set_={**values, "updated_at": now_utc()},
        ).returning(DoseLog.id)
    )
    db.commit()
    return record(db.get(DoseLog, log_id))


@router.get("/medications/dose-logs/history")
def dose_history(start: date, end: date, db: DB, user: CurrentUser):
    if end < start or (end - start).days > 90:
        raise HTTPException(422, "Select a date range of at most 90 days.")
    logs = db.scalars(
        select(DoseLog)
        .where(DoseLog.user_id == user.id, DoseLog.scheduled_date.between(start, end))
        .order_by(DoseLog.scheduled_date)
    ).all()
    taken = sum(log.status == "taken" for log in logs)
    return {
        "logs": [record(log) for log in logs],
        "taken_percentage_of_recorded": round(taken / len(logs) * 100, 1)
        if logs
        else None,
    }


@router.get("/vaccines")
def vaccines(db: DB, user: CurrentUser):
    return [
        record(row)
        for row in db.scalars(
            select(Vaccine)
            .where(Vaccine.user_id == user.id)
            .order_by(Vaccine.due_date)
            .limit(500)
        )
    ]


@router.post("/vaccines", status_code=201)
def add_vaccine(data: VaccineIn, db: DB, user: CurrentUser):
    return record(save(db, Vaccine(user_id=user.id, **data.model_dump())))


@router.put("/vaccines/{vaccine_id}")
def update_vaccine(vaccine_id: UUID, data: VaccineIn, db: DB, user: CurrentUser):
    item = owned(db, Vaccine, vaccine_id, user.id)
    replace_fields(item, data.model_dump())
    return record(save(db, item))


@router.delete("/vaccines/{vaccine_id}", status_code=204)
def delete_vaccine(vaccine_id: UUID, db: DB, user: CurrentUser):
    db.delete(owned(db, Vaccine, vaccine_id, user.id))
    db.commit()
    return Response(status_code=204)


@router.get("/meals")
def meals(day: date, db: DB, user: CurrentUser):
    return [
        record(row)
        for row in db.scalars(
            select(Meal)
            .where(Meal.user_id == user.id, Meal.date == day)
            .order_by(Meal.created_at)
            .limit(500)
        )
    ]


@router.post("/meals", status_code=201)
def add_meal(data: MealIn, db: DB, user: CurrentUser):
    return record(save(db, Meal(user_id=user.id, **data.model_dump())))


@router.delete("/meals/{meal_id}", status_code=204)
def delete_meal(meal_id: UUID, db: DB, user: CurrentUser):
    db.delete(owned(db, Meal, meal_id, user.id))
    db.commit()
    return Response(status_code=204)


@router.get("/nutrition/weekly")
def weekly_nutrition(end: date, db: DB, user: CurrentUser):
    start = end - timedelta(days=6)
    buckets = {
        start + timedelta(days=n): {
            "calories": 0,
            "protein": 0.0,
            "carbs": 0.0,
            "fat": 0.0,
        }
        for n in range(7)
    }
    for meal in db.scalars(
        select(Meal).where(Meal.user_id == user.id, Meal.date.between(start, end))
    ):
        for field in buckets[meal.date]:
            buckets[meal.date][field] += getattr(meal, field)
    return [{"date": day, **totals} for day, totals in buckets.items()]


@router.get("/journal")
def journal(db: DB, user: CurrentUser, offset: int = Query(0, ge=0)):
    return [
        record(row)
        for row in db.scalars(
            select(JournalEntry)
            .where(JournalEntry.user_id == user.id)
            .order_by(JournalEntry.created_at.desc())
            .offset(offset)
            .limit(50)
        )
    ]


@router.post("/journal", status_code=201)
def add_journal(data: JournalIn, db: DB, user: CurrentUser):
    return record(save(db, JournalEntry(user_id=user.id, **data.model_dump())))


@router.delete("/journal/{entry_id}", status_code=204)
def delete_journal(entry_id: UUID, db: DB, user: CurrentUser):
    db.delete(owned(db, JournalEntry, entry_id, user.id))
    db.commit()
    return Response(status_code=204)


@router.get("/notifications")
def notifications(db: DB, user: CurrentUser):
    return [
        record(row)
        for row in db.scalars(
            select(Notification)
            .where(Notification.user_id == user.id)
            .order_by(Notification.created_at.desc())
            .limit(100)
        )
    ]


@router.patch("/notifications/{notification_id}/read")
def read_notification(notification_id: UUID, db: DB, user: CurrentUser):
    item = owned(db, Notification, notification_id, user.id)
    item.read = True
    return record(save(db, item))
