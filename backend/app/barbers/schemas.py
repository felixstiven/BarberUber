import uuid
from datetime import datetime, time
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class BarberServiceBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    price: Decimal = Field(..., ge=0)
    duration_minutes: int = Field(default=30, ge=5, le=480)


class BarberServiceCreate(BarberServiceBase):
    pass


class BarberServiceResponse(BarberServiceBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    barber_id: uuid.UUID
    is_active: bool
    created_at: datetime


class BarberPhotoBase(BaseModel):
    is_primary: bool = False


class BarberPhotoCreate(BarberPhotoBase):
    file_key: str


class BarberPhotoResponse(BarberPhotoBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    barber_id: uuid.UUID
    file_key: str
    created_at: datetime


class ScheduleBase(BaseModel):
    day_of_week: int = Field(..., ge=0, le=6)
    start_time: time
    end_time: time
    is_available: bool = True


class ScheduleCreate(ScheduleBase):
    pass


class ScheduleUpdate(BaseModel):
    day_of_week: Optional[int] = Field(None, ge=0, le=6)
    start_time: Optional[time] = None
    end_time: Optional[time] = None
    is_available: Optional[bool] = None


class ScheduleResponse(ScheduleBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    barber_id: uuid.UUID


class BarberProfileBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    address: Optional[str] = Field(None, max_length=500)
    city: Optional[str] = Field(None, max_length=255)
    lat: Optional[float] = Field(None, ge=-90, le=90)
    lng: Optional[float] = Field(None, ge=-180, le=180)


class BarberProfileCreate(BarberProfileBase):
    pass


class BarberProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    address: Optional[str] = Field(None, max_length=500)
    city: Optional[str] = Field(None, max_length=255)
    lat: Optional[float] = Field(None, ge=-90, le=90)
    lng: Optional[float] = Field(None, ge=-180, le=180)
    is_active: Optional[bool] = None


class BarberProfileResponse(BarberProfileBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    avg_rating: Optional[float]
    review_count: int
    is_active: bool
    has_visibility_penalty: bool
    created_at: datetime
    updated_at: datetime


class BarberProfileDetailResponse(BarberProfileResponse):
    services: list[BarberServiceResponse] = []
    photos: list[BarberPhotoResponse] = []
    schedules: list[ScheduleResponse] = []


class BarberListResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: Optional[str]
    city: Optional[str]
    avg_rating: Optional[float]
    review_count: int
    is_active: bool
    primary_photo: Optional[str] = None


class BarberListQueryParams(BaseModel):
    city: Optional[str] = None
    min_rating: Optional[float] = Field(None, ge=0, le=5)
    is_active: Optional[bool] = True
    page: int = Field(default=1, ge=1)
    limit: int = Field(default=20, ge=1, le=100)