import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class AppointmentServiceCreate(BaseModel):
    service_id: Optional[uuid.UUID] = None
    name: str = Field(..., min_length=1, max_length=255)
    price: Decimal = Field(..., ge=0)
    duration_minutes: int = Field(default=30, ge=5, le=480)


class AppointmentServiceResponse(AppointmentServiceCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    appointment_id: uuid.UUID


class AppointmentCreate(BaseModel):
    barber_id: uuid.UUID
    barber_profile_id: uuid.UUID
    scheduled_at: str
    timezone: Optional[str] = "America/Bogota"
    notes: Optional[str] = None
    services: list[AppointmentServiceCreate] = Field(default_factory=list)


class AppointmentUpdate(BaseModel):
    notes: Optional[str] = None


class AppointmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    client_id: uuid.UUID
    barber_id: uuid.UUID
    barber_profile_id: uuid.UUID
    status: str
    scheduled_at: datetime
    notes: Optional[str]
    total_price: Decimal
    is_paid: bool
    payment_method: Optional[str]
    created_at: datetime
    updated_at: datetime


class AppointmentDetailResponse(AppointmentResponse):
    services: list[AppointmentServiceResponse] = []


class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = Field(None, max_length=1000)


class ReviewUpdate(BaseModel):
    rating: Optional[int] = Field(None, ge=1, le=5)
    comment: Optional[str] = Field(None, max_length=1000)
    is_visible: Optional[bool] = None


class ReviewResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    appointment_id: uuid.UUID
    client_id: uuid.UUID
    barber_id: uuid.UUID
    barber_profile_id: uuid.UUID
    rating: int
    comment: Optional[str]
    is_visible: bool
    created_at: datetime


class PaymentCreate(BaseModel):
    method: str = Field(..., pattern="^(cash|transfer)$")
    reference: Optional[str] = None
    notes: Optional[str] = None


class PaymentUpdate(BaseModel):
    status: Optional[str] = Field(None, pattern="^(pending|confirmed|failed)$")
    transaction_id: Optional[str] = None
    notes: Optional[str] = None


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    appointment_id: uuid.UUID
    client_id: uuid.UUID
    barber_id: uuid.UUID
    method: str
    status: str
    amount: Decimal
    currency: str
    transaction_id: Optional[str]
    reference: Optional[str]
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class ChatMessageCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)


class ChatMessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    appointment_id: uuid.UUID
    sender_id: uuid.UUID
    content: str
    is_read: bool
    created_at: datetime


class AppointmentListQuery(BaseModel):
    status: Optional[str] = None
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=20, ge=1, le=100)