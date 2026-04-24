from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ---------- Database (PostgreSQL via psycopg2) ----------
    DATABASE_URL: str

    # ---------- JWT ----------
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60

    # ---------- CORS ----------
    FRONTEND_ORIGIN: str = "http://localhost:3000"

    # ---------- PayPal ----------
    # Optional so the app can boot without real credentials; requests that
    # hit PayPal will fail at call time with a 401 from the PayPal API.
    PAYPAL_CLIENT_ID: str | None = None
    PAYPAL_SECRET: str | None = None
    PAYPAL_MODE: str = "sandbox"
    PAYPAL_WEBHOOK_ID: str | None = None
    PAYPAL_CURRENCY: str = "USD"
    # Set to False ONLY for local testing without a real PayPal webhook
    # setup. In production this MUST stay True.
    PAYPAL_WEBHOOK_VERIFY: bool = True

    # ---------- Cloudinary ----------
    # Optional; leave unset until image uploads are wired up.
    CLOUDINARY_CLOUD_NAME: str | None = None
    CLOUDINARY_API_KEY: str | None = None
    CLOUDINARY_API_SECRET: str | None = None

    # ---------- Email (Resend) ----------
    # Optional: if RESEND_API_KEY is unset, receipt sending is skipped
    # (the rest of the webhook still completes normally).
    RESEND_API_KEY: str | None = None
    # Must be a verified sender domain in your Resend account.
    FROM_EMAIL: str = "Deluxe Sense <orders@deluxesense.com>"

    @property
    def database_url(self) -> str:
        # Neon/Render sometimes hand out URLs with the legacy "postgres://"
        # scheme, which SQLAlchemy 2.x rejects. Pin the driver to psycopg2.
        url = self.DATABASE_URL
        if url.startswith("postgres://"):
            url = "postgresql+psycopg2://" + url[len("postgres://") :]
        elif url.startswith("postgresql://"):
            url = "postgresql+psycopg2://" + url[len("postgresql://") :]
        return url

    @property
    def paypal_api_base(self) -> str:
        return (
            "https://api-m.paypal.com"
            if self.PAYPAL_MODE == "live"
            else "https://api-m.sandbox.paypal.com"
        )


settings = Settings()
