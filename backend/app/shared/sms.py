import asyncio
import logging

from twilio.rest import Client as TwilioClient

from app.config import settings

logger = logging.getLogger(__name__)

_PLACEHOLDER_VALUES = {"", "change_me"}


class SMSClient:
    def __init__(self):
        self._client = TwilioClient(settings.twilio_account_sid, settings.twilio_auth_token)

    async def send(self, phone: str, message: str) -> None:
        """Send SMS via Twilio. Logs on success/failure; never raises."""
        if settings.twilio_account_sid in _PLACEHOLDER_VALUES or settings.twilio_auth_token in _PLACEHOLDER_VALUES:
            logger.info("SMS (dev mode) to %s: %s", phone, message)
            return

        def _send():
            return self._client.messages.create(
                body=message,
                from_=settings.twilio_phone_number,
                to=phone,
            )

        loop = asyncio.get_event_loop()
        try:
            msg = await loop.run_in_executor(None, _send)
            logger.info("SMS sent to %s (sid=%s)", phone, msg.sid)
        except Exception as exc:
            logger.error("Failed to send SMS to %s: %s", phone, exc)
