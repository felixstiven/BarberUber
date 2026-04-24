# Plan de Implementación: Barber Marketplace

## Visión general

Implementación incremental en 4 fases. Cada fase entrega valor funcional completo antes de avanzar a la siguiente. El backend sigue Clean Architecture (FastAPI + SQLAlchemy), el frontend usa React + TypeScript + TailwindCSS, y los tests de propiedades usan Hypothesis (Python).

**Propiedades de correctitud** derivadas del diseño y los requisitos — numeradas P1–P55 y referenciadas en los sub-tasks de property tests.

---

## Propiedades de Correctitud

### Auth (P1–P9)
- **P1** — El hash de contraseña nunca es igual al texto plano para ningún input
- **P2** — Un JWT generado siempre puede ser verificado con la misma clave secreta
- **P3** — Un JWT expirado nunca pasa la verificación, independientemente del contenido
- **P4** — El Refresh_Token revocado nunca genera un nuevo JWT
- **P5** — Después de N intentos fallidos (N ≥ 5) desde la misma IP en 10 min, el login es bloqueado
- **P6** — El JWT siempre contiene `user_id`, `role` y `exp` en el payload
- **P7** — El email de verificación siempre expira exactamente a las 24h de su creación
- **P8** — Dos registros con el mismo email siempre producen error de conflicto
- **P9** — El logout siempre invalida el Refresh_Token activo del usuario

### KYC (P10–P14)
- **P10** — El OTP siempre expira a los 5 minutos de su generación
- **P11** — Después de 3 intentos OTP incorrectos, el OTP queda invalidado
- **P12** — Un archivo mayor a 5MB siempre es rechazado en upload de KYC_Document
- **P13** — Un Barber con kyc_status ≠ 'approved' nunca aparece en resultados de búsqueda
- **P14** — La aprobación de KYC siempre activa el perfil público del Barber

### Perfiles y Schedule (P15–P18)
- **P15** — La calificación promedio siempre es el promedio aritmético de todas las reseñas no ocultas, redondeado a 1 decimal
- **P16** — Un Barber sin reseñas siempre retorna avg_rating = None (no un número)
- **P17** — Un bloque de tiempo marcado como no disponible nunca acepta nuevas reservas
- **P18** — Los cambios de perfil siempre se reflejan en Search en ≤ 60 segundos

### Búsqueda (P19–P22)
- **P19** — Los resultados con ubicación siempre están ordenados por distancia ascendente
- **P20** — Los filtros aplicados simultáneamente siempre retornan solo barberos que cumplen TODOS los criterios
- **P21** — La paginación siempre retorna exactamente ≤ 20 resultados por página
- **P22** — Un Barber con Penalty de visibilidad siempre aparece al final de los resultados

### Reservas (P23–P30)
- **P23** — Nunca se pueden crear dos Appointments confirmados para el mismo Barber en el mismo slot
- **P24** — Un Appointment en estado terminal (rejected, cancelled_*, completed) nunca puede cambiar de estado
- **P25** — El timeout de 2h sin respuesta siempre cancela el Appointment automáticamente
- **P26** — La cancelación con > 2h de anticipación nunca genera registro de fraude
- **P27** — La cancelación con < 2h de anticipación siempre genera registro de fraude
- **P28** — El estado del Appointment siempre sigue la máquina de estados definida (no hay transiciones inválidas)
- **P29** — Un Appointment completado siempre habilita exactamente una reseña por Client
- **P30** — El bloqueo de slot siempre ocurre al confirmar el Appointment, nunca antes

### Pagos (P31–P36)
- **P31** — El monto de un pago siempre es positivo y mayor que cero
- **P32** — Un comprobante de transferencia siempre requiere validación admin antes de cambiar a 'confirmed'
- **P33** — Los puntos de fidelización siempre se acreditan solo cuando el pago está 'confirmed'
- **P34** — La comisión (Fase 3) siempre se calcula como porcentaje del monto total antes de transferir al Barber
- **P35** — Un pago en estado 'confirmed' nunca puede volver a estado anterior
- **P36** — Cada Appointment tiene exactamente un registro de pago asociado

### Reseñas (P37–P40)
- **P37** — Una reseña solo puede crearse dentro de los 7 días posteriores al Appointment completado
- **P38** — La calificación de una reseña siempre está en el rango [1, 5]
- **P39** — Exactamente una reseña por Appointment por Client (idempotencia)
- **P40** — Las reseñas ocultas nunca afectan el avg_rating del Barber

### Fidelización (P41–P44)
- **P41** — Los puntos acreditados siempre son floor(monto * 0.05) — entero más cercano hacia abajo
- **P42** — El canje de puntos nunca deja el saldo en negativo
- **P43** — El saldo de puntos siempre es la suma de acreditaciones menos la suma de canjes
- **P44** — Un canje con puntos insuficientes siempre es rechazado

### Anti-fraude (P45–P48)
- **P45** — 3 cancelaciones tardías en 30 días siempre generan Penalty de advertencia
- **P46** — 5 cancelaciones tardías en 30 días siempre generan suspensión de 7 días
- **P47** — 3 rechazos sin motivo en 7 días siempre reducen visibilidad del Barber por 14 días
- **P48** — Una cuenta bloqueada permanentemente nunca puede autenticarse

### Chat (P49–P51)
- **P49** — Un mensaje con datos de contacto externos siempre es bloqueado
- **P50** — El historial de chat siempre se conserva mínimo 90 días desde la fecha del Appointment
- **P51** — El canal de chat solo existe para Appointments con estado ≠ terminal

### Tracking GPS (P52–P55)
- **P52** — El tracking solo se habilita cuando el Appointment está confirmado y la fecha está dentro de las próximas 2h
- **P53** — Las coordenadas GPS nunca se transmiten sin permiso explícito del participante
- **P54** — Al completar o cancelar el Appointment, los datos de posición en tiempo real siempre se eliminan
- **P55** — La última posición conocida siempre se conserva y muestra cuando hay pérdida de señal

---

## Tareas

---

## Fase 1 — MVP: Infraestructura, Auth, KYC, Perfiles, Búsqueda, Reservas

- [x] 1. Configurar infraestructura base del proyecto
  - Crear `docker-compose.yml` con servicios: postgres, redis, minio, backend, frontend, nginx
  - Crear `docker-compose.prod.yml` con configuración de producción
  - Crear `nginx/nginx.conf` con reverse proxy para `/api/*` y `/ws/*`, TLS habilitado
  - Crear `.env.example` con todas las variables de entorno requeridas
  - Crear `backend/Dockerfile` y `frontend/Dockerfile`
  - _Requisitos: 12.6_

- [x] 2. Configurar proyecto backend (FastAPI + SQLAlchemy)
  - Crear `backend/app/main.py` con factory de FastAPI, middleware CORS, middleware de seguridad HTTP (CSP, X-Frame-Options, X-Content-Type-Options, HSTS)
  - Crear `backend/app/config.py` con Settings usando pydantic-settings
  - Crear `backend/app/database.py` con engine SQLAlchemy async y session factory
  - Crear `backend/app/dependencies.py` con `get_db`, `get_current_user`, `require_role`
  - Crear `backend/app/exceptions.py` con jerarquía: AppException → AuthException, ForbiddenException, NotFoundException, ConflictException, ValidationException, RateLimitException
  - Crear `backend/app/shared/security.py` con helpers JWT (crear, verificar, expirar) y bcrypt (hash, verify)
  - Crear `backend/app/shared/redis_client.py` con conexión Redis async
  - Configurar Alembic en `backend/alembic/`
  - _Requisitos: 1.2, 1.5, 12.1, 12.2, 12.3, 12.4_

- [x] 3. Implementar módulo Auth
  - [x] 3.1 Crear modelos SQLAlchemy: `users`, `refresh_tokens`, `audit_logs` en `backend/app/auth/models.py`
  - [x] 3.2 Crear schemas Pydantic: RegisterRequest, LoginRequest, TokenResponse, RefreshRequest en `backend/app/auth/schemas.py`
  - [x] 3.3 Implementar `AuthRepository` con métodos: create_user, get_by_email, create_refresh_token, revoke_refresh_token, get_active_refresh_token, log_audit_event
  - [x] 3.4 Implementar `AuthService` con lógica: register (hash bcrypt cost=12, enviar email verificación), login (verificar email, rate limiting IP, generar JWT 15min + Refresh 7d), logout (revocar refresh), refresh_token, verify_email
  - [x] 3.5 Crear `AuthRouter` con endpoints: POST /auth/register, POST /auth/login, POST /auth/logout, POST /auth/refresh, GET /auth/verify-email/{token}
  - [x] 3.6 Implementar rate limiting en Redis: máx 5 intentos login por IP en 10 min → bloqueo 15 min; máx 100 req/min por IP en endpoints públicos
  - [ ]* 3.7 Escribir property tests para Auth
    - **P1: Hash de contraseña nunca igual al texto plano**
    - **P2: JWT generado siempre verificable con la misma clave**
    - **P3: JWT expirado nunca pasa verificación**
    - **P4: Refresh_Token revocado nunca genera nuevo JWT**
    - **P5: Bloqueo tras N ≥ 5 intentos fallidos desde misma IP**
    - **P6: JWT siempre contiene user_id, role y exp**
    - **P7: Email de verificación expira exactamente a las 24h**
    - **P8: Dos registros con mismo email producen error de conflicto**
    - **P9: Logout siempre invalida el Refresh_Token activo**
    - **Valida: Requisitos 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9**
  - [ ]* 3.8 Escribir unit tests para AuthService
    - Casos: registro exitoso, email duplicado, login con email no verificado, login correcto, refresh expirado
    - _Requisitos: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9_

- [x] 4. Checkpoint — Auth funcional
  - Verificar que todos los tests de Auth pasan. Consultar al usuario si hay dudas.

- [x] 5. Implementar módulo KYC
  - [x] 5.1 Crear modelos SQLAlchemy: `kyc_documents` en `backend/app/kyc/models.py`
  - [x] 5.2 Crear schemas Pydantic: SendOTPRequest, VerifyOTPRequest, UploadDocumentResponse
  - [x] 5.3 Implementar `KYCRepository` con métodos: create_otp, get_active_otp, invalidate_otp, increment_otp_attempts, create_document, update_document_status
  - [x] 5.4 Implementar `KYCService` con lógica: send_otp (generar 6 dígitos, TTL 5min en Redis, enviar SMS via Twilio), verify_otp (validar, máx 3 intentos, invalidar tras 3 fallos), upload_document (validar formato JPG/PNG/PDF y tamaño ≤ 5MB, subir a MinIO en bucket privado, cambiar kyc_status a 'pending')
  - [x] 5.5 Crear `KYCRouter` con endpoints: POST /kyc/send-otp, POST /kyc/verify-otp, POST /kyc/upload-document
  - [x] 5.6 Crear `backend/app/shared/storage.py` con cliente MinIO/S3: upload_private, generate_signed_url (TTL 1h)
  - [x] 5.7 Crear `backend/app/shared/sms.py` con cliente Twilio para envío de OTP
  - [ ]* 5.8 Escribir property tests para KYC
    - **P10: OTP siempre expira a los 5 minutos de su generación**
    - **P11: Después de 3 intentos OTP incorrectos, el OTP queda invalidado**
    - **P12: Archivo mayor a 5MB siempre es rechazado**
    - **P13: Barber con kyc_status ≠ 'approved' nunca aparece en búsqueda**
    - **P14: Aprobación de KYC siempre activa el perfil público**
    - **Valida: Requisitos 2.2, 2.3, 2.4, 2.5, 2.6, 2.7**
  - [ ]* 5.9 Escribir unit tests para KYCService
    - Casos: OTP correcto, OTP expirado, 3 intentos fallidos, archivo inválido, upload exitoso
    - _Requisitos: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

- [~] 6. Implementar módulo Barbers (perfiles y schedule)
  - [ ] 6.1 Crear modelos SQLAlchemy: `barber_profiles`, `barber_services`, `barber_photos`, `schedules`, `blocked_slots` en `backend/app/barbers/models.py`
  - [~] 6.2 Crear schemas Pydantic: BarberProfileCreate, BarberProfileUpdate, BarberProfilePublic, ServiceCreate, ScheduleUpdate, BlockSlotRequest
  - [~] 6.3 Implementar `BarberRepository` con métodos: create_profile, update_profile, get_by_id, add_service, update_schedule, block_slot, get_schedule, get_photos
  - [~] 6.4 Implementar `BarberService` con lógica: create_profile (solo si KYC aprobado, máx 10 fotos), update_profile (invalidar cache en Redis para Search), update_schedule (franjas mínimo 30 min), block_slot (impedir reservas en ese bloque), calculate_avg_rating
  - [~] 6.5 Crear `BarberRouter` con endpoints: GET /barbers/{id}, PUT /barbers/{id}, GET /barbers/{id}/schedule, PUT /barbers/{id}/schedule
  - [ ]* 6.6 Escribir property tests para perfiles y schedule
    - **P15: avg_rating siempre es promedio aritmético de reseñas no ocultas, redondeado a 1 decimal**
    - **P16: Barber sin reseñas retorna avg_rating = None**
    - **P17: Bloque de tiempo no disponible nunca acepta nuevas reservas**
    - **Valida: Requisitos 3.3, 3.4, 3.5, 3.6**
  - [ ]* 6.7 Escribir unit tests para BarberService
    - Casos: crear perfil sin KYC, actualizar perfil, bloquear slot, calcular rating con 0 reseñas
    - _Requisitos: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

- [~] 7. Implementar módulo Search
  - [~] 7.1 Crear índice geoespacial GIST en `barber_profiles` via migración Alembic: `ll_to_earth(lat, lng)`
  - [~] 7.2 Crear índice compuesto `(is_active, avg_rating DESC)` en `barber_profiles`
  - [~] 7.3 Implementar `SearchRepository` con query parametrizada: filtros por ciudad/dirección, rango de precio, calificación mínima, disponibilidad en fecha, servicios ofrecidos; ordenar por distancia; paginación 20/página; Barbers con Penalty al final
  - [~] 7.4 Implementar `SearchService` con lógica: aplicar todos los filtros simultáneamente, invalidar cache al actualizar perfil (TTL 60s en Redis)
  - [~] 7.5 Crear `SearchRouter` con endpoint: GET /search/barbers (query params: city, lat, lng, min_price, max_price, min_rating, date, service, page)
  - [ ]* 7.6 Escribir property tests para Search
    - **P19: Resultados con ubicación siempre ordenados por distancia ascendente**
    - **P20: Filtros simultáneos retornan solo barberos que cumplen TODOS los criterios**
    - **P21: Paginación siempre retorna ≤ 20 resultados por página**
    - **P22: Barber con Penalty de visibilidad siempre aparece al final**
    - **Valida: Requisitos 4.2, 4.3, 4.4, 4.5, 4.7**
  - [ ]* 7.7 Escribir unit tests para SearchService
    - Casos: búsqueda sin filtros, con todos los filtros, paginación, barbero penalizado
    - _Requisitos: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [~] 8. Implementar módulo Bookings (reservas básicas)
  - [~] 8.1 Crear modelo SQLAlchemy: `appointments` con todos los campos y estados definidos en el diseño
  - [~] 8.2 Crear índices: `idx_appointments_client`, `idx_appointments_barber`, unique index `idx_appointments_barber_slot` (excluye estados terminales)
  - [~] 8.3 Crear schemas Pydantic: AppointmentCreate, AppointmentResponse, AppointmentStatusUpdate, CancelRequest
  - [~] 8.4 Implementar `BookingRepository` con métodos: create, get_by_id, update_status, check_slot_available, get_pending_without_response, get_by_client, get_by_barber
  - [~] 8.5 Implementar `BookingService` con lógica: create_appointment (verificar slot disponible, crear en estado 'pending'), accept (→ 'confirmed', bloquear slot), reject (→ 'rejected', notificar), cancel (verificar anticipación, registrar fraude si < 2h), auto_cancel_timeout (job cada 5 min para cancelar pending > 2h), complete (→ 'completed', habilitar reseña)
  - [~] 8.6 Crear `BookingRouter` con endpoints: POST /bookings, GET /bookings/{id}, PATCH /bookings/{id}/accept, PATCH /bookings/{id}/reject, PATCH /bookings/{id}/cancel
  - [~] 8.7 Crear background job en `backend/app/shared/` con APScheduler para auto-cancelación de Appointments pendientes > 2h
  - [ ]* 8.8 Escribir property tests para Bookings
    - **P23: Nunca dos Appointments confirmados para el mismo Barber en el mismo slot**
    - **P24: Appointment en estado terminal nunca cambia de estado**
    - **P25: Timeout 2h sin respuesta siempre cancela el Appointment**
    - **P26: Cancelación con > 2h de anticipación nunca genera registro de fraude**
    - **P27: Cancelación con < 2h de anticipación siempre genera registro de fraude**
    - **P28: Estado del Appointment siempre sigue la máquina de estados definida**
    - **P29: Appointment completado habilita exactamente una reseña por Client**
    - **P30: Bloqueo de slot ocurre al confirmar, nunca antes**
    - **Valida: Requisitos 5.1, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9**
  - [ ]* 8.9 Escribir unit tests para BookingService
    - Casos: slot disponible, slot ocupado, timeout, cancelación temprana, cancelación tardía
    - _Requisitos: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9_

- [~] 9. Implementar módulo Payments (Fase 1: efectivo y transferencia)
  - [~] 9.1 Crear modelo SQLAlchemy: `payments` en `backend/app/payments/models.py`
  - [~] 9.2 Crear schemas Pydantic: PaymentCreate, PaymentResponse, ReceiptUploadResponse, ValidatePaymentRequest
  - [~] 9.3 Implementar `PaymentRepository` con métodos: create, get_by_id, update_status, set_receipt_key, get_by_appointment
  - [~] 9.4 Implementar `PaymentService` con lógica: create_payment (al completar Appointment), upload_receipt (validar formato JPG/PNG/PDF ≤ 5MB, subir a MinIO privado, → 'receipt_uploaded'), validate_payment (admin aprueba/rechaza, → 'confirmed' o notifica motivo rechazo), registrar fecha/hora/monto/método/estado para auditoría
  - [~] 9.5 Crear `PaymentRouter` con endpoints: POST /payments, POST /payments/{id}/upload-receipt, PATCH /payments/{id}/validate
  - [ ]* 9.6 Escribir property tests para Payments
    - **P31: Monto de pago siempre positivo y mayor que cero**
    - **P32: Comprobante de transferencia siempre requiere validación admin antes de 'confirmed'**
    - **P35: Pago en estado 'confirmed' nunca puede volver a estado anterior**
    - **P36: Cada Appointment tiene exactamente un registro de pago**
    - **Valida: Requisitos 6.1, 6.2, 6.3, 6.4, 6.5, 6.6**
  - [ ]* 9.7 Escribir unit tests para PaymentService
    - Casos: pago efectivo, upload comprobante válido, upload inválido, validación admin, rechazo
    - _Requisitos: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

- [~] 10. Configurar proyecto frontend (React + TypeScript + TailwindCSS)
  - Crear `frontend/` con Vite + React 18 + TypeScript
  - Configurar TailwindCSS en `tailwind.config.ts`
  - Crear `frontend/src/lib/api.ts` con instancia Axios: base URL, interceptor 401 → refresh → retry → redirect login
  - Crear `frontend/src/lib/ws.ts` con `WSManager`: reconexión exponencial (1s → 30s máx)
  - Crear `frontend/src/store/authStore.ts` con Zustand: estado de sesión (user, role, isAuthenticated)
  - Crear schemas Zod en `frontend/src/lib/schemas/` para: auth, booking, payment, review
  - _Requisitos: 1.8, 12.3_

- [~] 11. Implementar páginas de Auth (frontend)
  - Crear `src/pages/auth/Register.tsx`: formulario con validación Zod (email, contraseña, nombre, teléfono, rol)
  - Crear `src/pages/auth/Login.tsx`: formulario login, manejo de error "email no verificado"
  - Crear `src/pages/auth/VerifyEmail.tsx`: página de confirmación de email
  - Crear `src/hooks/useAuth.ts`: login, logout, refresh automático, estado de sesión
  - Crear componentes UI base en `src/components/ui/`: Button, Input, Modal, Badge
  - _Requisitos: 1.1, 1.3, 1.4, 1.8_

- [~] 12. Implementar páginas de búsqueda y perfil de barbero (frontend)
  - Crear `src/pages/search/SearchPage.tsx`: barra de búsqueda, filtros (precio, calificación, fecha, servicio), lista paginada de resultados
  - Crear `src/pages/search/BarberProfile.tsx`: fotos, descripción, servicios con precios, calificación promedio, número de reseñas, disponibilidad próxima
  - Crear `src/components/ui/StarRating.tsx`: componente de estrellas (solo lectura y seleccionable)
  - _Requisitos: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [~] 13. Implementar flujo de reserva (frontend)
  - Crear `src/pages/bookings/BookingForm.tsx`: selección de servicio, fecha y hora disponible, confirmación
  - Crear `src/pages/bookings/BookingDetail.tsx`: detalle de cita, estado, acciones (cancelar, aceptar/rechazar para barbero)
  - Crear `src/pages/bookings/BookingList.tsx`: lista de citas del usuario con filtros por estado
  - Crear `src/hooks/useBooking.ts` con React Query: crear, obtener, cancelar appointment
  - _Requisitos: 5.1, 5.2, 5.3, 5.4, 5.6_

- [~] 14. Checkpoint Fase 1 — MVP funcional
  - Verificar que todos los tests de Fase 1 pasan. Consultar al usuario si hay dudas antes de continuar.


---

## Fase 2 — Reseñas, Chat, Notificaciones, Panel Usuario

- [~] 15. Implementar módulo Reviews
  - [~] 15.1 Crear modelo SQLAlchemy: `reviews` en `backend/app/reviews/models.py`
  - [~] 15.2 Crear schemas Pydantic: ReviewCreate (rating 1–5, comment), ReviewResponse, ReviewListResponse
  - [~] 15.3 Implementar `ReviewRepository` con métodos: create, get_by_appointment, get_by_barber (paginado, ordenado por fecha desc), exists_for_appointment, hide_review, update_barber_avg_rating
  - [~] 15.4 Implementar `ReviewService` con lógica: create_review (verificar Appointment completado, ventana 7 días, exactamente una por Appointment, actualizar avg_rating del Barber inmediatamente), hide_review (para Fraud_Service), get_barber_reviews (excluir ocultas del cálculo de rating)
  - [~] 15.5 Crear `ReviewRouter` con endpoints: POST /reviews, GET /barbers/{id}/reviews
  - [ ]* 15.6 Escribir property tests para Reviews
    - **P37: Reseña solo creable dentro de los 7 días posteriores al Appointment completado**
    - **P38: Calificación de reseña siempre en rango [1, 5]**
    - **P39: Exactamente una reseña por Appointment por Client (idempotencia)**
    - **P40: Reseñas ocultas nunca afectan el avg_rating del Barber**
    - **Valida: Requisitos 7.1, 7.2, 7.3, 7.4, 7.5, 7.6**
  - [ ]* 15.7 Escribir unit tests para ReviewService
    - Casos: reseña válida, fuera de ventana 7 días, segunda reseña mismo Appointment, rating fuera de rango
    - _Requisitos: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6_

- [~] 16. Implementar módulo Notifications
  - [~] 16.1 Crear `backend/app/shared/email.py` con cliente SMTP/SendGrid: send_email con retry (3 intentos, intervalos 5 min)
  - [~] 16.2 Implementar `NotificationService` con métodos: send_email (con retry y log de fallos), send_appointment_reminder (job scheduler 2h antes), send_in_app (publicar en Redis canal `notifications:{user_id}`)
  - [~] 16.3 Crear `NotificationRouter` con WebSocket endpoint: `wss://.../ws/notifications/{user_id}` — autenticar JWT, suscribir a canal Redis, enviar mensajes en tiempo real
  - [~] 16.4 Crear background job para recordatorios: escanear Appointments confirmados con `scheduled_at` dentro de 2h y enviar notificación a Client y Barber
  - [~] 16.5 Integrar `NotificationService` en: AuthService (registro, verificación email), KYCService (aprobación/rechazo), BookingService (confirmación, cancelación), PaymentService (confirmación pago)
  - [ ]* 16.6 Escribir unit tests para NotificationService
    - Casos: email exitoso, email con retry, fallo persistente (log), notificación in-app, recordatorio 2h
    - _Requisitos: 11.1, 11.2, 11.3, 11.4_

- [~] 17. Implementar módulo Chat
  - [~] 17.1 Crear modelo SQLAlchemy: `chat_messages` en `backend/app/chat/models.py`
  - [~] 17.2 Crear schemas Pydantic: ChatMessage (content, sender_id, appointment_id, sent_at), ChatMessageResponse
  - [~] 17.3 Implementar `ChatRepository` con métodos: save_message, get_history (por appointment_id, ordenado por sent_at ASC), mark_blocked
  - [~] 17.4 Implementar `ChatService` con lógica: handle_message (detectar datos de contacto externos con regex — teléfonos, emails, redes sociales — y bloquear si detecta), get_history (conservar mínimo 90 días), validate_appointment_access (solo participantes del Appointment)
  - [~] 17.5 Crear `ChatRouter` con WebSocket endpoint: `wss://.../ws/chat/{appointment_id}` — autenticar JWT, verificar participante, suscribir a canal Redis `chat:{appointment_id}`, persistir mensajes en DB
  - [ ]* 17.6 Escribir property tests para Chat
    - **P49: Mensaje con datos de contacto externos siempre es bloqueado**
    - **P50: Historial de chat siempre conservado mínimo 90 días**
    - **P51: Canal de chat solo existe para Appointments con estado ≠ terminal**
    - **Valida: Requisitos 8.1, 8.2, 8.3, 8.4, 8.5**
  - [ ]* 17.7 Escribir unit tests para ChatService
    - Casos: mensaje normal, mensaje con teléfono, mensaje con email, mensaje con URL de red social, historial paginado
    - _Requisitos: 8.1, 8.3, 8.4, 8.5_

- [~] 18. Implementar módulo Anti-Fraude
  - [~] 18.1 Crear modelo SQLAlchemy: `penalties` en `backend/app/fraud/models.py`
  - [~] 18.2 Crear schemas Pydantic: PenaltyCreate, PenaltyResponse, FraudEventResponse
  - [~] 18.3 Implementar `FraudRepository` con métodos: create_penalty, get_active_penalties, count_late_cancellations (ventana 30 días), count_barber_rejections (ventana 7 días), count_accounts_by_ip, mark_reviews_for_review
  - [~] 18.4 Implementar `FraudService` con lógica: check_ip_on_register (> 3 cuentas → marcar para revisión), evaluate_late_cancellation (3 → advertencia, 5 → suspensión 7 días), evaluate_barber_rejections (3 en 7 días → reducir visibilidad 14 días), detect_review_fraud (misma IP en 24h → marcar para revisión manual), apply_penalty (admin), generate_daily_report
  - [~] 18.5 Integrar `FraudService` en: AuthService (check IP en registro), BookingService (evaluar cancelación tardía), ReviewService (detectar fraude en reseñas)
  - [ ]* 18.6 Escribir property tests para Anti-Fraude
    - **P45: 3 cancelaciones tardías en 30 días siempre generan Penalty de advertencia**
    - **P46: 5 cancelaciones tardías en 30 días siempre generan suspensión de 7 días**
    - **P47: 3 rechazos sin motivo en 7 días siempre reducen visibilidad del Barber por 14 días**
    - **P48: Cuenta bloqueada permanentemente nunca puede autenticarse**
    - **Valida: Requisitos 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7**
  - [ ]* 18.7 Escribir unit tests para FraudService
    - Casos: 2 cancelaciones (sin penalty), 3 cancelaciones (advertencia), 5 cancelaciones (suspensión), 3 rechazos barbero, bloqueo permanente
    - _Requisitos: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6_

- [~] 19. Implementar módulo Loyalty (puntos y fidelización)
  - [~] 19.1 Crear modelo SQLAlchemy: `loyalty_points` en `backend/app/loyalty/models.py`
  - [~] 19.2 Crear schemas Pydantic: LoyaltyPointsResponse, RedeemRequest, LoyaltyHistoryResponse, BarberRankingResponse
  - [~] 19.3 Implementar `LoyaltyRepository` con métodos: credit_points, debit_points, get_balance, get_history (por client_id, con fecha/monto/concepto), get_barber_ranking (top 10 por avg_rating y appointments completados en último mes)
  - [~] 19.4 Implementar `LoyaltyService` con lógica: credit_on_payment_confirmed (floor(monto * 0.05) puntos), redeem_points (verificar saldo suficiente, aplicar descuento, debitar), get_balance, get_history, get_barber_ranking
  - [~] 19.5 Integrar `LoyaltyService` en `PaymentService`: acreditar puntos cuando pago cambia a 'confirmed'
  - [~] 19.6 Crear endpoints REST en `LoyaltyRouter`: GET /loyalty/balance, GET /loyalty/history, POST /loyalty/redeem, GET /loyalty/ranking
  - [ ]* 19.7 Escribir property tests para Loyalty
    - **P33: Puntos acreditados solo cuando pago está 'confirmed'**
    - **P41: Puntos acreditados siempre son floor(monto * 0.05)**
    - **P42: Canje de puntos nunca deja el saldo en negativo**
    - **P43: Saldo de puntos siempre es suma de acreditaciones menos suma de canjes**
    - **P44: Canje con puntos insuficientes siempre es rechazado**
    - **Valida: Requisitos 10.1, 10.2, 10.3, 10.4, 10.5**
  - [ ]* 19.8 Escribir unit tests para LoyaltyService
    - Casos: acreditación correcta, canje exitoso, canje insuficiente, historial completo, ranking top 10
    - _Requisitos: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6_

- [~] 20. Implementar panel de usuario (frontend)
  - Crear `src/pages/loyalty/LoyaltyDashboard.tsx`: saldo de puntos, historial de acreditaciones/canjes, ranking de barberos
  - Crear `src/pages/reviews/ReviewForm.tsx`: formulario de reseña (estrellas + comentario), habilitado solo para Appointments completados dentro de 7 días
  - Crear `src/pages/chat/ChatWindow.tsx`: ventana de chat con WebSocket, historial de mensajes, indicador de mensaje bloqueado
  - Crear `src/hooks/useChat.ts`: conexión WebSocket al canal de chat, envío/recepción de mensajes
  - Crear `src/hooks/useNotifications.ts`: conexión WebSocket a canal de notificaciones, toast en tiempo real
  - _Requisitos: 7.1, 8.1, 8.3, 10.1, 10.2, 11.3_

- [~] 21. Checkpoint Fase 2 — Reseñas, Chat, Notificaciones y Fidelización funcionales
  - Verificar que todos los tests de Fase 2 pasan. Consultar al usuario si hay dudas antes de continuar.


---

## Fase 3 — Pagos Integrados, Comisiones, Fidelización Avanzada

- [~] 22. Implementar pasarela de pagos (Stripe / MercadoPago)
  - [~] 22.1 Agregar configuración de pasarela en `config.py`: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET (o equivalentes MercadoPago), COMMISSION_RATE
  - [~] 22.2 Implementar `GatewayService` en `backend/app/payments/gateway.py`: create_payment_intent (monto, moneda), handle_webhook (verificar firma, procesar evento `payment_intent.succeeded`), calculate_commission (monto * COMMISSION_RATE), register_barber_transfer (monto neto después de comisión)
  - [~] 22.3 Agregar endpoint: POST /payments/checkout — crear PaymentIntent, retornar client_secret al frontend
  - [~] 22.4 Agregar endpoint: POST /payments/webhook — recibir y procesar webhooks de la pasarela
  - [~] 22.5 Integrar en `PaymentService`: al recibir webhook exitoso → UPDATE payments SET status='confirmed', gateway_tx_id=..., acreditar loyalty_points, calcular y registrar comisión
  - [ ]* 22.6 Escribir property tests para pagos con pasarela
    - **P34: Comisión siempre calculada como porcentaje del monto total antes de transferir al Barber**
    - **P35: Pago en estado 'confirmed' nunca puede volver a estado anterior**
    - **P36: Cada Appointment tiene exactamente un registro de pago**
    - **Valida: Requisitos 6.7, 10.1**
  - [ ]* 22.7 Escribir unit tests para GatewayService
    - Casos: webhook válido, webhook con firma inválida, cálculo de comisión, pago ya confirmado (idempotencia)
    - _Requisitos: 6.7_

- [~] 23. Implementar flujo de pago con pasarela (frontend)
  - Crear `src/pages/payments/PaymentForm.tsx`: formulario de pago con Stripe Elements o MercadoPago SDK, selección de método (efectivo / transferencia / pasarela)
  - Crear `src/pages/payments/ReceiptUpload.tsx`: upload de comprobante para transferencias manuales
  - Integrar flujo completo: BookingDetail → PaymentForm → confirmación → acreditación de puntos
  - _Requisitos: 6.1, 6.2, 6.3, 6.7_

- [~] 24. Checkpoint Fase 3 — Pagos integrados funcionales
  - Verificar que todos los tests de Fase 3 pasan. Consultar al usuario si hay dudas antes de continuar.


---

## Fase 4 — Tracking GPS, Mapa, Anti-Fraude Avanzado, Panel Admin

- [~] 25. Implementar módulo Tracking GPS (backend)
  - [~] 25.1 Crear modelo SQLAlchemy: `tracking_sessions` en `backend/app/tracking/models.py`
  - [~] 25.2 Crear schemas Pydantic: TrackingMessage (type, payload, timestamp), LocationUpdate (lat, lng), TrackingSessionResponse
  - [~] 25.3 Implementar `TrackingRepository` con métodos: create_session, update_location (client o barber), set_permission, deactivate_session, get_last_known_position
  - [ ] 25.4 Implementar `TrackingService` con lógica:
    - enable_tracking (solo si Appointment confirmado y scheduled_at dentro de 2h)
    - request_permission (actualizar client_permission o barber_permission en DB)
    - handle_location_update (validar permiso, actualizar DB, publicar en Redis `tracking:{appointment_id}`, frecuencia máx 5s)
    - handle_gps_lost (propagar `{"type":"gps_lost"}` al otro participante, mostrar última posición conocida)
    - handle_arrived (publicar evento 'arrived', notificar al otro participante vía NotificationService en < 5s)
    - handle_service_finished (UPDATE appointments SET status='service_finished', notificar Client)
    - handle_payment_confirmed (UPDATE appointments SET status='completed', deactivate_session, eliminar datos de posición en tiempo real)
    - get_tracking_view (según tipo de Appointment: a_domicilio vs en_barberia, determinar qué posición mostrar a cada participante)
  - [~] 25.5 Crear `TrackingRouter` con WebSocket endpoint: `wss://.../ws/tracking/{appointment_id}` — autenticar JWT, verificar participante del Appointment, suscribir a canal Redis, gestionar ciclo de vida completo
  - [~] 25.6 Integrar endpoints REST en `BookingRouter`: PATCH /bookings/{id}/arrived, PATCH /bookings/{id}/finish, PATCH /bookings/{id}/paid
  - [ ]* 25.7 Escribir property tests para Tracking GPS
    - **P52: Tracking solo se habilita cuando Appointment confirmado y scheduled_at dentro de 2h**
    - **P53: Coordenadas GPS nunca se transmiten sin permiso explícito del participante**
    - **P54: Al completar o cancelar Appointment, datos de posición en tiempo real siempre se eliminan**
    - **P55: Última posición conocida siempre se conserva y muestra cuando hay pérdida de señal**
    - **Valida: Requisitos 14.1, 14.2, 14.4, 14.5, 14.13, 14.14**
  - [ ]* 25.8 Escribir unit tests para TrackingService
    - Casos: habilitar tracking válido, habilitar sin permiso, update de ubicación, GPS perdido, arrived, service_finished, payment_confirmed, tipo a_domicilio vs en_barberia
    - _Requisitos: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 14.9, 14.10, 14.11, 14.12, 14.13, 14.14, 14.15, 14.16_

- [~] 26. Implementar mapa y tracking GPS (frontend)
  - Crear `src/pages/tracking/TrackingMap.tsx`: mapa interactivo (Leaflet o Google Maps), marcador de posición en tiempo real del participante en desplazamiento, marcador de destino, botones "Ya llegué" / "Ya se terminó" / "Ya se pagó" según rol y estado
  - Crear `src/hooks/useTracking.ts`: conexión WebSocket al canal de tracking, gestión de permisos de ubicación del navegador (`navigator.geolocation`), envío de updates de posición cada 5s, manejo de pérdida de señal con indicador visual "Sin señal"
  - Crear `src/components/maps/MapView.tsx`: componente de mapa reutilizable con soporte para marcadores y rutas
  - Crear `src/components/maps/MarkerPin.tsx`: marcador personalizado para Client, Barber y destino
  - Integrar `TrackingMap` en `BookingDetail`: mostrar cuando Appointment está confirmado y dentro de 2h
  - _Requisitos: 14.1, 14.2, 14.3, 14.4, 14.5, 14.6, 14.7, 14.8, 14.9, 14.10, 14.11, 14.12, 14.14, 14.15, 14.16_

- [~] 27. Implementar módulo Admin (panel de administración)
  - [~] 27.1 Crear `backend/app/admin/` con router, service y schemas para: listar/buscar/filtrar usuarios (por rol, estado, fecha), aprobar/rechazar KYC (motivo obligatorio en rechazo), aplicar/modificar/levantar Penalties (con motivo), ver métricas diarias (registros, appointments, pagos, fraude)
  - [~] 27.2 Proteger todos los endpoints de admin con middleware `require_role('admin')` + JWT válido
  - [~] 27.3 Crear endpoint: GET /admin/metrics — retornar métricas diarias: nuevos registros, appointments creados/completados/cancelados, pagos procesados, eventos de fraude
  - [~] 27.4 Crear endpoint: GET /admin/fraud-report — reporte diario de eventos sospechosos (generado por background job)
  - [~] 27.5 Crear background job diario para generar reporte de fraude y almacenarlo en Redis/DB
  - [~] 27.6 Crear `src/pages/admin/AdminDashboard.tsx`: métricas diarias, accesos rápidos a KYC pendiente, usuarios, penalties
  - [~] 27.7 Crear `src/pages/admin/KYCReview.tsx`: lista de KYC pendientes, visor de documentos con URL firmada (TTL 1h), botones aprobar/rechazar con campo de motivo
  - [~] 27.8 Crear `src/pages/admin/UserList.tsx`: tabla de usuarios con filtros, acciones de penalty, detalle de cuenta
  - [ ]* 27.9 Escribir unit tests para AdminService
    - Casos: acceso sin rol admin, aprobar KYC, rechazar KYC sin motivo (error), aplicar penalty, levantar penalty, métricas diarias
    - _Requisitos: 13.1, 13.2, 13.3, 13.4, 13.5_

- [~] 28. Implementar seguridad avanzada y auditoría
  - [~] 28.1 Verificar que todas las consultas a DB usan SQLAlchemy ORM (sin SQL raw sin parametrizar) — revisar todos los repositorios
  - [~] 28.2 Verificar que todos los inputs del usuario pasan por schemas Pydantic antes de procesarse — revisar todos los routers
  - [~] 28.3 Verificar que los KYC_Documents se almacenan en bucket privado de MinIO y solo se acceden con URLs firmadas TTL 1h — revisar `storage.py` y `KYCService`
  - [~] 28.4 Integrar logging de auditoría en `AuditRepository`: registrar logins exitosos/fallidos, cambios de contraseña, modificaciones de perfil, creación/cancelación de Appointments, aplicación de Penalties
  - [~] 28.5 Verificar cabeceras de seguridad HTTP en middleware de `main.py`: CSP, X-Frame-Options, X-Content-Type-Options, HSTS
  - [~] 28.6 Verificar rate limiting en todos los endpoints públicos: máx 100 req/min por IP
  - _Requisitos: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

- [~] 29. Checkpoint final — Fase 4 completa
  - Verificar que todos los tests de todas las fases pasan. Consultar al usuario si hay dudas.

---

## Notas

- Las sub-tareas marcadas con `*` son opcionales y pueden omitirse para un MVP más rápido
- Cada tarea referencia los requisitos específicos para trazabilidad completa
- Los property tests usan Hypothesis (Python) con mínimo 100 iteraciones por propiedad
- Cada property test incluye el tag: `# Feature: barber-marketplace, Property N: <texto>`
- Los unit tests usan pytest + pytest-asyncio con repositorios mockeados
- Los tests de integración usan TestClient de FastAPI con base de datos de prueba separada
- Los tests de frontend usan Vitest + React Testing Library
