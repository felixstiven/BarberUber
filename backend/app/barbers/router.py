from uuid import UUID

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_current_user, get_db
from app.barbers.schemas import (
    BarberProfileCreate,
    BarberProfileUpdate,
    BarberProfileResponse,
    BarberProfileDetailResponse,
    BarberServiceCreate,
    BarberServiceResponse,
    BarberPhotoCreate,
    BarberPhotoResponse,
    ScheduleCreate,
    ScheduleUpdate,
    ScheduleResponse,
    BarberListResponse,
)
from app.barbers.service import BarberService

router = APIRouter(prefix="/barbers", tags=["barbers"])


def _get_service(db: AsyncSession = Depends(get_db)) -> BarberService:
    return BarberService(db=db)


@router.get("", response_model=dict)
async def list_barbers(
    city: str | None = Query(None),
    min_rating: float | None = Query(None, ge=0, le=5),
    is_active: bool = Query(True),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    service: BarberService = Depends(_get_service),
):
    barbers, total = await service.list_barbers(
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

        items.append({
            "id": barber.id,
            "name": barber.name,
            "description": barber.description,
            "city": barber.city,
            "avg_rating": barber.avg_rating,
            "review_count": barber.review_count,
            "is_active": barber.is_active,
            "primary_photo": primary_photo,
        })

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": (total + limit - 1) // limit,
    }


@router.get("/me", response_model=BarberProfileDetailResponse)
async def get_my_barber_profile(
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    if current_user.get("role") != "barber":
        from fastapi import HTTPException
        raise HTTPException(status_code=403, detail="Solo los barberos pueden acceder a este recurso")
    
    user_id = UUID(current_user["sub"])
    profile = await service.get_barber_profile(user_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Perfil de barbero no encontrado")
    return profile


@router.get("/{barber_id}", response_model=BarberProfileDetailResponse)
async def get_barber(
    barber_id: UUID,
    service: BarberService = Depends(_get_service),
):
    barber = await service.get_barber(barber_id)
    if not barber:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    return barber


@router.post("", response_model=BarberProfileResponse, status_code=status.HTTP_201_CREATED)
async def create_barber_profile(
    data: BarberProfileCreate,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    if current_user.get("role") != "barber":
        from fastapi import HTTPException
        raise HTTPException(
            status_code=403,
            detail="Solo los barberos pueden crear un perfil"
        )

    user_id = UUID(current_user["sub"])
    return await service.create_profile(user_id, data)


@router.put("/{barber_id}", response_model=BarberProfileResponse)
async def update_barber_profile(
    barber_id: UUID,
    data: BarberProfileUpdate,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    return await service.update_profile(barber_id, user_id, data)


@router.get("/{barber_id}/services", response_model=list[BarberServiceResponse])
async def get_barber_services(
    barber_id: UUID,
    service: BarberService = Depends(_get_service),
):
    barber = await service.get_barber(barber_id)
    if not barber:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    return barber.get("services", [])


@router.post("/{barber_id}/services", response_model=BarberServiceResponse, status_code=status.HTTP_201_CREATED)
async def add_barber_service(
    barber_id: UUID,
    data: BarberServiceCreate,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    return await service.add_service(barber_id, user_id, data)


@router.delete("/{barber_id}/services/{service_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_barber_service(
    barber_id: UUID,
    service_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    await service.delete_service(service_id, barber_id, user_id)


@router.get("/{barber_id}/photos", response_model=list[BarberPhotoResponse])
async def get_barber_photos(
    barber_id: UUID,
    service: BarberService = Depends(_get_service),
):
    barber = await service.get_barber(barber_id)
    if not barber:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    return barber.get("photos", [])


@router.post("/{barber_id}/photos", response_model=BarberPhotoResponse, status_code=status.HTTP_201_CREATED)
async def add_barber_photo(
    barber_id: UUID,
    data: BarberPhotoCreate,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    return await service.add_photo(barber_id, user_id, data)


@router.get("/{barber_id}/schedule", response_model=list[ScheduleResponse])
async def get_barber_schedule(
    barber_id: UUID,
    service: BarberService = Depends(_get_service),
):
    barber = await service.get_barber(barber_id)
    if not barber:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Barbero no encontrado")
    return barber.get("schedules", [])


@router.post("/{barber_id}/schedule", response_model=ScheduleResponse, status_code=status.HTTP_201_CREATED)
async def add_barber_schedule(
    barber_id: UUID,
    data: ScheduleCreate,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    return await service.add_schedule(barber_id, user_id, data)


@router.put("/{barber_id}/schedule/{schedule_id}", response_model=ScheduleResponse)
async def update_barber_schedule(
    barber_id: UUID,
    schedule_id: UUID,
    data: ScheduleUpdate,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    return await service.update_schedule(schedule_id, barber_id, user_id, data)


@router.delete("/{barber_id}/schedule/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_barber_schedule(
    barber_id: UUID,
    schedule_id: UUID,
    current_user: dict = Depends(get_current_user),
    service: BarberService = Depends(_get_service),
):
    user_id = UUID(current_user["sub"])
    await service.delete_schedule(schedule_id, barber_id, user_id)