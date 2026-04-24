from uuid import UUID

from fastapi import APIRouter, Depends, UploadFile, Form
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.kyc.schemas import SendOTPRequest, UploadDocumentResponse, VerifyOTPRequest
from app.kyc.service import KYCService
from app.shared.redis_client import get_redis

router = APIRouter(prefix="/kyc", tags=["kyc"])


@router.post("/send-otp")
async def send_otp(
    body: SendOTPRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
):
    user_id = UUID(current_user["sub"])
    service = KYCService(db=db, redis=redis)
    await service.send_otp(user_id=user_id, phone=body.phone)
    return {"message": "OTP sent"}


@router.post("/verify-otp")
async def verify_otp(
    body: VerifyOTPRequest,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
):
    user_id = UUID(current_user["sub"])
    service = KYCService(db=db, redis=redis)
    await service.verify_otp(user_id=user_id, otp_code=body.otp_code)
    return {"message": "Phone verified"}


@router.post("/upload-document", response_model=UploadDocumentResponse)
async def upload_document(
    file: UploadFile,
    document_type: str = Form(...),
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
):
    user_id = UUID(current_user["sub"])
    file_content = await file.read()
    service = KYCService(db=db, redis=redis)
    doc = await service.upload_document(
        user_id=user_id,
        document_type=document_type,
        file_content=file_content,
        filename=file.filename or "document",
        content_type=file.content_type or "application/octet-stream",
    )
    return doc
