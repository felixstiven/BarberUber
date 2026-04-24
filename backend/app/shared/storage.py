import asyncio
from datetime import timedelta

import minio

from app.config import settings


class StorageClient:
    def __init__(self):
        self._client = minio.Minio(
            settings.minio_endpoint,
            access_key=settings.minio_root_user,
            secret_key=settings.minio_root_password,
            secure=settings.minio_use_ssl,
        )

    async def upload(self, bucket: str, key: str, data: bytes, content_type: str) -> str:
        """Upload bytes to MinIO bucket. Returns the object key."""
        import io

        def _upload():
            self._client.put_object(
                bucket,
                key,
                io.BytesIO(data),
                length=len(data),
                content_type=content_type,
            )

        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, _upload)
        return key

    async def generate_signed_url(self, bucket: str, key: str, expires_hours: int = 1) -> str:
        """Generate a presigned GET URL with the given TTL."""
        def _presign():
            return self._client.presigned_get_object(
                bucket,
                key,
                expires=timedelta(hours=expires_hours),
            )

        loop = asyncio.get_event_loop()
        url = await loop.run_in_executor(None, _presign)
        return url

    async def delete(self, bucket: str, key: str) -> None:
        """Delete object from bucket."""
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(None, self._client.remove_object, bucket, key)
