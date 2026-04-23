from urllib.parse import quote_plus

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    # ---------- Database (MSSQL via pyodbc) ----------
    DB_SERVER: str = "localhost\\SQLEXPRESS"
    DB_NAME: str = "PerfumeStore"
    DB_DRIVER: str = "ODBC Driver 17 for SQL Server"
    DB_TRUSTED_CONNECTION: bool = True
    DB_USER: str | None = None
    DB_PASSWORD: str | None = None

    # ---------- JWT ----------
    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60

    # ---------- CORS ----------
    FRONTEND_ORIGIN: str = "http://localhost:3000"

    # ---------- PayPal ----------
    PAYPAL_CLIENT_ID: str
    PAYPAL_SECRET: str
    PAYPAL_MODE: str = "sandbox"
    PAYPAL_WEBHOOK_ID: str | None = None
    PAYPAL_CURRENCY: str = "USD"
    # Set to False ONLY for local testing without a real PayPal webhook
    # setup. In production this MUST stay True.
    PAYPAL_WEBHOOK_VERIFY: bool = True

    # ---------- Cloudinary ----------
    CLOUDINARY_CLOUD_NAME: str
    CLOUDINARY_API_KEY: str
    CLOUDINARY_API_SECRET: str

    # ---------- Email (Resend) ----------
    # Optional: if RESEND_API_KEY is unset, receipt sending is skipped
    # (the rest of the webhook still completes normally).
    RESEND_API_KEY: str | None = None
    # Must be a verified sender domain in your Resend account.
    FROM_EMAIL: str = "Deluxe Sense <orders@deluxesense.com>"

    @property
    def database_url(self) -> str:
        # Build an ODBC connection string and pass it through SQLAlchemy's
        # odbc_connect parameter so backslashes in the server name (e.g.
        # "localhost\SQLEXPRESS") survive URL encoding.
        if self.DB_TRUSTED_CONNECTION:
            odbc_str = (
                f"DRIVER={{{self.DB_DRIVER}}};"
                f"SERVER={self.DB_SERVER};"
                f"DATABASE={self.DB_NAME};"
                f"Trusted_Connection=yes;"
            )
        else:
            if not self.DB_USER or not self.DB_PASSWORD:
                raise ValueError(
                    "DB_USER and DB_PASSWORD must be set when "
                    "DB_TRUSTED_CONNECTION is False."
                )
            odbc_str = (
                f"DRIVER={{{self.DB_DRIVER}}};"
                f"SERVER={self.DB_SERVER};"
                f"DATABASE={self.DB_NAME};"
                f"UID={self.DB_USER};"
                f"PWD={self.DB_PASSWORD};"
            )
        return f"mssql+pyodbc:///?odbc_connect={quote_plus(odbc_str)}"

    @property
    def paypal_api_base(self) -> str:
        return (
            "https://api-m.paypal.com"
            if self.PAYPAL_MODE == "live"
            else "https://api-m.sandbox.paypal.com"
        )


settings = Settings()
