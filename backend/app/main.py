from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.api import auth as auth_routes
from app.api import orders as orders_routes
from app.api import products as products_routes
from app.api import webhooks as webhooks_routes
from app.core.config import settings
from app.core.database import engine

app = FastAPI(
    title="Perfume Store API",
    version="0.1.0",
    description="Backend API for the Perfume Store e-commerce platform.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_routes.router)
app.include_router(products_routes.router)
app.include_router(orders_routes.router)
app.include_router(webhooks_routes.router)


@app.get("/health", tags=["system"])
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/db", tags=["system"])
def health_db() -> dict[str, str]:
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "ok", "database": "reachable"}
    except Exception as exc:
        return {"status": "error", "database": "unreachable", "detail": str(exc)}
