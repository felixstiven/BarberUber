import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, field_validator


class SendOTPRequest(BaseModel):
    phone: str


class VerifyOTPRequest(BaseModel):
    otp_code: str

    @field_validator("otp_code")
    @classmethod
    def validate_otp_code(cls, v: str) -> str:
        if not v.isdigit() or len(v) != 6:
            raise ValueError("otp_code must be exactly 6 digits")
        return v


class UploadDocumentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    document_type: str
    status: str
    created_at: datetime


class KYCStatusResponse(BaseModel):
    kyc_status: str
    message: str
