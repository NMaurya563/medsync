from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import inspect, select
from sqlalchemy.orm import Session

from app.db.base import Base


def record(model: Base) -> dict:
    return {
        column.key: getattr(model, column.key)
        for column in inspect(model).mapper.column_attrs
    }


def owned(
    db: Session,
    model: type[Base],
    record_id: UUID,
    user_id: UUID,
):
    item = db.scalar(
        select(model).where(
            model.id == record_id,
            model.user_id == user_id,
        )
    )

    if item is None:
        raise HTTPException(status_code=404, detail="Record not found.")

    return item


def save(db: Session, item: Base) -> Base:
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


def replace_fields(item: Base, values: dict) -> None:
    for field, value in values.items():
        setattr(item, field, value)