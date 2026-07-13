from getpass import getpass

from pydantic import EmailStr, TypeAdapter
from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models import User


def main() -> None:
    email = str(TypeAdapter(EmailStr).validate_python(input("Admin email: "))).lower()
    name = input("Full name: ").strip()
    password = getpass("Password (12–128 characters): ")
    if not 2 <= len(name) <= 120 or not 12 <= len(password) <= 128:
        raise SystemExit("Invalid name or password length.")
    with SessionLocal() as db:
        if db.scalar(select(User).where(User.email == email)):
            raise SystemExit("Account already exists; no changes made.")
        db.add(
            User(
                email=email,
                full_name=name,
                role="admin",
                hashed_password=hash_password(password),
                is_active=True,
            )
        )
        db.commit()
    print("Admin created.")


if __name__ == "__main__":
    main()
