from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.appointments.schemas import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse,
    AppointmentDetailResponse,
    ReviewCreate,
    ReviewResponse,
    PaymentCreate,
    PaymentResponse,
    ChatMessageCreate,
    ChatMessageResponse,
)
from app.appointments.service import AppointmentService

router = APIRouter(prefix="/appointments", tags=["appointments"])


def _get_service(db: AsyncSession = Depends(get_db)) -> AppointmentService:
    return AppointmentService(db=db)


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_appointment(
    data: AppointmentCreate,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "client":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los clientes pueden crear citas")

    user_id = UUID(current_user["sub"])
    return await service.create_appointment(user_id, data)


@router.get("", response_model=dict)
async def list_appointments(
    status: str | None = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    role = current_user.get("role")

    appointments, total = await service.list_appointments(
        user_id, role, status, page, limit
    )

    return {
        "items": [AppointmentResponse.model_validate(apt) for apt in appointments],
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit,
    }


@router.get("/{appointment_id}", response_model=AppointmentDetailResponse)
async def get_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    appointment = await service.get_appointment(appointment_id)
    if not appointment:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Cita no encontrada")
    return AppointmentDetailResponse.model_validate(appointment)


@router.put("/{appointment_id}", response_model=AppointmentDetailResponse)
async def update_appointment(
    appointment_id: UUID,
    data: AppointmentUpdate,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    role = current_user.get("role")
    appointment = await service.update_appointment(appointment_id, user_id, role, data)
    return AppointmentDetailResponse.model_validate(appointment)


@router.put("/{appointment_id}/accept", response_model=AppointmentDetailResponse)
async def accept_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "barber":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los barberos pueden aceptar citas")

    barber_id = UUID(current_user["sub"])
    appointment = await service.accept_appointment(appointment_id, barber_id)
    return AppointmentDetailResponse.model_validate(appointment)


@router.put("/{appointment_id}/reject", response_model=AppointmentDetailResponse)
async def reject_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "barber":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los barberos pueden rechazar citas")

    barber_id = UUID(current_user["sub"])
    appointment = await service.reject_appointment(appointment_id, barber_id)
    return AppointmentDetailResponse.model_validate(appointment)


@router.put("/{appointment_id}/complete", response_model=AppointmentDetailResponse)
async def complete_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "barber":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los barberos pueden completar citas")

    barber_id = UUID(current_user["sub"])
    appointment = await service.complete_appointment(appointment_id, barber_id)
    return AppointmentDetailResponse.model_validate(appointment)


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
async def cancel_appointment(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    role = current_user.get("role")
    await service.cancel_appointment(appointment_id, user_id, role)


@router.post("/{appointment_id}/review", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
async def create_review(
    appointment_id: UUID,
    data: ReviewCreate,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "client":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los clientes pueden crear reseñas")

    client_id = UUID(current_user["sub"])
    review = await service.create_review(appointment_id, client_id, data)
    return ReviewResponse.model_validate(review)


@router.post("/{appointment_id}/payment", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def create_payment(
    appointment_id: UUID,
    data: PaymentCreate,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "client":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los clientes pueden registrar pagos")

    client_id = UUID(current_user["sub"])
    payment = await service.create_payment(appointment_id, client_id, data)
    return PaymentResponse.model_validate(payment)


@router.put("/{appointment_id}/payment/{payment_id}/confirm", response_model=dict)
async def confirm_payment(
    appointment_id: UUID,
    payment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    if current_user.get("role") != "barber":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los barberos pueden confirmar pagos")

    barber_id = UUID(current_user["sub"])
    return await service.confirm_payment(payment_id, barber_id)


@router.get("/{appointment_id}/chat", response_model=list[ChatMessageResponse])
async def get_chat(
    appointment_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    messages = await service.get_chat(appointment_id, user_id)
    return [ChatMessageResponse.model_validate(m) for m in messages]


@router.post("/{appointment_id}/chat", response_model=ChatMessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    appointment_id: UUID,
    data: ChatMessageCreate,
    current_user: dict = Depends(get_current_user),
    service: AppointmentService = Depends(_get_service),
):
    sender_id = UUID(current_user["sub"])
    message = await service.send_message(appointment_id, sender_id, data)
    return ChatMessageResponse.model_validate(message)