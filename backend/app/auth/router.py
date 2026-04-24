from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession
from redis.asyncio import Redis

from app.auth.schemas import (
    LoginRequest,
    RefreshRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from app.auth.service import AuthService
from app.dependencies import get_current_user, get_current_user_relaxed, get_db
from app.shared.redis_client import get_redis
from app.utils.email import send_verification_email

router = APIRouter(prefix="/auth", tags=["auth"])


def _get_service(
    db: AsyncSession = Depends(get_db),
    redis: Redis = Depends(get_redis),
) -> AuthService:
    return AuthService(db=db, redis=redis)


def _send_verification_background(
    email: str,
    full_name: str,
    token: str,
    base_url: str = "http://localhost:3000"
):
    """
    Función wrapper para enviar email en background.
    
    ¿POR QUÉ SE HACE ASÍ?
    =====================
    
    FastAPI BackgroundTasks requiere funciones que puedan ser llamadas
    sin acceso directo al event loop. Esta función wrapper permite:
    
    1. Separar la lógica de preparación (service) de la ejecución (background)
    2. Evitar pasar objetos SQLAlchemy/Redis al background task
    3. Manejar errores de email sin afectar la respuesta HTTP
    
    Usa asyncio.run() para crear un nuevo event loop si no existe.
    """
    import asyncio
    import logging
    
    async def _send():
        print(f">>> EMAIL: Starting send to {email} with token {token}")
        try:
            await send_verification_email(
                to_email=email,
                full_name=full_name,
                verification_token=token,
                base_url=base_url,
            )
            print(f">>> EMAIL: Sent to {email}")
            logging.getLogger(__name__).info(f"Verification email sent to {email}")
        except Exception as e:
            print(f">>> EMAIL: ERROR sending to {email}: {e}")
            logging.getLogger(__name__).error(f"Error sending verification email to {email}: {e}")
    
    # Create a new event loop if needed (BackgroundTasks doesn't guarantee one exists)
    try:
        asyncio.run(_send())
    except RuntimeError:
        # If event loop is already running, use ensure_future
        loop = asyncio.get_event_loop()
        asyncio.ensure_future(_send())


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(
    data: RegisterRequest,
    request: Request,
    background_tasks: BackgroundTasks,
    service: AuthService = Depends(_get_service),
):
    """
    Registro de usuario con verificación de email.
    """
    ip = request.client.host if request.client else "unknown"
    user = await service.register(data, ip)
    
    # Send email SYNCHRONOUSLY to ensure it works
    print(f">>> [REGISTER] Sending verification email to {user.email}")
    try:
        result = await send_verification_email(
            to_email=user.email,
            full_name=user.full_name,
            verification_token=user.email_verification_token,
        )
        print(f">>> [REGISTER] Email result: {result}")
    except Exception as e:
        print(f">>> [REGISTER] Email error: {e}")
    
    return user


@router.post("/login", response_model=TokenResponse)
async def login(
    data: LoginRequest,
    request: Request,
    service: AuthService = Depends(_get_service),
):
    ip = request.client.host if request.client else "unknown"
    return await service.login(data, ip)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
async def logout(
    data: RefreshRequest,
    current_user: dict = Depends(get_current_user_relaxed),
    service: AuthService = Depends(_get_service),
):
    user_id = UUID(current_user["user_id"])
    await service.logout(data.refresh_token, user_id)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(
    data: RefreshRequest,
    service: AuthService = Depends(_get_service),
):
    return await service.refresh_token(data)


@router.get("/verify-email/{token}")
async def verify_email(
    token: str,
    service: AuthService = Depends(_get_service),
):
    await service.verify_email(token)
    return {"message": "Email verified successfully"}


@router.post("/upgrade-to-barber", response_model=UserResponse)
async def upgrade_to_barber(
    current_user: dict = Depends(get_current_user),
    service: AuthService = Depends(_get_service),
):
    if current_user.get("role") == "barber":
        from fastapi import HTTPException
        raise HTTPException(status_code=400, detail="Ya eres barbero")
    
    user_id = UUID(current_user["sub"])
    return await service.upgrade_to_barber(user_id)
