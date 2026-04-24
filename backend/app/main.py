from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

from app.config import settings
from app.exceptions import AppException
from app.shared.redis_client import close_redis, get_redis


# ── Security headers middleware ───────────────────────────────────────────────


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add HTTP security headers to every response."""

    async def dispatch(self, request: Request, call_next) -> Response:
        response: Response = await call_next(request)
        response.headers["Content-Security-Policy"] = (
            "default-src 'self' https://cdn.jsdelivr.net; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net; "
            "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; "
            "img-src 'self' data: blob: https://cdn.jsdelivr.net; "
            "connect-src 'self' wss: https://cdn.jsdelivr.net; "
            "frame-ancestors 'none';"
        )
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Strict-Transport-Security"] = (
            "max-age=31536000; includeSubDomains; preload"
        )
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "geolocation=(self), camera=(), microphone=()"
        )
        return response


# ── Lifespan ──────────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Warm up Redis connection
    await get_redis()
    yield
    await close_redis()


# ── App factory ───────────────────────────────────────────────────────────────


def create_app() -> FastAPI:
    app = FastAPI(
        title="Barber Marketplace API",
        version="1.0.0",
        docs_url="/api/docs" if settings.environment != "production" else None,
        redoc_url="/api/redoc" if settings.environment != "production" else None,
        openapi_url=(
            "/api/openapi.json" if settings.environment != "production" else None
        ),
        lifespan=lifespan,
        swagger_ui_parameters={"syntaxHighlight.theme": "obsidian"},
    )

    from fastapi.middleware.cors import CORSMiddleware

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Security headers
    app.add_middleware(SecurityHeadersMiddleware)

    # Public rate limiting (100 req/min per IP)
    from app.shared.rate_limiter import PublicRateLimitMiddleware

    app.add_middleware(PublicRateLimitMiddleware)

    # Global exception handler for AppException subclasses
    from fastapi.responses import JSONResponse

    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException):
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail},
        )

    # Routers
    from app.auth.router import router as auth_router

    app.include_router(auth_router, prefix="/api")

    from app.kyc.router import router as kyc_router

    app.include_router(kyc_router, prefix="/api")

    from app.barbers.router import router as barbers_router

    app.include_router(barbers_router, prefix="/api")

    from app.appointments.router import router as appointments_router

    app.include_router(appointments_router, prefix="/api")

    # Health check
    @app.get("/api/health", tags=["health"])
    async def health():
        return {"status": "ok"}

    return app


app = create_app()
