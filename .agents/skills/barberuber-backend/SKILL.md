# BarberUber Backend Skill

## Propósito
Proporciona directrices específicas para desarrollar el backend de BarberUber usando FastAPI + SQLAlchemy async.

---

## 📁 Estructura de Módulos

```
module/
├── __init__.py      # Exporta router
├── models.py        # SQLAlchemy models (async)
├── schemas.py       # Pydantic schemas (Request/Response)
├── repository.py    # DB operations con async SQLAlchemy
├── service.py       # Business logic
└── router.py        # FastAPI endpoints
```

---

## 🎯 Patrones de Código

### Repository - Usar joinedload() para relaciones

```python
from sqlalchemy.orm import joinedload

async def get_by_id(db: AsyncSession, appointment_id: uuid.UUID):
    result = await db.execute(
        select(Appointment)
        .options(
            joinedload(Appointment.client),
            joinedload(Appointment.barber_profile),
            joinedload(Appointment.services)
        )
        .where(Appointment.id == appointment_id)
    )
    return result.unique().scalars().first()
```

### Service - Retornar dicts, no objetos ORM

```python
async def get_appointment(db: AsyncSession, appointment_id: uuid.UUID):
    appointment = await repository.get_by_id(db, appointment_id)
    if not appointment:
        raise NotFoundException("Appointment not found")
    return {
        "id": appointment.id,
        "status": appointment.status,
        "scheduled_at": appointment.scheduled_at,
        # ... más campos
    }
```

### Router - Pydantic valida el response

```python
@router.get("/{appointment_id}", response_model=AppointmentResponse)
async def get_appointment(
    appointment_id: uuid.UUID,
    db: AsyncSession = Depends(get_db)
):
    appointment = await service.get_appointment(db, appointment_id)
    return appointment  # Pydantic valida
```

---

## 🌐 Manejo de Zonas Horarias

### Backend recibe fecha con timezone del frontend

```python
from datetime import datetime, timezone

def parse_datetime_with_timezone(dt_str: str, tz_str: str = "America/Bogota") -> datetime:
    dt = datetime.fromisoformat(dt_str.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        import zoneinfo
        dt = dt.replace(tzinfo=zoneinfo.ZoneInfo(tz_str))
    return dt.astimezone(timezone.utc)
```

### Schema AppointmentCreate incluye timezone

```python
class AppointmentCreate(BaseModel):
    barber_id: uuid.UUID
    scheduled_at: str  # ISO 8601 con offset: "2026-04-27T10:00:00-05:00"
    timezone: Optional[str] = "America/Bogota"
```

---

## 🔐 Seguridad

- Siempre usar `AppException` subclases para errores
- Validar ownership: `appointment.client_id == current_user.id`
- Rate limiting por IP en `/auth/login`
- JWT access token (15 min) + refresh token (7 días)

---

## 🧪 Testing

Verificar cambios con:
```bash
# Backend
cd backend && uvicorn app.main:app --reload

# Frontend  
cd frontend && npm run dev
```

Endpoints para probar:
- `GET /api/barbers` - Lista barberos
- `POST /api/appointments` - Crear cita (requiere auth)
- `GET /api/appointments` - Mis citas