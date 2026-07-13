import hmac
import uuid
from datetime import timedelta

import jwt
from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import (
    create_access_token,
    create_token,
    decode_token,
    hash_password,
    hash_token,
    now_utc,
    verify_password,
)
from app.models import AuthSession, User
from app.schemas.contracts import RegisterIn, TokenOut, UserOut

DUMMY_HASH = hash_password("unused-dummy-password-for-login-timing")


def unauthorized() -> HTTPException:
    return HTTPException(
        status_code=401,
        detail="Invalid credentials or expired session.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def register(db: Session, data: RegisterIn) -> User:
    user = User(
        email=str(data.email).lower(),
        full_name=data.name,
        phone=data.phone,
        role=data.role,
        hashed_password=hash_password(data.password),
        is_active=data.role != "seller",
        email_verified=False,
    )

    db.add(user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="This email is already registered.",
        )

    db.refresh(user)
    return user


def issue_tokens(db: Session, user: User) -> TokenOut:
    settings = get_settings()
    expiry = now_utc() + timedelta(days=settings.refresh_token_expire_days)

    session = AuthSession(
        id=uuid.uuid4(),
        user_id=user.id,
        refresh_hash="",
        expires_at=expiry,
    )

    refresh = create_token(user.id, session.id, "refresh", expiry)
    session.refresh_hash = hash_token(refresh)

    user.last_login_at = now_utc()
    db.add(session)
    db.commit()

    return token_response(user, session, refresh)


def token_response(
    user: User,
    session: AuthSession,
    refresh: str,
) -> TokenOut:
    return TokenOut(
        access_token=create_access_token(user.id, session.id),
        refresh_token=refresh,
        expires_in=get_settings().access_token_expire_minutes * 60,
        user=UserOut.model_validate(user),
    )


def login(db: Session, email: str, password: str) -> TokenOut:
    user = db.scalar(
        select(User).where(User.email == email.strip().lower())
    )

    valid = verify_password(
        password,
        user.hashed_password if user else DUMMY_HASH,
    )

    if not valid or user is None:
        raise unauthorized()

    if not user.is_active or user.deleted_at is not None:
        raise unauthorized()

    return issue_tokens(db, user)


def refresh_tokens(db: Session, token: str) -> TokenOut:
    try:
        payload = decode_token(token, "refresh")
        session_id = uuid.UUID(payload["sid"])
        user_id = uuid.UUID(payload["sub"])
    except (jwt.InvalidTokenError, ValueError, KeyError, TypeError):
        raise unauthorized()

    session = db.scalar(
        select(AuthSession)
        .where(AuthSession.id == session_id)
        .with_for_update()
    )

    if (
        session is None
        or session.user_id != user_id
        or session.revoked
        or session.expires_at <= now_utc()
    ):
        raise unauthorized()

    if not hmac.compare_digest(session.refresh_hash, hash_token(token)):
        session.revoked = True
        db.commit()
        raise unauthorized()

    user = db.get(User, user_id)

    if user is None or not user.is_active or user.deleted_at is not None:
        raise unauthorized()

    refresh = create_token(
        user.id,
        session.id,
        "refresh",
        session.expires_at,
    )

    session.refresh_hash = hash_token(refresh)
    db.commit()

    return token_response(user, session, refresh)