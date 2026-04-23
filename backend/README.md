# Perfume Store — Backend

FastAPI service backed by Microsoft SQL Server (Express) via ODBC Driver 17.

## Prerequisites

- Python 3.11+
- SQL Server Express running locally (default instance: `localhost\SQLEXPRESS`)
- [Microsoft ODBC Driver 17 for SQL Server](https://learn.microsoft.com/sql/connect/odbc/download-odbc-driver-for-sql-server)
- An empty database created in SQL Server, e.g.:
  ```sql
  CREATE DATABASE PerfumeStore;
  ```

## Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate         # Windows
pip install -r requirements.txt
copy .env.example .env          # then edit .env with real values
```

Fill in `.env` — at minimum `JWT_SECRET_KEY`, PayPal sandbox keys, and Cloudinary credentials.

## Run

```bash
uvicorn app.main:app --reload --port 8000
```

## Smoke tests

- App liveness: <http://localhost:8000/health>
- Database connectivity: <http://localhost:8000/health/db>
- OpenAPI docs: <http://localhost:8000/docs>

If `/health/db` returns `"database": "unreachable"`, verify:

1. SQL Server Express service is running.
2. The `PerfumeStore` database exists.
3. `DB_SERVER`, `DB_NAME`, and `DB_DRIVER` in `.env` match your local install.
4. ODBC Driver 17 is installed (`odbcad32.exe` → Drivers tab).
