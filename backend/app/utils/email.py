"""
Módulo de utilidades para envío de emails.

¿POR QUÉ SE HACE ASÍ?
=====================

1. **Variables de entorno para credenciales**:
   - Nunca hardcodeamos credenciales en el código.
   - Si alguien accede al código, no verá contraseñas reales.
   - Facilita cambiar de entorno (dev/prod) sin modificar código.
   - Permite usar diferentes servicios de email según la configuración.

2. **Tokens en lugar de IDs**:
   - Usamos tokens aleatorios (secrets.token_urlsafe) en lugar de IDs de usuario.
   - El token es difícil de adivinar (64 caracteres aleatorios).
   - Un atacante no podría verificar emails de otros usuarios iterando IDs.

3. **Por qué BackgroundTasks**:
   - Enviar un email toma tiempo (conexión SMTP, transferencia).
   - El usuario no debería esperar que el email termine para ver la respuesta.
   - BackgroundTasks ejecuta el envío después de enviar la respuesta HTTP.
   - Mejora la experiencia del usuario (respuesta más rápida).

4. **Logging en lugar de fallar**:
   - Si el email falla, no bloqueamos el registro del usuario.
   - Registramos el error para que el admin pueda investigar.
   - En producción, el equipo puede reenviar emails manualmente si es necesario.

5. **Diseño async**:
   - FastAPI es async por defecto.
   - usaremos aiosmtplib para no bloquear el event loop.
"""

import logging
import secrets
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from typing import Optional

import aiosmtplib
from pydantic import BaseModel

from app.config import settings

logger = logging.getLogger(__name__)


class EmailMessage(BaseModel):
    """Representa un correo electrónico a enviar."""

    to_email: str
    subject: str
    html_body: str
    text_body: Optional[str] = None


async def send_email(message: EmailMessage) -> bool:
    """
    Envía un correo electrónico usando SMTP.

    Returns:
        True si el envío fue exitoso, False si falló.
    """
    # En development, si no hay credenciales válidas, solo logueamos
    if (
        not settings.smtp_user
        or not settings.smtp_password
        or settings.smtp_user.strip() == ""
        or settings.smtp_password.strip() == ""
        or settings.smtp_user == "change_me"
        or settings.smtp_password == "change_me"
        or settings.smtp_user == "tu_correo@gmail.com"
        or settings.smtp_password == "tu_app_password"
        or settings.smtp_user == ""
        or settings.smtp_password == ""
    ):
        logger.info(
            f"[EMAIL SIMULADO] Para: {message.to_email}\n"
            f"Asunto: {message.subject}\n"
            f"Cuerpo: {message.html_body[:200]}..."
        )
        # Para pruebas, también retornamos True para que el flujo continúe
        return True

    # Construir el email
    msg = MIMEMultipart("alternative")
    msg["Subject"] = message.subject
    msg["From"] = (
        f"{settings.email_from_name} <{settings.smtp_from_email or settings.smtp_user}>"
    )
    msg["To"] = message.to_email

    # Agregar versiones texto y HTML
    text_body = message.text_body or message.html_body.replace("<br>", "\n").replace(
        "<b>", ""
    ).replace("</b>", "")
    msg.attach(MIMEText(text_body, "plain"))
    msg.attach(MIMEText(message.html_body, "html"))

    try:
        # Enviar usando aiosmtplib (versión async de smtplib)
        await aiosmtplib.send(
            msg,
            hostname=settings.smtp_host,
            port=settings.smtp_port,
            username=settings.smtp_user,
            password=settings.smtp_password,
            start_tls=True,  # TLS en puerto 587
        )
        logger.info(f"Email enviado exitosamente a {message.to_email}")
        return True

    except Exception as e:
        logger.error(f"Error enviando email a {message.to_email}: {str(e)}")
        return False


def generate_verification_token() -> str:
    """
    Genera un token de verificación seguro y único.

    ¿POR QUÉ USAMOS secrets.token_urlsafe(32)?
    - Genera 32 bytes = 256 bits de aleatoriedad.
    - codificado en base64url = ~43 caracteres.
    - Prácticamente imposible de adivinar o fuerza bruta.
    """
    return secrets.token_urlsafe(32)


async def send_verification_email(
    to_email: str,
    full_name: str,
    verification_token: str,
    base_url: str = "http://localhost:3000",
) -> bool:
    """
    Envía un email de verificación de cuenta.

    El enlace de verificación tiene formato:
    {base_url}/verify-email/{token}
    """
    verification_url = f"{base_url}/verify-email/{verification_token}"

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #ed6b18; color: white; padding: 20px; text-align: center; }}
            .content {{ background: #f9f9f9; padding: 20px; margin: 20px 0; }}
            .button {{ background: #ed6b18; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block; }}
            .footer {{ text-align: center; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>BarberUber</h1>
            </div>
            <div class="content">
                <h2>Hola {full_name},</h2>
                <p>Gracias por registrarte en BarberUber. Para activar tu cuenta, 
                verifica tu correo electrónico haciendo clic en el botón de abajo:</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{verification_url}" class="button">Verificar mi cuenta</a>
                </p>
                <p>Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
                <p style="word-break: break-all; color: #666;">{verification_url}</p>
                <p><strong>Nota:</strong> Este enlace expire en 24 horas.</p>
            </div>
            <div class="footer">
                <p>© 2024 BarberUber. Todos los derechos reservados.</p>
            </div>
        </div>
    </body>
    </html>
    """

    message = EmailMessage(
        to_email=to_email,
        subject="Verifica tu cuenta en BarberUber",
        html_body=html_body,
    )

    result = await send_email(message)

    # Siempre logueamos el token para desarrollo/testing
    logger.info(
        f"[VERIFICATION TOKEN] Email: {to_email} | "
        f"Token: {verification_token} | "
        f"URL: {verification_url} | "
        f"Email sent: {result}"
    )

    return result


async def send_password_reset_email(
    to_email: str,
    full_name: str,
    reset_token: str,
    base_url: str = "http://localhost:3000",
) -> bool:
    """
    Envía un email para restablecer contraseña.
    """
    reset_url = f"{base_url}/reset-password/{reset_token}"

    html_body = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <style>
            body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
            .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
            .header {{ background: #ed6b18; color: white; padding: 20px; text-align: center; }}
            .content {{ background: #f9f9f9; padding: 20px; margin: 20px 0; }}
            .button {{ background: #ed6b18; color: white; padding: 12px 24px; 
                      text-decoration: none; border-radius: 5px; display: inline-block; }}
            .footer {{ text-align: center; color: #666; font-size: 12px; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>BarberUber</h1>
            </div>
            <div class="content">
                <h2>Hola {full_name},</h2>
                <p>Has solicitado restablecer tu contraseña. Haz clic en el botón de abajo 
                para crear una nueva contraseña:</p>
                <p style="text-align: center; margin: 30px 0;">
                    <a href="{reset_url}" class="button">Restablecer contraseña</a>
                </p>
                <p>Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
                <p style="word-break: break-all; color: #666;">{reset_url}</p>
                <p><strong>Nota:</strong> Este enlace expire en 1 hora. 
                Si no solicitaste este cambio, ignora este email.</p>
            </div>
            <div class="footer">
                <p>© 2024 BarberUber. Todos los derechos reservados.</p>
            </div>
        </div>
    </body>
    </html>
    """

    message = EmailMessage(
        to_email=to_email,
        subject="Restablece tu contraseña - BarberUber",
        html_body=html_body,
    )

    result = await send_email(message)

    # Siempre logueamos el token para desarrollo/testing
    logger.info(
        f"[RESET TOKEN] Email: {to_email} | "
        f"Token: {reset_token} | "
        f"URL: {reset_url} | "
        f"Email sent: {result}"
    )

    return result
