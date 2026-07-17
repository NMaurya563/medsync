from fastapi import APIRouter, HTTPException
from sqlalchemy.exc import SQLAlchemyError

from app.api.routes import auth, care, community, marketplace
from app.api.routes import health as health_records
from app.core.config import get_settings
from app.db.session import engine

router = APIRouter()
for module in (auth, health_records, marketplace, community, care):
    router.include_router(module.router)


@router.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok", "service": get_settings().app_name}


@router.get("/ready", tags=["system"])
def readiness() -> dict[str, str]:
    try:
        with engine.connect() as connection:
            connection.exec_driver_sql("SELECT 1")
    except SQLAlchemyError:
        raise HTTPException(503, "Database is unavailable.")
    return {"status": "ready"}
