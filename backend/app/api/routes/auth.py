from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import select

from app.api.dependencies import DB, Admin, CurrentUser, current_session
from app.models import AuthSession, User
from app.schemas.contracts import (
    LoginIn,
    ProfileIn,
    RefreshIn,
    RegisterIn,
    TokenOut,
    UserOut,
)
from app.services import auth

router = APIRouter(tags=["accounts"])


@router.post("/auth/register", response_model=UserOut, status_code=201)
def register(data: RegisterIn, db: DB):
    return auth.register(db, data)


@router.post("/auth/login", response_model=TokenOut)
def login(data: LoginIn, db: DB):
    return auth.login(db, str(data.email), data.password)


@router.post("/auth/refresh", response_model=TokenOut)
def refresh(data: RefreshIn, db: DB):
    return auth.refresh_tokens(db, data.refresh_token)


@router.post("/auth/logout", status_code=204)
def logout(db: DB, session: Annotated[AuthSession, Depends(current_session)]):
    session.revoked = True
    db.commit()
    return Response(status_code=204)


@router.get("/users/me", response_model=UserOut)
def me(user: CurrentUser):
    return user


@router.put("/users/me", response_model=UserOut)
def update_me(data: ProfileIn, db: DB, user: CurrentUser):
    user.full_name, user.phone = data.name, data.phone
    db.commit()
    return user


@router.get("/admin/sellers/pending", response_model=list[UserOut])
def pending_sellers(db: DB, admin: Admin):
    return db.scalars(
        select(User)
        .where(
            User.role == "seller", User.is_active.is_(False), User.deleted_at.is_(None)
        )
        .order_by(User.created_at)
        .limit(100)
    ).all()


@router.post("/admin/sellers/{seller_id}/approve", response_model=UserOut)
def approve_seller(seller_id: UUID, db: DB, admin: Admin):
    seller = db.get(User, seller_id)
    if seller is None or seller.role != "seller" or seller.deleted_at is not None:
        raise HTTPException(404, "Seller not found.")
    seller.is_active = True
    db.commit()
    return seller
