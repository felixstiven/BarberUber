import logging
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID

from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.models import User
from app.auth.repository import AuthRepository
from app.auth.schemas import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse, UserResponse
from app.config import settings
from app.exceptions import AuthException, ConflictException, NotFoundException, RateLimitException
from app.shared.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.utils.email import send_verification_email

logger = logging.getLogger(__name__)

_RATE_LIMIT_KEY = "login_attempts:{ip}"


class AuthService:
    def __init__(self, db: AsyncSession, redis: Redis) -> None:
        self.repo = AuthRepository(db)
        self.redis = redis

    async def register(self, data: RegisterRequest, ip: str) -> User:
        existing = await self.repo.get_by_email(data.email)
        if existing:
            raise ConflictException("Email already registered")

        hashed = hash_password(data.password)
        verification_token = secrets.token_urlsafe(32)
        expires_at = datetime.now(timezone.utc) + timedelta(hours=24)

        user = await self.repo.create_user(
            email=data.email,
            hashed_password=hashed,
            full_name=data.full_name,
            phone=data.phone,
            role=data.role,
            registration_ip=ip,
        )

        user = await self.repo.update_user(
            user,
            email_verification_token=verification_token,
            email_verification_expires_at=expires_at,
        )

        # Verify the token was actually saved
        user = await self.repo.get_by_id(user.id)
        print(f">>> DEBUG: email={user.email}, token={user.email_verification_token}")
        
        await self._send_verification_email(user)

        await self.repo.log_audit_event(
            action="user_registered",
            user_id=user.id,
            ip_address=ip,
            details={"email": user.email, "role": user.role},
        )

        return user

    async def login(self, data: LoginRequest, ip: str) -> TokenResponse:
        rate_key = _RATE_LIMIT_KEY.format(ip=ip)
        attempts_raw = await self.redis.get(rate_key)
        attempts = int(attempts_raw) if attempts_raw else 0

        if attempts >= settings.rate_limit_login_max_attempts:
            raise RateLimitException("Too many login attempts. Try again later.")

        user = await self.repo.get_by_email(data.email)
        if not user:
            raise AuthException("Invalid credentials")

        if not user.is_email_verified:
            raise AuthException("Email not verified")

        if user.is_blocked:
            raise AuthException("Account blocked")

        if not verify_password(data.password, user.hashed_password):
            await self.redis.incr(rate_key)
            await self.redis.expire(rate_key, settings.rate_limit_login_window_seconds)
            raise AuthException("Invalid credentials")

        # Success — reset rate limit counter
        await self.redis.delete(rate_key)

        user_id_str = str(user.id)
        access_token = create_access_token(user_id=user_id_str, role=user.role)
        refresh_token = create_refresh_token(user_id=user_id_str, role=user.role)

        refresh_expires = datetime.now(timezone.utc) + timedelta(
            days=settings.jwt_refresh_token_expire_days
        )
        await self.repo.create_refresh_token(
            user_id=user.id,
            token=refresh_token,
            expires_at=refresh_expires,
        )

        await self.repo.log_audit_event(
            action="login_success",
            user_id=user.id,
            ip_address=ip,
            details={"email": user.email},
        )

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            user=UserResponse.model_validate(user)
        )

    async def logout(self, refresh_token: str, user_id: UUID) -> None:
        await self.repo.revoke_refresh_token(refresh_token)
        await self.repo.log_audit_event(
            action="logout",
            user_id=user_id,
        )

    async def refresh_token(self, data: RefreshRequest) -> TokenResponse:
        token_record = await self.repo.get_active_refresh_token(data.refresh_token)
        if not token_record:
            raise AuthException("Invalid refresh token")

        try:
            payload = decode_token(data.refresh_token)
        except Exception:
            raise AuthException("Invalid refresh token")

        user_id_str: str = payload["user_id"]
        role: str = payload["role"]

        await self.repo.revoke_refresh_token(data.refresh_token)

        new_access_token = create_access_token(user_id=user_id_str, role=role)
        new_refresh_token = create_refresh_token(user_id=user_id_str, role=role)

        refresh_expires = datetime.now(timezone.utc) + timedelta(
            days=settings.jwt_refresh_token_expire_days
        )
        await self.repo.create_refresh_token(
            user_id=UUID(user_id_str),
            token=new_refresh_token,
            expires_at=refresh_expires,
        )

        user = await self.repo.get_user_by_id(UUID(user_id_str))
        if not user:
            raise AuthException("User not found")

        return TokenResponse(
            access_token=new_access_token,
            refresh_token=new_refresh_token,
            user=UserResponse.model_validate(user)
        )

    async def verify_email(self, token: str) -> User:
        from sqlalchemy import select
        from app.auth.models import User as UserModel

        # Query user by verification token via repository's db session
        result = await self.repo.db.execute(
            select(UserModel).where(UserModel.email_verification_token == token)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise NotFoundException("Verification token not found")

        now = datetime.now(timezone.utc)
        if user.email_verification_expires_at and user.email_verification_expires_at < now:
            raise AuthException("Token expired")

        user = await self.repo.update_user(
            user,
            is_email_verified=True,
            email_verification_token=None,
            email_verification_expires_at=None,
        )

        await self.repo.log_audit_event(
            action="email_verified",
            user_id=user.id,
            details={"email": user.email},
        )

        return user

    async def upgrade_to_barber(self, user_id: UUID) -> User:
        from sqlalchemy import select
        from app.auth.models import User as UserModel

        result = await self.repo.db.execute(
            select(UserModel).where(UserModel.id == user_id)
        )
        user = result.scalar_one_or_none()

        if not user:
            raise NotFoundException("User not found")

        if user.role == "barber":
            raise ConflictException("Already a barber")

        user = await self.repo.update_user(user, role="barber")

        await self.repo.log_audit_event(
            action="upgrade_to_barber",
            user_id=user.id,
            details={"email": user.email},
        )

        return user

    async def _send_verification_email(self, user: User) -> None:
        """
        Envía email de verificación usando BackgroundTasks en el router.
        
        ¿POR QUÉ SE HACE ASÍ?
        =====================
        
        Este método solo prepara los datos. El envío real se hace en el router
        con BackgroundTasks para no bloquear la respuesta HTTP.
        
        El flujo es:
        1. Usuario se registra → 2. Se crea usuario en BD (is_email_verified=False) 
        3. Se genera token → 4. Se retorna respuesta inmediatamente
        5. En background → 6. Se envía email de verificación
        
        Esto mejora la experiencia del usuario (respuesta más rápida).
        """
        logger.info(
            "Verification email for %s: token=%s",
            user.email,
            user.email_verification_token,
        )
