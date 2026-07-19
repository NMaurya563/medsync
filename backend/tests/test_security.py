from datetime import timedelta
from uuid import uuid4

import jwt
import pytest
from fastapi import HTTPException

from app.api.dependencies import require_roles
from app.core.security import (
    create_access_token,
    create_token,
    decode_token,
    hash_password,
    now_utc,
    verify_password,
)
from app.models import User


def test_password_hash():
    hashed = hash_password("a-test-password-123")
    assert hashed != "a-test-password-123"
    assert verify_password("a-test-password-123", hashed)
    assert not verify_password("incorrect", hashed)


def test_access_token():
    user_id, session_id = uuid4(), uuid4()
    payload = decode_token(create_access_token(user_id, session_id), "access")
    assert payload["sub"] == str(user_id)
    assert payload["sid"] == str(session_id)


def test_expired_token():
    token = create_token(uuid4(), uuid4(), "access", now_utc() - timedelta(seconds=5))
    with pytest.raises(jwt.ExpiredSignatureError):
        decode_token(token, "access")


def test_refresh_cannot_be_used_as_access():
    token = create_token(uuid4(), uuid4(), "refresh", now_utc() + timedelta(minutes=5))
    with pytest.raises(jwt.InvalidTokenError):
        decode_token(token, "access")


def test_role_guard():
    patient = User(role="patient")
    assert require_roles("patient")(patient) is patient
    with pytest.raises(HTTPException) as error:
        require_roles("admin")(patient)
    assert error.value.status_code == 403
