import uuid
from datetime import datetime, time
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.barbers.repository import BarberRepository
from app.barbers.schemas import (
    BarberProfileCreate,
    BarberProfileUpdate,
    BarberServiceCreate,
    BarberPhotoCreate,
    ScheduleCreate,
    ScheduleUpdate,
    BarberProfileResponse,
    BarberProfileDetailResponse,
    BarberServiceResponse,
    BarberPhotoResponse,
    ScheduleResponse,
)
from app.exceptions import ConflictException, ForbiddenException, NotFoundException


class BarberService:
    def __init__(self, db: AsyncSession) -> None:
        self.repo = BarberRepository(db)

    async def list_barbers(
        self,
        city: Optional[str] = None,
        min_rating: Optional[float] = None,
        is_active: Optional[bool] = None,
        page: int = 1,
        limit: int = 20,
    ) -> tuple[list[dict], int]:
        barbers, total = await self.repo.list_barbers(
            city=city,
            min_rating=min_rating,
            is_active=is_active,
            page=page,
            limit=limit,
        )

        items = []
        for barber in barbers:
            primary_photo = None
            if barber.photos:
                for photo in barber.photos:
                    if photo.is_primary:
                        primary_photo = photo.file_key
                        break
                if not primary_photo:
                    primary_photo = barber.photos[0].file_key

            items.append(BarberProfileResponse.model_validate(barber).model_dump())

        return items, total

    async def get_barber(self, barber_id: uuid.UUID) -> Optional[dict]:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            return None
        return BarberProfileDetailResponse.model_validate(barber).model_dump()

    async def get_barber_profile(self, user_id: uuid.UUID) -> Optional[dict]:
        barber = await self.repo.get_by_user_id(user_id)
        if not barber:
            return None
        return await self.get_barber(barber.id)

    async def create_profile(
        self,
        user_id: uuid.UUID,
        data: BarberProfileCreate,
    ) -> dict:
        existing = await self.repo.get_by_user_id(user_id)
        if existing:
            raise ConflictException("Ya tienes un perfil de barbero")

        barber = await self.repo.create_profile(
            user_id=user_id,
            name=data.name,
            description=data.description,
            address=data.address,
            city=data.city,
            lat=data.lat,
            lng=data.lng,
        )

        return BarberProfileResponse.model_validate(barber).model_dump()

    async def update_profile(
        self,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
        data: BarberProfileUpdate,
    ) -> dict:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes editar este perfil")

        update_data = data.model_dump(exclude_unset=True)
        barber = await self.repo.update_profile(barber, **update_data)

        return BarberProfileResponse.model_validate(barber).model_dump()

    async def add_service(
        self,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
        data: BarberServiceCreate,
    ) -> dict:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes agregar servicios a este perfil")

        service = await self.repo.add_service(
            barber_id=barber_id,
            name=data.name,
            price=float(data.price),
            duration_minutes=data.duration_minutes,
        )

        return BarberServiceResponse.model_validate(service).model_dump()

    async def delete_service(
        self,
        service_id: uuid.UUID,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
    ) -> None:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes eliminar servicios de este perfil")

        service = await self.repo.get_service(service_id)
        if not service or service.barber_id != barber_id:
            raise NotFoundException("Servicio no encontrado")

        await self.repo.delete_service(service)

    async def add_photo(
        self,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
        data: BarberPhotoCreate,
    ) -> dict:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes agregar fotos a este perfil")

        photo = await self.repo.add_photo(
            barber_id=barber_id,
            file_key=data.file_key,
            is_primary=data.is_primary,
        )

        return BarberPhotoResponse.model_validate(photo).model_dump()

    async def delete_photo(
        self,
        photo_id: uuid.UUID,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
    ) -> None:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes eliminar fotos de este perfil")

    async def add_schedule(
        self,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
        data: ScheduleCreate,
    ) -> dict:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes agregar horarios a este perfil")

        if barber.schedules:
            for existing in barber.schedules:
                if existing.day_of_week == data.day_of_week:
                    raise ConflictException(f"Ya tienes un horario para {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][data.day_of_week]}")

        schedule = await self.repo.add_schedule(
            barber_id=barber_id,
            day_of_week=data.day_of_week,
            start_time=data.start_time,
            end_time=data.end_time,
            is_available=data.is_available,
        )

        return ScheduleResponse.model_validate(schedule).model_dump()

    async def update_schedule(
        self,
        schedule_id: uuid.UUID,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
        data: ScheduleUpdate,
    ) -> dict:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes modificar horarios de este perfil")

        schedule = await self.repo.get_schedule(schedule_id)
        if not schedule or schedule.barber_id != barber_id:
            raise NotFoundException("Horario no encontrado")

        update_data = data.model_dump(exclude_unset=True)
        schedule = await self.repo.update_schedule(schedule, **update_data)

        return ScheduleResponse.model_validate(schedule).model_dump()

    async def delete_schedule(
        self,
        schedule_id: uuid.UUID,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
    ) -> None:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes eliminar horarios de este perfil")

        schedule = await self.repo.get_schedule(schedule_id)
        if not schedule or schedule.barber_id != barber_id:
            raise NotFoundException("Horario no encontrado")

        await self.repo.delete_schedule(schedule)

    async def add_blocked_slot(
        self,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
        start_datetime,
        end_datetime,
        reason: Optional[str] = None,
    ) -> dict:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes bloquear horarios de este perfil")

        slot = await self.repo.add_blocked_slot(
            barber_id=barber_id,
            start_datetime=start_datetime,
            end_datetime=end_datetime,
            reason=reason,
        )

        return {
            "id": slot.id,
            "barber_id": slot.barber_id,
            "start_datetime": slot.start_datetime,
            "end_datetime": slot.end_datetime,
            "reason": slot.reason,
        }

    async def delete_blocked_slot(
        self,
        slot_id: uuid.UUID,
        barber_id: uuid.UUID,
        user_id: uuid.UUID,
    ) -> None:
        barber = await self.repo.get_by_id(barber_id)
        if not barber:
            raise NotFoundException("Barbero no encontrado")

        if barber.user_id != user_id:
            raise ForbiddenException("No puedes desbloquear horarios de este perfil")

        slot = await self.repo.get_blocked_slot(slot_id)
        if not slot or slot.barber_id != barber_id:
            raise NotFoundException("Bloqueo no encontrado")

        await self.repo.delete_blocked_slot(slot)