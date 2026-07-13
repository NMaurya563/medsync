from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_token, now_utc
from app.db.session import get_db
from app.models import AuthSession, User
from app.services.auth import unauthorized

DB = Annotated[Session, Depends(get_db)]
bearer = HTTPBearer(auto_error=False)


def current_session(
    db: DB,
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> AuthSession:
    if credentials is None:
        raise unauthorized()
    try:
        payload = decode_token(credentials.credentials, "access")
        session_id, user_id = UUID(payload["sid"]), UUID(payload["sub"])
    except (jwt.InvalidTokenError, ValueError, KeyError, TypeError):
        raise unauthorized()
    session = db.get(AuthSession, session_id)
    if (
        session is None
        or session.user_id != user_id
        or session.revoked
        or session.expires_at <= now_utc()
    ):
        raise unauthorized()
    return session


def current_user(
    db: DB, session: Annotated[AuthSession, Depends(current_session)]
) -> User:
    user = db.get(User, session.user_id)
    if user is None or not user.is_active or user.deleted_at is not None:
        raise unauthorized()
    return user


CurrentUser = Annotated[User, Depends(current_user)]


def require_roles(*roles: str):
    def check(user: CurrentUser) -> User:
        if user.role not in roles:
            raise HTTPException(403, "This role cannot perform this action.")
        return user

    return check


Patient = Annotated[User, Depends(require_roles("patient"))]
Seller = Annotated[User, Depends(require_roles("seller"))]
Admin = Annotated[User, Depends(require_roles("admin"))]
