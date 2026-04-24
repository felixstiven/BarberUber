from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.kyc.models import KYCDocument, OTPRecord


class KYCRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    # --- OTP ---

    async def create_otp(
        self, user_id: UUID, otp_code: str, expires_at: datetime
    ) -> OTPRecord:
        otp = OTPRecord(user_id=user_id, otp_code=otp_code, expires_at=expires_at)
        self.db.add(otp)
        await self.db.flush()
        await self.db.refresh(otp)
        return otp

    async def get_active_otp(self, user_id: UUID) -> OTPRecord | None:
        now = datetime.now(timezone.utc)
        result = await self.db.execute(
            select(OTPRecord)
            .where(
                OTPRecord.user_id == user_id,
                OTPRecord.is_used.is_(False),
                OTPRecord.expires_at > now,
            )
            .order_by(OTPRecord.created_at.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def invalidate_otp(self, otp_id: UUID) -> None:
        await self.db.execute(
            update(OTPRecord).where(OTPRecord.id == otp_id).values(is_used=True)
        )
        await self.db.flush()

    async def increment_otp_attempts(self, otp_id: UUID) -> int:
        result = await self.db.execute(
            select(OTPRecord).where(OTPRecord.id == otp_id)
        )
        otp = result.scalar_one()
        otp.attempts += 1
        self.db.add(otp)
        await self.db.flush()
        await self.db.refresh(otp)
        return otp.attempts

    # --- KYC Documents ---

    async def create_document(
        self, user_id: UUID, document_type: str
    ) -> KYCDocument:
        doc = KYCDocument(user_id=user_id, document_type=document_type)
        self.db.add(doc)
        await self.db.flush()
        await self.db.refresh(doc)
        return doc

    async def update_document_status(
        self,
        doc_id: UUID,
        status: str,
        rejection_reason: str | None = None,
    ) -> KYCDocument:
        result = await self.db.execute(
            select(KYCDocument).where(KYCDocument.id == doc_id)
        )
        doc = result.scalar_one()
        doc.status = status
        doc.rejection_reason = rejection_reason
        self.db.add(doc)
        await self.db.flush()
        await self.db.refresh(doc)
        return doc

    async def set_document_file(
        self, doc_id: UUID, file_key: str, file_format: str
    ) -> KYCDocument:
        result = await self.db.execute(
            select(KYCDocument).where(KYCDocument.id == doc_id)
        )
        doc = result.scalar_one()
        doc.file_key = file_key
        doc.file_format = file_format
        self.db.add(doc)
        await self.db.flush()
        await self.db.refresh(doc)
        return doc

    async def get_documents_by_user(self, user_id: UUID) -> list[KYCDocument]:
        result = await self.db.execute(
            select(KYCDocument)
            .where(KYCDocument.user_id == user_id)
            .order_by(KYCDocument.created_at.desc())
        )
        return list(result.scalars().all())

    async def get_document_by_id(self, doc_id: UUID) -> KYCDocument | None:
        result = await self.db.execute(
            select(KYCDocument).where(KYCDocument.id == doc_id)
        )
        return result.scalar_one_or_none()
