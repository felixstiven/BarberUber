# Requirements Document

## Introduction

Barber Marketplace es una plataforma web donde clientes encuentran barberos por ubicación, reservan citas, pagan y califican el servicio. Los barberos crean perfiles profesionales, gestionan su agenda, aceptan citas y construyen reputación. La plataforma incluye seguridad robusta (JWT, KYC, anti-fraude), sistema de pagos en fases (efectivo → transferencias → pasarela integrada) y fidelización para clientes y barberos.

El stack es React + TypeScript (frontend), Python + FastAPI con Clean Architecture (backend), PostgreSQL (base de datos), Docker + Nginx (infraestructura).

---

## Glossary

- **Platform**: El sistema Barber Marketplace completo (frontend + backend + base de datos)
- **Client**: Usuario registrado que busca y reserva servicios de barbería
- **Barber**: Usuario registrado que ofrece servicios de barbería profesionales
- **Appointment**: Reserva de un servicio entre un Client y un Barber en una fecha y hora específica
- **Auth_Service**: Módulo responsable de autenticación, autorización y gestión de sesiones
- **KYC_Service**: Módulo responsable de verificación de identidad de usuarios y barberos
- **Booking_Service**: Módulo responsable de creación, gestión y cancelación de Appointments
- **Payment_Service**: Módulo responsable de registro y procesamiento de pagos
- **Review_Service**: Módulo responsable de calificaciones y reseñas post-servicio
- **Fraud_Service**: Módulo responsable de detección y penalización de comportamientos fraudulentos
- **Loyalty_Service**: Módulo responsable del sistema de puntos y fidelización
- **Notification_Service**: Módulo responsable de envío de notificaciones (email, SMS, in-app)
- **Chat_Service**: Módulo responsable de mensajería interna entre Client y Barber
- **Search_Service**: Módulo responsable de búsqueda y filtrado de barberos
- **Profile**: Información pública de un Barber (fotos, servicios, precios, calificación)
- **Schedule**: Disponibilidad horaria configurada por un Barber
- **OTP**: Código de un solo uso enviado por SMS para verificación de teléfono
- **JWT**: Token de autenticación de corta duración usado para autorizar peticiones
- **Refresh_Token**: Token de larga duración usado para renovar JWT sin re-autenticación
- **KYC_Document**: Documento de identidad (cédula) subido por un Barber para verificación
- **Penalty**: Sanción aplicada a un usuario por comportamiento fraudulento o abusivo
- **Loyalty_Points**: Puntos acumulados por Clients al completar Appointments
- **Commission**: Porcentaje retenido por la Platform sobre pagos procesados en Fase 3
- **Tracking_Service**: Módulo responsable de transmisión y visualización de ubicación GPS en tiempo real entre Client y Barber
- **Tracking_Session**: Sesión activa de tracking asociada a un Appointment confirmado, con inicio y fin definidos

---

## Requirements

### Requirement 1: Registro y Autenticación de Usuarios

**User Story:** Como visitante, quiero registrarme y autenticarme de forma segura, para acceder a las funcionalidades de la plataforma según mi rol.

#### Acceptance Criteria

1. THE Auth_Service SHALL aceptar registro con email, contraseña, nombre completo, teléfono y rol (Client o Barber)
2. WHEN un usuario se registra, THE Auth_Service SHALL hashear la contraseña usando bcrypt con un factor de costo mínimo de 12
3. WHEN un usuario se registra, THE Auth_Service SHALL enviar un email de verificación con un enlace válido por 24 horas
4. IF un usuario intenta iniciar sesión con email no verificado, THEN THE Auth_Service SHALL rechazar el acceso y retornar un mensaje indicando que debe verificar su email
5. WHEN un usuario completa el login exitosamente, THE Auth_Service SHALL retornar un JWT con expiración de 15 minutos y un Refresh_Token con expiración de 7 días
6. WHEN el JWT expira, THE Auth_Service SHALL permitir renovarlo usando el Refresh_Token sin requerir credenciales nuevamente
7. IF un usuario realiza más de 5 intentos de login fallidos en 10 minutos desde la misma IP, THEN THE Auth_Service SHALL bloquear esa IP por 15 minutos y registrar el evento
8. THE Auth_Service SHALL almacenar los JWT en httpOnly cookies para prevenir acceso desde JavaScript
9. WHEN un usuario cierra sesión, THE Auth_Service SHALL invalidar el Refresh_Token activo

---

### Requirement 2: Verificación KYC

**User Story:** Como plataforma, quiero verificar la identidad de los usuarios, para garantizar confianza y seguridad en las transacciones.

#### Acceptance Criteria

1. WHEN un Client se registra, THE KYC_Service SHALL requerir verificación de email antes de permitir reservas
2. WHEN un Client verifica su email, THE KYC_Service SHALL requerir verificación de teléfono mediante OTP de 6 dígitos válido por 5 minutos
3. IF un Client ingresa un OTP incorrecto 3 veces consecutivas, THEN THE KYC_Service SHALL invalidar el OTP actual y requerir solicitar uno nuevo
4. WHEN un Barber completa el registro básico, THE KYC_Service SHALL requerir subida de KYC_Document (cédula) y selfie antes de activar el perfil público
5. THE KYC_Service SHALL aceptar KYC_Document en formatos JPG, PNG o PDF con tamaño máximo de 5MB por archivo
6. WHEN un Barber sube su KYC_Document, THE KYC_Service SHALL cambiar el estado del perfil a "pendiente de verificación" y notificar al equipo de revisión
7. WHEN un administrador aprueba el KYC de un Barber, THE KYC_Service SHALL activar el perfil público del Barber y notificarlo por email
8. IF un administrador rechaza el KYC de un Barber, THEN THE KYC_Service SHALL notificar al Barber con el motivo del rechazo y permitir resubir documentos

---

### Requirement 3: Gestión de Perfil de Barbero

**User Story:** Como Barber, quiero crear y gestionar mi perfil profesional, para atraer clientes y mostrar mis servicios.

#### Acceptance Criteria

1. THE Platform SHALL permitir a un Barber con KYC aprobado crear un Profile con nombre, descripción, dirección, fotos (máximo 10), lista de servicios con nombre y precio, y horario de atención
2. WHEN un Barber actualiza su Profile, THE Platform SHALL reflejar los cambios en el Search_Service en un máximo de 60 segundos
3. THE Platform SHALL permitir a un Barber definir su Schedule con disponibilidad por día de la semana y franjas horarias de mínimo 30 minutos
4. WHEN un Barber marca un bloque de tiempo como no disponible, THE Booking_Service SHALL impedir nuevas reservas en ese bloque
5. THE Platform SHALL calcular y mostrar en el Profile la calificación promedio del Barber basada en todas las reseñas aprobadas, redondeada a un decimal
6. IF un Barber no tiene reseñas, THEN THE Platform SHALL mostrar "Sin calificaciones aún" en lugar de un valor numérico

---

### Requirement 4: Búsqueda y Descubrimiento de Barberos

**User Story:** Como Client, quiero buscar barberos por ubicación y filtros, para encontrar el servicio que necesito cerca de mí.

#### Acceptance Criteria

1. THE Search_Service SHALL permitir buscar barberos por ciudad o dirección de texto libre
2. WHEN un Client realiza una búsqueda, THE Search_Service SHALL retornar resultados ordenados por distancia ascendente cuando se provee ubicación
3. THE Search_Service SHALL permitir filtrar resultados por: rango de precio, calificación mínima, disponibilidad en fecha específica y servicios ofrecidos
4. WHEN se aplican filtros, THE Search_Service SHALL retornar solo barberos que cumplan todos los criterios seleccionados simultáneamente
5. THE Search_Service SHALL paginar los resultados con un máximo de 20 barberos por página
6. WHEN un Client visualiza un Profile, THE Platform SHALL mostrar fotos, descripción, lista de servicios con precios, calificación promedio, número de reseñas y disponibilidad próxima
7. IF un Barber tiene una Penalty activa de reducción de visibilidad, THEN THE Search_Service SHALL posicionarlo al final de los resultados de búsqueda

---

### Requirement 5: Reserva de Citas

**User Story:** Como Client, quiero reservar una cita con un barbero, para asegurar mi turno en el horario que prefiero.

#### Acceptance Criteria

1. WHEN un Client selecciona un servicio, fecha y hora disponible, THE Booking_Service SHALL crear un Appointment en estado "pendiente"
2. WHEN se crea un Appointment, THE Notification_Service SHALL enviar confirmación al Client y notificación al Barber en menos de 30 segundos
3. WHEN un Barber acepta un Appointment, THE Booking_Service SHALL cambiar el estado a "confirmado" y bloquear ese horario en el Schedule
4. WHEN un Barber rechaza un Appointment, THE Booking_Service SHALL cambiar el estado a "rechazado" y notificar al Client con el motivo
5. IF un Barber no responde un Appointment en 2 horas, THEN THE Booking_Service SHALL cancelar automáticamente el Appointment y notificar al Client
6. WHEN un Client cancela un Appointment con más de 2 horas de anticipación, THE Booking_Service SHALL cambiar el estado a "cancelado por cliente" sin penalización
7. WHEN un Client cancela un Appointment con menos de 2 horas de anticipación, THE Fraud_Service SHALL registrar la cancelación tardía y acumularla para evaluación de penalización
8. THE Booking_Service SHALL impedir crear un Appointment en un horario ya confirmado para el mismo Barber
9. WHEN un Appointment es completado, THE Booking_Service SHALL cambiar el estado a "completado" y habilitar la opción de dejar reseña al Client

---

### Requirement 6: Sistema de Pagos (Fase 1 y 2)

**User Story:** Como Client, quiero registrar el pago de mi servicio, para mantener un historial y habilitar el sistema de fidelización.

#### Acceptance Criteria

1. WHEN un Appointment cambia a estado "completado", THE Payment_Service SHALL crear un registro de pago con monto, método y estado
2. THE Payment_Service SHALL aceptar los métodos de pago: efectivo y transferencia (Nequi) en Fase 1
3. WHEN un Client registra un pago por transferencia, THE Payment_Service SHALL requerir subir comprobante en formato JPG, PNG o PDF de máximo 5MB
4. WHEN un administrador valida un comprobante de transferencia, THE Payment_Service SHALL cambiar el estado del pago a "confirmado" y notificar al Barber
5. IF un comprobante de transferencia es rechazado, THEN THE Payment_Service SHALL notificar al Client con el motivo y permitir subir uno nuevo
6. THE Payment_Service SHALL registrar fecha, hora, monto, método y estado de cada transacción para auditoría
7. WHERE la integración con pasarela de pagos esté habilitada (Fase 3), THE Payment_Service SHALL procesar pagos con Stripe o MercadoPago y retener la Commission automáticamente antes de transferir al Barber

---

### Requirement 7: Reseñas y Calificaciones

**User Story:** Como Client, quiero calificar y reseñar al barbero después del servicio, para ayudar a otros clientes y motivar la calidad.

#### Acceptance Criteria

1. WHEN un Appointment tiene estado "completado", THE Review_Service SHALL habilitar al Client para dejar una reseña con calificación de 1 a 5 estrellas y comentario de texto libre
2. THE Review_Service SHALL aceptar reseñas solo dentro de los 7 días posteriores a la fecha del Appointment completado
3. WHEN un Client envía una reseña, THE Review_Service SHALL publicarla inmediatamente y actualizar la calificación promedio del Barber
4. THE Review_Service SHALL permitir a un Client enviar exactamente una reseña por Appointment completado
5. IF el Fraud_Service detecta patrones de reseñas falsas en una cuenta, THEN THE Review_Service SHALL marcar las reseñas de esa cuenta para revisión manual y ocultarlas temporalmente
6. THE Platform SHALL mostrar las reseñas ordenadas por fecha descendente en el Profile del Barber

---

### Requirement 8: Chat Interno

**User Story:** Como Client o Barber, quiero comunicarme dentro de la plataforma, para coordinar detalles sin exponer datos de contacto personales.

#### Acceptance Criteria

1. WHEN un Appointment es creado, THE Chat_Service SHALL habilitar un canal de mensajería privado entre el Client y el Barber involucrados
2. THE Platform SHALL ocultar el número de teléfono y email del Barber en el Profile público hasta que exista un Appointment confirmado entre ambas partes
3. WHEN un mensaje es enviado, THE Chat_Service SHALL entregarlo al destinatario en menos de 5 segundos bajo condiciones normales de red
4. THE Chat_Service SHALL conservar el historial de mensajes de un Appointment por un mínimo de 90 días
5. IF el Fraud_Service detecta datos de contacto externos (teléfono, email, redes sociales) en un mensaje, THEN THE Chat_Service SHALL bloquear el mensaje y notificar al remitente que el intercambio de contactos externos no está permitido

---

### Requirement 9: Sistema Anti-Fraude

**User Story:** Como plataforma, quiero detectar y penalizar comportamientos fraudulentos, para mantener la confianza y calidad del marketplace.

#### Acceptance Criteria

1. WHEN un nuevo usuario se registra, THE Fraud_Service SHALL verificar si la IP de registro ya está asociada a más de 3 cuentas activas y marcar la cuenta para revisión si es así
2. WHEN un Client acumula 3 cancelaciones tardías en 30 días, THE Fraud_Service SHALL aplicar una Penalty de advertencia y notificar al Client
3. WHEN un Client acumula 5 cancelaciones tardías en 30 días, THE Fraud_Service SHALL suspender temporalmente la capacidad de reservar por 7 días
4. WHEN un Barber acumula 3 rechazos de Appointment sin motivo en 7 días, THE Fraud_Service SHALL reducir su visibilidad en el Search_Service por 14 días
5. IF el Fraud_Service detecta un patrón de reseñas desde cuentas con la misma IP en un período de 24 horas, THEN THE Fraud_Service SHALL marcar esas reseñas para revisión manual
6. WHEN un administrador aplica una Penalty de bloqueo permanente, THE Fraud_Service SHALL impedir el acceso a la cuenta y registrar el motivo en el log de auditoría
7. THE Fraud_Service SHALL generar un reporte diario de eventos sospechosos para revisión del equipo de administración

---

### Requirement 10: Sistema de Fidelización

**User Story:** Como Client, quiero acumular puntos por mis servicios, para obtener descuentos y beneficios en futuras reservas.

#### Acceptance Criteria

1. WHEN un Appointment cambia a estado "completado" y el pago es confirmado, THE Loyalty_Service SHALL acreditar Loyalty_Points al Client equivalentes al 5% del monto pagado redondeado al entero más cercano
2. THE Loyalty_Service SHALL permitir al Client canjear Loyalty_Points como descuento en futuros Appointments a razón de 1 punto = 1 unidad de moneda local
3. WHEN un Client canjea Loyalty_Points, THE Loyalty_Service SHALL verificar que el saldo de puntos sea suficiente antes de aplicar el descuento
4. IF el Client no tiene suficientes Loyalty_Points para el descuento solicitado, THEN THE Loyalty_Service SHALL rechazar el canje y mostrar el saldo disponible
5. THE Loyalty_Service SHALL mantener un historial de acreditaciones y canjes de Loyalty_Points por Client con fecha, monto y concepto
6. THE Platform SHALL mostrar el ranking de los 10 Barbers con mayor calificación promedio y mayor número de Appointments completados en el último mes

---

### Requirement 11: Notificaciones

**User Story:** Como usuario, quiero recibir notificaciones oportunas sobre mis citas y actividad, para estar siempre informado sin tener que revisar la app constantemente.

#### Acceptance Criteria

1. THE Notification_Service SHALL enviar notificaciones por email para: confirmación de registro, verificación de email, aprobación/rechazo de KYC, confirmación de Appointment, cancelación de Appointment y confirmación de pago
2. WHEN un Appointment está programado para dentro de 2 horas, THE Notification_Service SHALL enviar un recordatorio al Client y al Barber
3. THE Notification_Service SHALL entregar notificaciones in-app en tiempo real usando WebSockets o Server-Sent Events
4. IF el envío de un email falla, THEN THE Notification_Service SHALL reintentar el envío hasta 3 veces con intervalos de 5 minutos y registrar el fallo si persiste

---

### Requirement 12: Seguridad y Protección de Datos

**User Story:** Como plataforma, quiero proteger los datos de los usuarios y prevenir ataques, para garantizar la seguridad e integridad del sistema.

#### Acceptance Criteria

1. THE Platform SHALL validar y sanitizar todos los inputs del usuario en el backend antes de procesarlos o almacenarlos
2. THE Platform SHALL usar consultas parametrizadas o un ORM en todas las interacciones con la base de datos para prevenir SQL Injection
3. THE Platform SHALL incluir cabeceras de seguridad HTTP en todas las respuestas: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options y Strict-Transport-Security
4. THE Auth_Service SHALL aplicar rate limiting de máximo 100 peticiones por minuto por IP en todos los endpoints públicos
5. THE Platform SHALL registrar en logs de auditoría: logins exitosos y fallidos, cambios de contraseña, modificaciones de perfil, creación y cancelación de Appointments, y aplicación de Penalties
6. THE Platform SHALL cifrar en tránsito todas las comunicaciones usando TLS 1.2 o superior
7. WHEN un KYC_Document es almacenado, THE KYC_Service SHALL guardarlo en almacenamiento privado no accesible públicamente y solo accesible mediante URLs firmadas con expiración de 1 hora

---

### Requirement 13: Panel de Administración

**User Story:** Como administrador, quiero gestionar usuarios, verificaciones y reportes, para mantener la calidad y seguridad de la plataforma.

#### Acceptance Criteria

1. THE Platform SHALL proveer un panel de administración accesible solo para usuarios con rol "admin" autenticados con JWT válido
2. THE Platform SHALL permitir a un administrador listar, buscar y filtrar usuarios por rol, estado y fecha de registro
3. THE Platform SHALL permitir a un administrador aprobar o rechazar solicitudes de KYC de Barbers con campo de motivo obligatorio en caso de rechazo
4. THE Platform SHALL permitir a un administrador aplicar, modificar y levantar Penalties sobre cualquier cuenta con registro de motivo
5. THE Platform SHALL mostrar al administrador métricas diarias de: nuevos registros, Appointments creados/completados/cancelados, pagos procesados y eventos de fraude detectados


---

### Requirement 14: Tracking en Tiempo Real

**User Story:** Como Client o Barber, quiero ver la ubicación en tiempo real de la otra parte durante el desplazamiento hacia el punto de encuentro, para coordinar la llegada y confirmar el inicio y fin del servicio.

#### Acceptance Criteria

1. WHEN un Appointment es confirmado y la fecha de servicio está dentro de las próximas 2 horas, THE Tracking_Service SHALL habilitar el modo de tracking para el Client y el Barber involucrados
2. WHEN el Client o el Barber activa el tracking, THE Tracking_Service SHALL comenzar a transmitir su ubicación GPS al otro participante con una frecuencia máxima de actualización de 5 segundos
3. WHILE el tracking está activo, THE Platform SHALL mostrar en un mapa la posición en tiempo real del participante en desplazamiento y el punto de destino
4. WHEN la ubicación GPS de un participante cambia, THE Tracking_Service SHALL propagar la actualización al otro participante en menos de 3 segundos bajo condiciones normales de red
5. IF el dispositivo de un participante pierde conexión durante el tracking, THEN THE Tracking_Service SHALL mostrar la última ubicación conocida con una indicación visual de "Sin señal" y reintentar la conexión automáticamente
6. WHEN el Client llega al punto de encuentro, THE Platform SHALL permitir al Client presionar el botón "Ya llegué" para notificar al Barber
7. WHEN el Barber llega al punto de encuentro, THE Platform SHALL permitir al Barber presionar el botón "Ya llegué" para notificar al Client
8. WHEN cualquiera de los participantes presiona "Ya llegué", THE Notification_Service SHALL enviar una notificación in-app al otro participante en menos de 5 segundos
9. WHEN el servicio ha sido prestado, THE Platform SHALL permitir al Barber presionar el botón "Ya se terminó" para marcar el Appointment como servicio finalizado
10. WHEN el Barber presiona "Ya se terminó", THE Booking_Service SHALL cambiar el estado del Appointment a "servicio finalizado" y notificar al Client para proceder con el pago
11. WHEN el pago ha sido realizado, THE Platform SHALL permitir al Client presionar el botón "Ya se pagó" para confirmar la transacción
12. WHEN el Client presiona "Ya se pagó", THE Payment_Service SHALL registrar la confirmación de pago y THE Booking_Service SHALL cambiar el estado del Appointment a "completado"
13. THE Tracking_Service SHALL detener la transmisión de ubicación y eliminar los datos de posición en tiempo real cuando el Appointment alcanza el estado "completado" o "cancelado"
14. THE Platform SHALL solicitar permiso explícito de ubicación al Client y al Barber antes de iniciar el tracking, y no transmitir ninguna coordenada sin dicho permiso
15. WHERE el Appointment es de tipo "a domicilio" (el Barber se desplaza al Client), THE Tracking_Service SHALL mostrar al Client la ubicación del Barber en desplazamiento y al Barber la dirección del Client como destino
16. WHERE el Appointment es de tipo "en barbería" (el Client se desplaza al Barber), THE Tracking_Service SHALL mostrar al Barber la ubicación del Client en desplazamiento y al Client la dirección de la barbería como destino
