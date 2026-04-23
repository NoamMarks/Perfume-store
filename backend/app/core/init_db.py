"""One-shot table creation script.

Run from the backend/ directory once after creating the empty database:

    python -m app.core.init_db

Importing app.models registers every model on Base.metadata so create_all
can issue the matching CREATE TABLE statements.
"""

from app import models  # noqa: F401  — register models on Base.metadata
from app.core.database import Base, engine


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    print("Tables created (or already present):")
    for table in Base.metadata.sorted_tables:
        print(f"  - {table.name}")


if __name__ == "__main__":
    init_db()
