import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.appointments.repository import (
    AppointmentRepository,
    ReviewRepository,
    PaymentRepository,
    ChatRepository,
)
from app.appointments.schemas import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentServiceCreate,
    AppointmentResponse,
    AppointmentDetailResponse,
    AppointmentServiceResponse,
    ReviewCreate,
    ReviewResponse,
    PaymentCreate,
    PaymentResponse,
    ChatMessageCreate,
    ChatMessageResponse,
)
from app.barbers.repository import BarberRepository
from app.exceptions import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
)


class AppointmentService:
    def __init__(self, db: AsyncSession) -> None:
        self.repo = AppointmentRepository(db)
        self.review_repo = ReviewRepository(db)
        self.payment_repo = PaymentRepository(db)
        self.chat_repo = ChatRepository(db)
        self.barber_repo = BarberRepository(db)
        self.db = db

    async def create_appointment(
        self,
        client_id: uuid.UUID,
        data: AppointmentCreate,
    ) -> dict:
        barber = await self.barber_repo.get_by_id(data.barber_profile_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        scheduled_at_str = data.scheduled_at
        if scheduled_at_str.endswith('Z'):
            scheduled_at_str = scheduled_at_str.replace('Z', '+00:00')
        scheduled_at = datetime.fromisoformat(scheduled_at_str)
        if scheduled_at.tzinfo is None:
            scheduled_at = scheduled_at.replace(tzinfo=timezone.utc)
        scheduled_at_utc = scheduled_at.astimezone(timezone.utc)
        if scheduled_at_utc < datetime.now(timezone.utc):
            raise ConflictException("No puedes agendar en el pasado")

        if barber.blocked_slots:
            for slot in barber.blocked_slots:
                slot_start = slot.start_datetime.astimezone(timezone.utc)
                slot_end = slot.end_datetime.astimezone(timezone.utc)
                apt_time = scheduled_at_utc
                if slot_start <= apt_time <= slot_end:
                    raise ConflictException(
                        f"El barbero no está disponible en ese horario"
                    )

        appointment = await self.repo.create(
            client_id=client_id,
            barber_id=data.barber_id,
            barber_profile_id=data.barber_profile_id,
            scheduled_at=scheduled_at_utc,
            notes=data.notes,
        )

        total_price = Decimal(0)
        services_list = []
        for service_data in data.services:
            service = await self.repo.add_service(
                appointment_id=appointment.id,
                service_id=service_data.service_id,
                name=service_data.name,
                price=service_data.price,
                duration_minutes=service_data.duration_minutes,
            )
            total_price += service_data.price
            services_list.append(AppointmentServiceResponse.model_validate(service).model_dump())

        if total_price > 0:
            appointment = await self.repo.update_total_price(appointment, total_price)

        return {
            "id": str(appointment.id),
            "client_id": str(appointment.client_id),
            "barber_id": str(appointment.barber_id),
            "barber_profile_id": str(appointment.barber_profile_id),
            "status": appointment.status,
            "scheduled_at": appointment.scheduled_at,
            "notes": appointment.notes,
            "total_price": appointment.total_price,
            "is_paid": appointment.is_paid,
            "payment_method": appointment.payment_method,
            "services": services_list,
            "created_at": appointment.created_at,
            "updated_at": appointment.updated_at,
        }

    async def get_appointment(
        self, appointment_id: uuid.UUID
    ) -> Optional[dict]:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            return None
        return AppointmentDetailResponse.model_validate(appointment).model_dump()

    async def list_appointments(
        self,
        user_id: uuid.UUID,
        role: str,
        status: Optional[str] = None,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[dict], int]:
        if role == "barber":
            appointments, total = await self.repo.list_for_barber(
                user_id, status, page, limit
            )
        else:
            appointments, total = await self.repo.list_for_client(
                user_id, status, page, limit
            )

        items = [AppointmentResponse.model_validate(apt).model_dump() for apt in appointments]
        return items, total

    async def update_appointment(
        self,
        appointment_id: uuid.UUID,
        user_id: uuid.UUID,
        role: str,
        data: AppointmentUpdate,
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if role == "client":
            if appointment.client_id != user_id:
                raise ForbiddenException("No puedes editar esta cita")
            if appointment.status != "pending":
                raise ConflictException("Solo puedes editar citas pendientes")
        elif role == "barber":
            if appointment.barber_id != user_id:
                raise ForbiddenException("No puedes editar esta cita")

        update_data = data.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(appointment, key, value)

        await self.repo.update_status(appointment, appointment.status)

        return await self.get_appointment(appointment_id)

    async def accept_appointment(
        self, appointment_id: uuid.UUID, barber_id: uuid.UUID
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.barber_id != barber_id:
            raise ForbiddenException("No puedes aceptar esta cita")

        if appointment.status != "pending":
            raise ConflictException("Solo puedes aceptar citas pendientes")

        appointment = await self.repo.update_status(appointment, "accepted")
        return await self.get_appointment(appointment_id)

    async def reject_appointment(
        self, appointment_id: uuid.UUID, barber_id: uuid.UUID
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.barber_id != barber_id:
            raise ForbiddenException("No puedes rechazar esta cita")

        if appointment.status != "pending":
            raise ConflictException("Solo puedes rechazar citas pendientes")

        appointment = await self.repo.update_status(appointment, "rejected")
        return await self.get_appointment(appointment_id)

    async def complete_appointment(
        self, appointment_id: uuid.UUID, barber_id: uuid.UUID
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.barber_id != barber_id:
            raise ForbiddenException("No puedes completar esta cita")

        if appointment.status != "accepted":
            raise ConflictException("Solo puedes completar citas aceptadas")

        appointment = await self.repo.update_status(appointment, "completed")
        return await self.get_appointment(appointment_id)

    async def cancel_appointment(
        self, appointment_id: uuid.UUID, user_id: uuid.UUID, role: str
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if role == "client" and appointment.client_id != user_id:
            raise ForbiddenException("No puedes cancelar esta cita")
        if role == "barber" and appointment.barber_id != user_id:
            raise ForbiddenException("No puedes cancelar esta cita")

        if appointment.status in ["completed", "cancelled"]:
            raise ConflictException("No puedes cancelar esta cita")

        appointment = await self.repo.update_status(appointment, "cancelled")
        return await self.get_appointment(appointment_id)

    async def create_review(
        self,
        appointment_id: uuid.UUID,
        client_id: uuid.UUID,
        data: ReviewCreate,
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.client_id != client_id:
            raise ForbiddenException("Solo el cliente puede dejar reseñas")

        if appointment.status != "completed":
            raise ConflictException("Solo puedes reseñar servicios completados")

        existing_review = await self.review_repo.get_by_appointment(appointment_id)
        if existing_review:
            raise ConflictException("Ya dejaste una reseña para esta cita")

        review = await self.review_repo.create(
            appointment_id=appointment_id,
            client_id=client_id,
            barber_id=appointment.barber_id,
            barber_profile_id=appointment.barber_profile_id,
            rating=data.rating,
            comment=data.comment,
        )

        await self._update_barber_rating(appointment.barber_profile_id)

        return ReviewResponse.model_validate(review).model_dump()

    async def _update_barber_rating(self, barber_profile_id: uuid.UUID) -> None:
        reviews, _ = await self.review_repo.list_for_barber(barber_profile_id, 1, 1000)
        if reviews:
            total_rating = sum(r.rating for r in reviews)
            avg_rating = total_rating / len(reviews)
            barber = await self.barber_repo.get_by_id(barber_profile_id)
            if barber:
                barber.avg_rating = round(avg_rating, 1)
                barber.review_count = len(reviews)
                await self.db.flush()

    async def create_payment(
        self,
        appointment_id: uuid.UUID,
        client_id: uuid.UUID,
        data: PaymentCreate,
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.client_id != client_id:
            raise ForbiddenException("Solo el cliente puede registrar pagos")

        if appointment.status in ["cancelled", "rejected"]:
            raise ConflictException("No puedes pagar una cita cancelada o rechazada")

        existing_payment = await self.payment_repo.get_by_appointment(appointment_id)
        if existing_payment and existing_payment.status == "confirmed":
            raise ConflictException("Esta cita ya tiene un pago confirmado")

        payment = await self.payment_repo.create(
            appointment_id=appointment_id,
            client_id=client_id,
            barber_id=appointment.barber_id,
            method=data.method,
            amount=appointment.total_price,
            reference=data.reference,
            notes=data.notes,
        )

        appointment.is_paid = True
        appointment.payment_method = data.method
        await self.db.flush()

        return PaymentResponse.model_validate(payment).model_dump()

    async def confirm_payment(
        self, payment_id: uuid.UUID, barber_id: uuid.UUID
    ) -> dict:
        from sqlalchemy import select
        from app.appointments.models import Payment

        result = await self.db.execute(
            select(Payment).where(Payment.id == payment_id)
        )
        payment = result.scalar_one_or_none()
        if not payment:
            raise NotFoundException("Pago no encontrado")

        appointment = await self.repo.get_by_id(payment.appointment_id)
        if appointment.barber_id != barber_id:
            raise ForbiddenException("No puedes confirmar este pago")

        payment = await self.payment_repo.update_status(payment, "confirmed")
        appointment.is_paid = True
        await self.db.flush()

        return {
            "id": payment.id,
            "status": payment.status,
            "updated_at": payment.updated_at,
        }

    async def get_chat(
        self, appointment_id: uuid.UUID, user_id: uuid.UUID
    ) -> list[dict]:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.client_id != user_id and appointment.barber_id != user_id:
            raise ForbiddenException("No tienes acceso a este chat")

        messages = await self.chat_repo.get_by_appointment(appointment_id)
        await self.chat_repo.mark_as_read(appointment_id, user_id)

        return [
            ChatMessageResponse.model_validate(m).model_dump()
            for m in messages
        ]

    async def send_message(
        self,
        appointment_id: uuid.UUID,
        sender_id: uuid.UUID,
        data: ChatMessageCreate,
    ) -> dict:
        appointment = await self.repo.get_by_id(appointment_id)
        if not appointment:
            raise NotFoundException("Cita no encontrada")

        if appointment.client_id != sender_id and appointment.barber_id != sender_id:
            raise ForbiddenException("No tienes acceso a este chat")

        message = await self.chat_repo.create(
            appointment_id=appointment_id,
            sender_id=sender_id,
            content=data.content,
        )

        return ChatMessageResponse.model_validate(message).model_dump()