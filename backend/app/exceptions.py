from typing import Any


class AppException(Exception):
    """Base application exception."""

    status_code: int = 500
    detail: str = "Internal server error"

    def __init__(self, detail: str | None = None, **kwargs: Any) -> None:
        self.detail = detail or self.__class__.detail
        self.extra = kwargs
        super().__init__(self.detail)


class AuthException(AppException):
    status_code = 401
    detail = "Authentication failed"


class ForbiddenException(AppException):
    status_code = 403
    detail = "Access forbidden"


class NotFoundException(AppException):
    status_code = 404
    detail = "Resource not found"


class ConflictException(AppException):
    status_code = 409
    detail = "Resource conflict"


class ValidationException(AppException):
    status_code = 422
    detail = "Validation error"


class RateLimitException(AppException):
    status_code = 429
    detail = "Too many requests"
