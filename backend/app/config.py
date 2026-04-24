from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import List


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env", 
        extra="ignore",
        env_file_encoding="utf-8",
    )

    # Application
    environment: str = "development"
    secret_key: str = "change_me"
    allowed_origins: str = "http://localhost:3000"

    # Database
    database_url: str = (
        "postgresql+asyncpg://barber:barber_secret@localhost:5432/barber_marketplace"
    )

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # MinIO
    minio_endpoint: str = "minio:9000"
    minio_root_user: str = "minio_admin"
    minio_root_password: str = "minio_secret"
    minio_bucket_kyc: str = "kyc-documents"
    minio_bucket_receipts: str = "payment-receipts"
    minio_bucket_photos: str = "barber-photos"
    minio_use_ssl: bool = False

    # JWT
    jwt_secret_key: str = "change_me"
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 15
    jwt_refresh_token_expire_days: int = 7

    # Email
    smtp_host: str = "smtp.gmail.com"
    smtp_port: int = 587
    smtp_user: str = "stivensena2017@gmail.com"
    smtp_password: str = "krfviqioiqmljwtd"
    smtp_from_email: str = "stivensena2017@gmail.com"
    email_from_name: str = "Barber Uber"

    # Email - Development (optional override for testing)
    use_ethereal_email: bool = False

    # SMS (Twilio)
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_phone_number: str = ""

    # Payments (Stripe)
    stripe_secret_key: str = ""
    stripe_webhook_secret: str = ""
    commission_rate: float = 0.10

    # MercadoPago
    mercadopago_access_token: str = ""
    mercadopago_webhook_secret: str = ""

    # Rate Limiting
    rate_limit_login_max_attempts: int = 5
    rate_limit_login_window_seconds: int = 600
    rate_limit_login_block_seconds: int = 900
    rate_limit_public_max_requests: int = 100
    rate_limit_public_window_seconds: int = 60

    # KYC
    kyc_otp_expire_seconds: int = 300
    kyc_otp_max_attempts: int = 3
    kyc_document_max_size_mb: int = 5

    # Fraud Detection
    fraud_max_accounts_per_ip: int = 3
    fraud_late_cancel_warning_threshold: int = 3
    fraud_late_cancel_suspend_threshold: int = 5
    fraud_late_cancel_window_days: int = 30
    fraud_barber_reject_threshold: int = 3
    fraud_barber_reject_window_days: int = 7
    fraud_barber_visibility_penalty_days: int = 14

    @property
    def allowed_origins_list(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",")]


settings = Settings()
