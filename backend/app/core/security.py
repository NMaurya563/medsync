import hashlib
from datetime import datetime, timedelta, timezone
from uuid import UUID, uuid4

import jwt
from pwdlib import PasswordHash

from app.core.config import get_settings

password_hasher = PasswordHash.recommended()
ALGORITHM = "HS256"
ISSUER = "medsync-api"
AUDIENCE = "medsync-frontend"


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_hasher.verify(password, hashed_password)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_token(
    user_id: UUID,
    session_id: UUID,
    token_type: str,
    expires_at: datetime,
) -> str:
    return jwt.encode(
        {
            "sub": str(user_id),
            "sid": str(session_id),
            "type": token_type,
            "jti": str(uuid4()),
            "iat": now_utc(),
            "exp": expires_at,
            "iss": ISSUER,
            "aud": AUDIENCE,
        },
        get_settings().secret_key.get_secret_value(),
        algorithm=ALGORITHM,
    )


def create_access_token(user_id: UUID, session_id: UUID) -> str:
    expiry = now_utc() + timedelta(
        minutes=get_settings().access_token_expire_minutes
    )
    return create_token(user_id, session_id, "access", expiry)


def decode_token(token: str, expected_type: str) -> dict:
    payload = jwt.decode(
        token,
        get_settings().secret_key.get_secret_value(),
        algorithms=[ALGORITHM],
        issuer=ISSUER,
        audience=AUDIENCE,
        options={
            "require": ["sub", "sid", "type", "jti", "iat", "exp", "iss", "aud"]
        },
    )

    if payload["type"] != expected_type:
        raise jwt.InvalidTokenError("Wrong token type.")

    return payload