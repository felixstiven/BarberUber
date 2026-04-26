import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.appointments.models import Appointment, AppointmentService, Review, Payment, ChatMessage


class AppointmentRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, appointment_id: uuid.UUID) -> Optional[Appointment]:
        result = await self.db.execute(
            select(Appointment)
            .options(
                joinedload(Appointment.services),
            )
            .where(Appointment.id == appointment_id)
        )
        return result.unique().scalar_one_or_none()

    async def create(
        self,
        client_id: uuid.UUID,
        barber_id: uuid.UUID,
        barber_profile_id: uuid.UUID,
        scheduled_at: datetime,
        notes: Optional[str] = None,
    ) -> Appointment:
        appointment = Appointment(
            client_id=client_id,
            barber_id=barber_id,
            barber_profile_id=barber_profile_id,
            scheduled_at=scheduled_at,
            notes=notes,
        )
        self.db.add(appointment)
        await self.db.flush()
        await self.db.refresh(appointment)
        return appointment

    async def add_service(
        self,
        appointment_id: uuid.UUID,
        service_id: Optional[uuid.UUID],
        name: str,
        price,
        duration_minutes: int,
    ) -> AppointmentService:
        service = AppointmentService(
            appointment_id=appointment_id,
            service_id=service_id,
            name=name,
            price=price,
            duration_minutes=duration_minutes,
        )
        self.db.add(service)
        await self.db.flush()
        await self.db.refresh(service)
        return service

    async def update_total_price(
        self, appointment: Appointment, total_price
    ) -> Appointment:
        appointment.total_price = total_price
        await self.db.flush()
        await self.db.refresh(appointment)
        return appointment

    async def update_status(
        self, appointment: Appointment, status: str
    ) -> Appointment:
        appointment.status = status
        await self.db.flush()
        await self.db.refresh(appointment)
        return appointment

    async def list_for_client(
        self,
        client_id: uuid.UUID,
        status: Optional[str] = None,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[Appointment], int]:
        query = select(Appointment).where(Appointment.client_id == client_id)
        count_query = select(func.count(Appointment.id)).where(Appointment.client_id == client_id)

        if status:
            query = query.where(Appointment.status == status)
            count_query = count_query.where(Appointment.status == status)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        query = (
            query.options(joinedload(Appointment.services))
            .order_by(Appointment.scheduled_at.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        result = await self.db.execute(query)
        appointments = list(result.unique().scalars().all())

        return appointments, total

    async def list_for_barber(
        self,
        barber_id: uuid.UUID,
        status: Optional[str] = None,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[Appointment], int]:
        query = select(Appointment).where(Appointment.barber_id == barber_id)
        count_query = select(func.count(Appointment.id)).where(Appointment.barber_id == barber_id)

        if status:
            query = query.where(Appointment.status == status)
            count_query = count_query.where(Appointment.status == status)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        query = (
            query.options(joinedload(Appointment.services))
            .order_by(Appointment.scheduled_at.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        result = await self.db.execute(query)
        appointments = list(result.unique().scalars().all())

        return appointments, total


class ReviewRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_appointment(
        self, appointment_id: uuid.UUID
    ) -> Optional[Review]:
        result = await self.db.execute(
            select(Review).where(Review.appointment_id == appointment_id)
        )
        return result.scalar_one_or_none()

    async def create(
        self,
        appointment_id: uuid.UUID,
        client_id: uuid.UUID,
        barber_id: uuid.UUID,
        barber_profile_id: uuid.UUID,
        rating: int,
        comment: Optional[str] = None,
    ) -> Review:
        review = Review(
            appointment_id=appointment_id,
            client_id=client_id,
            barber_id=barber_id,
            barber_profile_id=barber_profile_id,
            rating=rating,
            comment=comment,
        )
        self.db.add(review)
        await self.db.flush()
        await self.db.refresh(review)
        return review

    async def list_for_barber(
        self,
        barber_profile_id: uuid.UUID,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[Review], int]:
        query = select(Review).where(
            Review.barber_profile_id == barber_profile_id,
            Review.is_visible == True,
        )
        count_query = select(func.count(Review.id)).where(
            Review.barber_profile_id == barber_profile_id,
            Review.is_visible == True,
        )

        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        query = (
            query.order_by(Review.created_at.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        result = await self.db.execute(query)
        reviews = list(result.scalars().all())

        return reviews, total


class PaymentRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_appointment(
        self, appointment_id: uuid.UUID
    ) -> Optional[Payment]:
        result = await self.db.execute(
            select(Payment).where(Payment.appointment_id == appointment_id)
        )
        return result.scalar_one_or_none()

    async def create(
        self,
        appointment_id: uuid.UUID,
        client_id: uuid.UUID,
        barber_id: uuid.UUID,
        method: str,
        amount,
        reference: Optional[str] = None,
        notes: Optional[str] = None,
    ) -> Payment:
        payment = Payment(
            appointment_id=appointment_id,
            client_id=client_id,
            barber_id=barber_id,
            method=method,
            amount=amount,
            reference=reference,
            notes=notes,
        )
        self.db.add(payment)
        await self.db.flush()
        await self.db.refresh(payment)
        return payment

    async def update_status(
        self, payment: Payment, status: str, transaction_id: Optional[str] = None
    ) -> Payment:
        payment.status = status
        if transaction_id:
            payment.transaction_id = transaction_id
        await self.db.flush()
        await self.db.refresh(payment)
        return payment


class ChatRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_appointment(
        self, appointment_id: uuid.UUID
    ) -> list[ChatMessage]:
        result = await self.db.execute(
            select(ChatMessage)
            .where(ChatMessage.appointment_id == appointment_id)
            .order_by(ChatMessage.created_at.asc())
        )
        return list(result.scalars().all())

    async def create(
        self,
        appointment_id: uuid.UUID,
        sender_id: uuid.UUID,
        content: str,
    ) -> ChatMessage:
        message = ChatMessage(
            appointment_id=appointment_id,
            sender_id=sender_id,
            content=content,
        )
        self.db.add(message)
        await self.db.flush()
        await self.db.refresh(message)
        return message

    async def mark_as_read(
        self, appointment_id: uuid.UUID, sender_id: uuid.UUID
    ) -> None:
        await self.db.execute(
            select(ChatMessage)
            .where(ChatMessage.appointment_id == appointment_id)
            .where(ChatMessage.sender_id != sender_id)
        )