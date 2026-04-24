from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import settings
from app.exceptions import RateLimitException
from app.shared.redis_client import get_redis

# Paths exempt from public rate limiting
_SKIP_PATHS = {"/api/docs", "/api/health", "/api/openapi.json", "/api/redoc"}


class RateLimiter:
    """Sliding-window rate limiter backed by Redis INCR + EXPIRE."""

    async def check(self, key: str, max_requests: int, window_seconds: int) -> None:
        """Increment the counter for *key* and raise RateLimitException if the
        limit is exceeded within the given window."""
        redis = await get_redis()
        count = await redis.incr(key)
        if count == 1:
            # First request in this window — set the expiry
            await redis.expire(key, window_seconds)
        if count > max_requests:
            raise RateLimitException(
                detail=f"Rate limit exceeded. Max {max_requests} requests per {window_seconds}s."
            )


class PublicRateLimitMiddleware(BaseHTTPMiddleware):
    """Apply 100 req/min per IP to all public endpoints.

    Skips /api/docs, /api/health, /api/openapi.json (and /api/redoc).
    """

    def __init__(self, app, limiter: RateLimiter | None = None) -> None:
        super().__init__(app)
        self._limiter = limiter or RateLimiter()

    async def dispatch(self, request: Request, call_next) -> Response:
        if request.url.path not in _SKIP_PATHS:
            client_ip = (request.client.host if request.client else "unknown")
            key = f"rate_limit:public:{client_ip}"
            await self._limiter.check(
                key=key,
                max_requests=settings.rate_limit_public_max_requests,
                window_seconds=settings.rate_limit_public_window_seconds,
            )
        return await call_next(request)
