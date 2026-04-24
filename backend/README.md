# Perfume Store — Backend

FastAPI service backed by PostgreSQL (Neon) via psycopg2.

## Prerequisites

- Python 3.11+
- A PostgreSQL database. In production we use [Neon](https://neon.tech); any
  Postgres 14+ instance works locally.
- The full connection string for the database (Neon provides one in the
  dashboard). Set it as `DATABASE_URL` in `.env`.

## Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate         # Windows
pip install -r requirements.txt
copy .env.example .env          # then edit .env with real values
```

Fill in `.env` — at minimum `DATABASE_URL` and `JWT_SECRET_KEY`. PayPal
and Cloudinary credentials are optional; endpoints that depend on them
will fail at call time until they're set.

## Seed the database

Once `DATABASE_URL` points at an empty (but schema-initialized) Postgres
database, load a starter catalog of eight luxury fragrances:

```bash
python -m app.core.init_db   # create tables if they don't exist yet
python seed.py               # insert starter products (idempotent)
```

`seed.py` is a no-op if the `products` table already has rows, so it's
safe to re-run.

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## Smoke tests

- App liveness: <http://localhost:8000/health>
- Database connectivity: <http://localhost:8000/health/db>
- OpenAPI docs: <http://localhost:8000/docs>

If `/health/db` returns `"database": "unreachable"`, verify:

1. `DATABASE_URL` in `.env` (or the deploy environment) is correct.
2. The database is reachable from this host (Neon projects can auto-suspend
   on the free tier — the first request after idle may take a few seconds).
3. The URL includes `?sslmode=require` when connecting to Neon.
