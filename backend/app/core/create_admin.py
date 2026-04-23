"""CLI to bootstrap an administrator account.

Usage:
    # Interactive (prompts for email and password):
    python -m app.core.create_admin

    # Non-interactive (CI / scripted via env vars):
    set ADMIN_EMAIL=admin@example.com
    set ADMIN_PASSWORD=very-secret-password
    python -m app.core.create_admin

Exit codes:
    0 = admin created, or admin already exists with this email
    1 = email belongs to a non-admin user (refused — promote manually)
    2 = invalid input (bad email or password too short)
"""

from __future__ import annotations

import os
import sys
from getpass import getpass

from email_validator import EmailNotValidError, validate_email

from app.core.database import SessionLocal
from app.crud import user as crud_user

MIN_PASSWORD_LENGTH = 8


def _normalize_email(raw: str) -> str:
    return validate_email(raw, check_deliverability=False).normalized


def _prompt_email() -> str:
    while True:
        try:
            return _normalize_email(input("Admin email: ").strip())
        except EmailNotValidError as exc:
            print(f"  -> {exc}. Try again.")


def _prompt_password() -> str:
    while True:
        pw = getpass(f"Admin password (min {MIN_PASSWORD_LENGTH} chars): ")
        if len(pw) < MIN_PASSWORD_LENGTH:
            print("  -> too short. Try again.")
            continue
        if pw != getpass("Confirm password: "):
            print("  -> passwords do not match. Try again.")
            continue
        return pw


def main() -> int:
    env_email = os.environ.get("ADMIN_EMAIL")
    env_password = os.environ.get("ADMIN_PASSWORD")

    if env_email:
        try:
            email = _normalize_email(env_email)
        except EmailNotValidError as exc:
            print(f"ERROR: ADMIN_EMAIL invalid — {exc}", file=sys.stderr)
            return 2
    else:
        email = _prompt_email()

    if env_password:
        if len(env_password) < MIN_PASSWORD_LENGTH:
            print(
                f"ERROR: ADMIN_PASSWORD must be at least {MIN_PASSWORD_LENGTH} characters.",
                file=sys.stderr,
            )
            return 2
        password = env_password
    else:
        password = _prompt_password()

    db = SessionLocal()
    try:
        existing = crud_user.get_user_by_email(db, email)
        if existing is not None:
            if existing.is_admin:
                print(f"Admin {email!r} already exists (id={existing.id}). Nothing to do.")
                return 0
            print(
                f"ERROR: user {email!r} exists but is not an admin. "
                "Refusing to modify — promote or delete manually if intended.",
                file=sys.stderr,
            )
            return 1

        user = crud_user.create_user(
            db,
            email=email,
            password=password,
            is_admin=True,
        )
        print(f"Created admin user id={user.id} email={user.email}")
        return 0
    finally:
        db.close()


if __name__ == "__main__":
    sys.exit(main())
