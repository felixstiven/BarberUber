import uuid
from typing import Optional

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from app.barbers.models import (
    BarberProfile,
    BarberService,
    BarberPhoto,
    Schedule,
    BlockedSlot,
)


class BarberRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def get_by_id(self, barber_id: uuid.UUID) -> Optional[BarberProfile]:
        result = await self.db.execute(
            select(BarberProfile)
            .options(
                joinedload(BarberProfile.services),
                joinedload(BarberProfile.photos),
                joinedload(BarberProfile.schedules),
                joinedload(BarberProfile.blocked_slots),
            )
            .where(BarberProfile.id == barber_id)
        )
        return result.unique().scalar_one_or_none()

    async def get_by_user_id(self, user_id: uuid.UUID) -> Optional[BarberProfile]:
        result = await self.db.execute(
            select(BarberProfile).where(BarberProfile.user_id == user_id)
        )
        return result.scalar_one_or_none()

    async def list_barbers(
        self,
        city: Optional[str] = None,
        min_rating: Optional[float] = None,
        is_active: Optional[bool] = True,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[BarberProfile], int]:
        base_query = select(BarberProfile)
        count_query = select(func.count(BarberProfile.id))

        if city:
            base_query = base_query.where(func.lower(BarberProfile.city) == city.lower())
            count_query = count_query.where(func.lower(BarberProfile.city) == city.lower())
        if min_rating is not None:
            base_query = base_query.where(BarberProfile.avg_rating >= min_rating)
            count_query = count_query.where(BarberProfile.avg_rating >= min_rating)
        if is_active is not None:
            base_query = base_query.where(BarberProfile.is_active == is_active)
            count_query = count_query.where(BarberProfile.is_active == is_active)

        total_result = await self.db.execute(count_query)
        total = total_result.scalar() or 0

        query = (
            base_query
            .options(joinedload(BarberProfile.photos))
            .order_by(BarberProfile.created_at.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        result = await self.db.execute(query)
        barbers = list(result.unique().scalars().all())

        return barbers, total

    async def create_profile(
        self,
        user_id: uuid.UUID,
        name: str,
        description: Optional[str] = None,
        address: Optional[str] = None,
        city: Optional[str] = None,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
    ) -> BarberProfile:
        barber = BarberProfile(
            user_id=user_id,
            name=name,
            description=description,
            address=address,
            city=city,
            lat=lat,
            lng=lng,
        )
        self.db.add(barber)
        await self.db.flush()
        await self.db.refresh(barber)
        return barber

    async def update_profile(
        self,
        barber: BarberProfile,
        **kwargs,
    ) -> BarberProfile:
        for key, value in kwargs.items():
            if value is not None and hasattr(barber, key):
                setattr(barber, key, value)
        await self.db.flush()
        await self.db.refresh(barber)
        return barber

    async def add_service(
        self,
        barber_id: uuid.UUID,
        name: str,
        price: float,
        duration_minutes: int = 30,
    ) -> BarberService:
        service = BarberService(
            barber_id=barber_id,
            name=name,
            price=price,
            duration_minutes=duration_minutes,
        )
        self.db.add(service)
        await self.db.flush()
        await self.db.refresh(service)
        return service

    async def get_service(
        self,
        service_id: uuid.UUID,
    ) -> Optional[BarberService]:
        result = await self.db.execute(
            select(BarberService).where(BarberService.id == service_id)
        )
        return result.scalar_one_or_none()

    async def delete_service(self, service: BarberService) -> None:
        await self.db.delete(service)
        await self.db.flush()

    async def add_photo(
        self,
        barber_id: uuid.UUID,
        file_key: str,
        is_primary: bool = False,
    ) -> BarberPhoto:
        if is_primary:
            result = await self.db.execute(
                select(BarberPhoto)
                .where(BarberPhoto.barber_id == barber_id)
                .where(BarberPhoto.is_primary == True)
            )
            existing_primary = result.scalar_one_or_none()
            if existing_primary:
                existing_primary.is_primary = False

        photo = BarberPhoto(
            barber_id=barber_id,
            file_key=file_key,
            is_primary=is_primary,
        )
        self.db.add(photo)
        await self.db.flush()
        await self.db.refresh(photo)
        return photo

    async def delete_photo(self, photo: BarberPhoto) -> None:
        await self.db.delete(photo)
        await self.db.flush()

    async def add_schedule(
        self,
        barber_id: uuid.UUID,
        day_of_week: int,
        start_time,
        end_time,
        is_available: bool = True,
    ) -> Schedule:
        schedule = Schedule(
            barber_id=barber_id,
            day_of_week=day_of_week,
            start_time=start_time,
            end_time=end_time,
            is_available=is_available,
        )
        self.db.add(schedule)
        await self.db.flush()
        await self.db.refresh(schedule)
        return schedule

    async def get_schedule(self, schedule_id: uuid.UUID) -> Optional[Schedule]:
        result = await self.db.execute(
            select(Schedule).where(Schedule.id == schedule_id)
        )
        return result.scalar_one_or_none()

    async def update_schedule(
        self,
        schedule: Schedule,
        **kwargs,
    ) -> Schedule:
        for key, value in kwargs.items():
            if value is not None and hasattr(schedule, key):
                setattr(schedule, key, value)
        await self.db.flush()
        await self.db.refresh(schedule)
        return schedule

    async def delete_schedule(self, schedule: Schedule) -> None:
        await self.db.delete(schedule)
        await self.db.flush()

    async def add_blocked_slot(
        self,
        barber_id: uuid.UUID,
        start_datetime,
        end_datetime,
        reason: Optional[str] = None,
    ) -> BlockedSlot:
        slot = BlockedSlot(
            barber_id=barber_id,
            start_datetime=start_datetime,
            end_datetime=end_datetime,
            reason=reason,
        )
        self.db.add(slot)
        await self.db.flush()
        await self.db.refresh(slot)
        return slot

    async def get_blocked_slot(self, slot_id: uuid.UUID) -> Optional[BlockedSlot]:
        result = await self.db.execute(
            select(BlockedSlot).where(BlockedSlot.id == slot_id)
        )
        return result.scalar_one_or_none()

    async def delete_blocked_slot(self, slot: BlockedSlot) -> None:
        await self.db.delete(slot)
        await self.db.flush()