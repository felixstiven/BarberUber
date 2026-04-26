# BarberUber - Guía para Agentes y Desarrolladores

## 📋 Propósito

Este documento establece las directrices para cualquier agente o desarrollador que trabaje en el proyecto BarberUber. Antes de realizar cambios, **debe revisarse este documento y obtenerse permiso del propietario** para integrar modificaciones.

---

## 🎯 Visión del Proyecto

**BarberUber** es un marketplace de servicios de barbería que conecta:
- **Clientes** pueden encontrar barberos por ubicación, reservar citas, pagar y calificar servicios.
- **Barberos** pueden crear perfiles profesionales, gestionar agenda, aceptar/rechazar citas y construir reputación.

### Características Clave
- Autenticación segura (JWT +验证码 de email/phone)
- KYC (Know Your Customer) para verificación de barberos
- Sistema de reservas con gestión de agenda
- Reseñas y calificaciones
- Pagos múltiples (efectivo, transferencia, plataforma)
- Chat interno (para evitar evasión)
- Sistema anti-fraude
- Fidelización (puntos, descuentos)

---

## 🏗️ Arquitectura del Proyecto

```
BarberUber/
├── backend/                 # FastAPI (Python 3.12)
│   └── app/
│       ├── main.py        # App factory, middleware, lifespan
│       ├── config.py     # Settings centralizados
│       ├── database.py   # SQLAlchemy async engine
│       ├── dependencies.py # get_db, get_current_user
│       ├── exceptions.py  # Custom exceptions
│       ├── auth/         # ✅ Implementado (~80%)
│       │   ├── models.py      # User, RefreshToken, AuditLog
│       │   ├── schemas.py     # Request/Response schemas
│       │   ├── repository.py # DB operations
│       │   ├── service.py  # Business logic
│       │   └── router.py  # Endpoints /api/auth/*
│       ├── kyc/          # ✅ Implementado (~70%)
│       │   ├── models.py      # KYCDocument, OTPRecord
│       │   ├── schemas.py
│       │   ├── repository.py
│       │   ├── service.py
│       │   └── router.py   # Endpoints /api/kyc/*
│       ├── barbers/       # ✅ Implementado (~90%)
│       │   ├── models.py      # ✅ BarberProfile, BarberService, etc.
│       │   ├── schemas.py    # ✅ Pydantic schemas
│       │   ├── repository.py # ✅ DB operations
│       │   ├── service.py   # ✅ Business logic
│       │   └── router.py   # ✅ Endpoints /api/barbers/*
│       ├── appointments/ # ❌ NO IMPLEMENTADO
│       ├── reviews/       # ❌ NO IMPLEMENTADO
│       ├── payments/    # ❌ NO IMPLEMENTADO
│       ├── chat/        # ❌ NO IMPLEMENTADO
│       └── shared/      # Utilidades
│           ├── security.py    # JWT, bcrypt
│           ├── redis_client.py
│           ├── rate_limiter.py
│           ├── storage.py     # MinIO
│           └── sms.py       # Twilio
├── frontend/             # ❌ Solo Dockerfile (sin código)
├── nginx/                # Reverse proxy + SSL
├── docker-compose.yml     # Desarrollo
└── docker-compose.prod.yml # Producción
```

---

## ⚙️ Stack Tecnológico

| Capa | Tecnología |
|------|------------|
| Backend | FastAPI + Python 3.12 + Uvicorn |
| ORM | SQLAlchemy 2.0 (async) |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| File Storage | MinIO (S3-compatible) |
| Auth | JWT (access + refresh tokens) |
| Password Hash | bcrypt (cost=12) |
| Rate Limiting | Redis + Nginx |
| Frontend | React + TypeScript + Vite |
| UI | TailwindCSS |
| State | React Query |
| Validations | Zod |
| Web Server | Nginx + Docker |

---

## 🔐 Seguridad Implementada

### Lo que ya está hecho:
- ✅ JWT con access token (15 min) y refresh token (7 días)
- ✅ Bcrypt para contraseñas (cost=12)
- ✅ Rate limiting por IP ( Redis + Nginx)
- ✅ Security headers (CSP, HSTS, X-Frame-Options, etc.)
- ✅ CORS configurado
- ✅ Validación de inputs con Pydantic
- ✅ Auditoría de acciones (AuditLog)
- ✅ Protección contra SQL Injection (ORM)
- ✅ Hash de contraseñas con salt

### Lo que falta:
- ⚠️ Sanitización explícita de inputs en ciertos endpoints
- ⚠️ Rate limiting por usuario autenticado
- ⚠️ Loggeo de seguridad detallado

---

## 🗄️ Modelos de Base de Datos

### Users (auth/models.py)
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| email | String(255) | UNIQUE, index |
| hashed_password | String(255) | bcrypt hash |
| full_name | String(255) | |
| phone | String(50) | nullable |
| role | Enum | client, barber, admin |
| is_email_verified | Boolean | default=False |
| kyc_status | Enum | none, pending, approved, rejected |
| is_blocked | Boolean | default=False |
| registration_ip | String(45) | nullable |
| created_at | DateTime | auto |

### Barber Profiles (barbers/models.py)
| Campo | Tipo | Notas |
|-------|------|-------|
| id | UUID | PK |
| user_id | UUID | FK -> users.id, UNIQUE |
| name | String(255) | |
| description | String(1000) | nullable |
| address | String(500) | nullable |
| city | String(255) | nullable |
| lat/lng | Float | Para geolocalización |
| avg_rating | Float | nullable |
| review_count | Integer | default=0 |
| is_active | Boolean | default=False |
| has_visibility_penalty | Boolean | anti-fraude |

### Servicios de Barbero
- `BarberService`: name, price, duration_minutes
- `BarberPhoto`: file_key, is_primary
- `Schedule`: day_of_week (0-6), start_time, end_time
- `BlockedSlot`: reason, start_datetime, end_datetime

### KYC
- `KYCDocument`: document_type, file_key, status
- `OTPRecord`: otp_code, is_used, attempts, expires_at

---

## 📡 Endpoints del API

### ✅ /api/auth/* (Implementado)
| Método | Endpoint | Descripción |
|--------|----------|------------|
| POST | /auth/register | Registro de usuario |
| POST | /auth/login | Login (rate limited) |
| POST | /auth/logout | Logout (revoca refresh token) |
| POST | /auth/refresh | Refresh access token |
| GET | /auth/verify-email/{token} | Verificar email |
| POST | /auth/upgrade-to-barber | Convertir cliente a barbero |

### ✅ /api/kyc/* (IMPLEMENTADO)
| Método | Endpoint | Descripción |
|--------|----------|------------|
| POST | /kyc/send-otp | Enviar OTP al teléfono |
| POST | /kyc/verify-otp | Verificar OTP |
| POST | /kyc/submit | Enviar documentos KYC |
| GET | /kyc/status | Ver estado KYC actual |
| GET | /kyc/my-documents | Ver mis documentos |

### ✅ /api/barbers/* (IMPLEMENTADO)
| Método | Endpoint | Descripción |
|--------|----------|------------|
| GET | /barbers | Listar barberos (con filtros) |
| GET | /barbers/{id} | Ver perfil público |
| GET | /barbers/me | Mi perfil (barber) |
| POST | /barbers | Crear perfil |
| PUT | /barbers/{id} | Actualizar perfil |
| GET | /barbers/{id}/services | Servicios |
| POST | /barbers/{id}/services | Agregar servicio |
| POST | /barbers/{id}/photos | Subir foto |
| POST | /barbers/{id}/schedule | Agregar horario |

### ✅ /api/appointments/* (IMPLEMENTADO)
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST | /appointments | Crear reserva |
| GET | /appointments | Ver mis citas |
| GET | /appointments/{id} | Ver cita específica |
| PUT | /appointments/{id} | Actualizar cita |
| DELETE | /appointments/{id} | Cancelar cita |
| PUT | /appointments/{id}/accept | Aceptar (barber) |
| PUT | /appointments/{id}/reject | Rechazar (barber) |
| PUT | /appointments/{id}/complete | Completar (barber) |

### ❌ /api/reviews/* (NO IMPLEMENTADO)
```
POST   /reviews           # Crear reseña
GET    /reviews/barber/{barber_id} # Ver reseñas de barbero
```

### ❌ /api/payments/* (NO IMPLEMENTADO)
```
POST   /payments/create-intent  # Crear intent de pago
POST   /payments/confirm       # Confirmar pago
GET    /payments/history        # Historial de pagos
POST   /payments/webhook        # Webhook de Stripe/MercadoPago
```

---

## 🚫 Lo que NO Existe (Debe Crearse)

### Módulos completos por crear:
1. **barbers/router.py + service.py + repository.py + schemas.py**
2. **appointments/** (módulo completo)
3. **reviews/** (módulo completo)
4. **payments/** (módulo completo)
5. **chat/** (módulo para chat interno)
6. **users/router.py** (gestión de perfil)

### Otros archivos faltantes:
- Frontend (React + TypeScript)
- Migraciones de Alembic completas
- Script de seed de datos
- Tests unitarios
- Chat interno (anti-evasión)

---

## 📝 Convenciones de Código

### Estructura de cada módulo:
```
module/
├── __init__.py      # Exporta router
├── models.py        # SQLAlchemy models
├── schemas.py      # Pydantic schemas (Request/Response)
├── repository.py   # DB operations
├── service.py     # Business logic
└── router.py    # FastAPI endpoints
```

### Naming Conventions:
- **Archivos**: snake_case (e.g., `barber_service.py`)
- **Clases**: PascalCase (e.g., `BarberService`)
- **Funciones**: snake_case (e.g., `get_barber`)
- **Constantes**: UPPER_SNAKE_CASE
- **Variables**: snake_case

### Patrones a seguir:
- **Repository**: `get_by_email()`, `create_user()`, `update_user()`, etc.
- **Service**: Lógica de negocio, validaciones, llamadas a repository
- **Router**: Dependencias `Depends(get_db)`, validación de schemas
- **Excepciones**: Usar `AppException` subclases (`AuthException`, `NotFoundException`, etc.)

### Imports obligatorios:
```python
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.dependencies import get_current_user, get_db
from app.exceptions import AppException, NotFoundException
```

---

## 🔧 Configuración de Entorno

Variables obligatorias en `.env`:
```bash
# App
SECRET_KEY=change_me
ALLOWED_ORIGINS=http://localhost:3000
ENVIRONMENT=development

# Database
DATABASE_URL=postgresql+asyncpg://user:pass@host:5432/db

# Redis
REDIS_URL=redis://:password@host:6379/0

# JWT
JWT_SECRET_KEY=change_me
JWT_ALGORITHM=HS256

# MinIO
MINIO_ENDPOINT=minio:9000
MINIO_ROOT_USER=minio_admin
MINIO_ROOT_PASSWORD=change_me

# SMTP (SendGrid)
SMTP_HOST=smtp.sendgrid.net
SMTP_PASSWORD=

# SMS (Twilio)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=

# Pagos
STRIPE_SECRET_KEY=
MERCADOPAGO_ACCESS_TOKEN=
```

---

## ⚠️ Requisitos Antes de Integrar Cambios

### Antes de escribir código:
1. ✅ Revisar este documento AGENTS.md
2. ✅ Leer Context.md para entender la visión completa
3. ✅ Revisar código existente para seguir patrones
4. ✅ Verificar que no duplique funcionalidad

### Para integrar cambios:
1. 🚫 **NO hacer commits directos** sin aprobación
2. ✅ Crear cambios en archivos separados
3. ✅ Mantener tipo de errores custom (AppException)
4. ✅ Usar los mismos patrones de repository/service/router
5. ✅ Agregar tests si es posible
6. ✅ Verificar con lint/typecheck

### Antes de запуar cambios:
1. ✅ Revisar que no haya credenciales hardcodeadas
2. ✅ Verificar que las configuraciones usen settings
3. ✅ Mantener clean code (funciones pequeñas, responsabilidades claras)
4. ✅ Documentar cualquier decisión técnica

---

## 📞 Recursos

- **Context.md**: requirements y visión del proyecto
- **.env.example**: variables de entorno de ejemplo
- **docker-compose.yml**: servicios de infraestructura
- **nginx/nginx.conf**: configuración de reverse proxy

---

## 📊 Estado Actual del Proyecto

| Módulo | Estado | Notas |
|-------|--------|-------|
| Auth | ✅ ~90% | Registro, login, JWT, verificación email, upgrade to barber |
| KYC | ✅ ~80% | OTP, upload documentos, estados KYC |
| Barbers | ✅ ~90% | Perfil, servicios, horarios, fotos, filtros |
| Appointments | ✅ ~85% | Reservas, aceptar/rechazar/completar, servicios |
| Reviews | ⚠️ Modelo | Solo models.py existe |
| Payments | ⚠️ Modelo | Solo models.py existe |
| Chat | ⚠️ Modelo | Solo models.py existe |
| Frontend | ✅ ~60% | React + TypeScript, páginas principales |
| DevOps | ✅ ~70% | Docker, Nginx, configs |

**Progreso estimado: ~55-60%**

---

## 🌐 Manejo de Zonas Horarias

### Problema:
- Clientes y barberos pueden estar en diferentes zonas horarias
- Las fechas deben mostrarse correctamente según la zona del usuario

### Solución Implementada:

1. **Frontend detecta timezone** del navegador
2. **Envía fecha con offset** en formato ISO 8601: `"2026-04-27T10:00:00-05:00"`
3. **Backend convierte a UTC** usando `astimezone()` antes de guardar
4. **Frontend muestra** usando Intl API según timezone del usuario

### Código Backend (service.py):
```python
from datetime import datetime

def parse_datetime_with_timezone(dt_str: str, tz_str: str = "America/Bogota") -> datetime:
    dt = datetime.fromisoformat(dt_str.replace("Z", "+00:00"))
    if dt.tzinfo is None:
        import zoneinfo
        dt = dt.replace(tzinfo=zoneinfo.ZoneInfo(tz_str))
    return dt.astimezone(timezone.utc)
```

### Código Frontend:
```typescript
// Enviar fecha con timezone
const dateWithOffset = new Date(date).toISOString();
// "2026-04-27T10:00:00.000-05:00"

// Mostrar en timezone del usuario
new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'full',
  timeStyle: 'short'
}).format(new Date(appointment.scheduled_at))
```

### Para escalar a múltiples países:
- Backend: Usar `zoneinfo` (Python 3.9+)
- Frontend: Considerar `date-fns-tz` o `luxon` para DST
- Manejar horario de verano automáticamente