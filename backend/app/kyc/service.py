import logging
import random
from datetime import datetime, timedelta, timezone
from uuid import UUID

from redis.asyncio import Redis
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.config import settings
from app.exceptions import AuthException, ValidationException
from app.kyc.models import KYCDocument
from app.kyc.repository import KYCRepository
from app.shared.sms import SMSClient
from app.shared.storage import StorageClient

logger = logging.getLogger(__name__)

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "application/pdf"}


class KYCService:
    def __init__(self, db: AsyncSession, redis: Redis) -> None:
        self.db = db
        self.redis = redis
        self.repo = KYCRepository(db)

    async def send_otp(self, user_id: UUID, phone: str) -> None:
        otp_code = str(random.randint(100000, 999999))
        expires_at = datetime.now(timezone.utc) + timedelta(
            seconds=settings.kyc_otp_expire_seconds
        )

        await self.repo.create_otp(user_id=user_id, otp_code=otp_code, expires_at=expires_at)

        sms_client = SMSClient()
        await sms_client.send(phone=phone, message=f"Your verification code is: {otp_code}")

        logger.info("OTP sent to user %s", user_id)

    async def verify_otp(self, user_id: UUID, otp_code: str) -> bool:
        otp = await self.repo.get_active_otp(user_id=user_id)
        if otp is None:
            raise AuthException("No active OTP found")

        attempts = await self.repo.increment_otp_attempts(otp.id)

        if attempts >= settings.kyc_otp_max_attempts:
            await self.repo.invalidate_otp(otp.id)
            raise AuthException("OTP invalidated after 3 failed attempts")

        if otp.otp_code != otp_code:
            raise AuthException("Invalid OTP")

        await self.repo.invalidate_otp(otp.id)
        return True

    async def upload_document(
        self,
        user_id: UUID,
        document_type: str,
        file_content: bytes,
        filename: str,
        content_type: str,
    ) -> KYCDocument:
        max_bytes = settings.kyc_document_max_size_mb * 1024 * 1024
        if len(file_content) > max_bytes:
            raise ValidationException(
                f"File size exceeds the maximum allowed size of {settings.kyc_document_max_size_mb}MB"
            )

        if content_type not in ALLOWED_CONTENT_TYPES:
            raise ValidationException(
                f"Invalid file type. Allowed types: {', '.join(ALLOWED_CONTENT_TYPES)}"
            )

        doc = await self.repo.create_document(user_id=user_id, document_type=document_type)

        storage_client = StorageClient()
        file_key = f"kyc/{user_id}/{doc.id}/{filename}"
        await storage_client.upload(
            bucket=settings.minio_bucket_kyc,
            key=file_key,
            data=file_content,
            content_type=content_type,
        )

        file_format = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
        doc = await self.repo.set_document_file(
            doc_id=doc.id, file_key=file_key, file_format=file_format
        )

        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if user is not None:
            user.kyc_status = "pending"
            self.db.add(user)
            await self.db.flush()

        logger.info("KYC document uploaded for user %s (doc_id=%s)", user_id, doc.id)
        return doc

    async def approve_kyc(self, user_id: UUID, admin_id: UUID) -> None:
        documents = await self.repo.get_documents_by_user(user_id=user_id)
        for doc in documents:
            if doc.status == "pending":
                await self.repo.update_document_status(doc_id=doc.id, status="approved")

        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if user is not None:
            user.kyc_status = "approved"
            if user.role == "barber":
                user.is_active = True
            self.db.add(user)
            await self.db.flush()

        logger.info("KYC approved for user %s by admin %s", user_id, admin_id)

    async def reject_kyc(self, user_id: UUID, admin_id: UUID, reason: str) -> None:
        documents = await self.repo.get_documents_by_user(user_id=user_id)
        for doc in documents:
            if doc.status == "pending":
                await self.repo.update_document_status(
                    doc_id=doc.id, status="rejected", rejection_reason=reason
                )

        result = await self.db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        if user is not None:
            user.kyc_status = "rejected"
            self.db.add(user)
            await self.db.flush()

        logger.info("KYC rejected for user %s by admin %s. Reason: %s", user_id, admin_id, reason)
