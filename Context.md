Actúa como un arquitecto de software senior, experto en desarrollo fullstack, ciberseguridad y sistemas escalables.

Quiero que diseñes y construyas una aplicación web completa tipo marketplace de servicios de barbería con las siguientes características:

# 🎯 OBJETIVO DEL PROYECTO
Crear una plataforma donde:
- Clientes puedan encontrar barberos por ubicación
- Ver perfiles con fotos, precios, calificaciones y reseñas
- Reservar citas fácilmente
- Pagar servicios (efectivo, transferencia y pagos en plataforma)
- Calificar después del servicio

Los barberos podrán:
- Crear perfiles profesionales
- Gestionar agenda
- Aceptar/rechazar citas
- Recibir pagos
- Construir reputación

---

# 🧠 REQUISITOS TÉCNICOS

## Frontend:
- React + TypeScript
- Manejo de estado con React Query
- Validaciones con Zod
- UI moderna (TailwindCSS o similar)
- Arquitectura escalable por componentes

## Backend:
- Python con FastAPI
- Arquitectura limpia (Clean Architecture)
- Separación por capas:
  - Routers
  - Services
  - Repositories
  - Schemas

## Base de datos:
- Relacional (PostgreSQL recomendado)
- Diseño optimizado para escalabilidad

## Infraestructura:
- Docker + Docker Compose
- Configuración para producción
- Nginx como reverse proxy

---

# 🔐 SEGURIDAD (MUY IMPORTANTE)

Diseña el sistema con enfoque en seguridad:

## Backend:
- Autenticación JWT segura
- Hash de contraseñas con bcrypt
- Rate limiting
- Protección contra:
  - SQL Injection
  - XSS
  - CSRF
- Validación estricta de datos
- Logs de actividad

## Frontend:
- Sanitización de inputs
- Manejo seguro de tokens (httpOnly cookies recomendado)
- No exponer lógica sensible

## KYC (Verificación de identidad):
- Verificación de email
- OTP por teléfono (ya implementado)
- Para TODOS los usuarios (barberos Y clientes):
  - Tipo de documento (CC, CE, Pasaporte)
  - Número de documento
  - Foto frontal del documento
  - Foto reverso del documento
  - Selfie con el documento
  - Revisión manual por admin

### Flujo KYC Completo

#### Para Barberos:
1. Se registran con role=barber
2. Crean perfil básico (is_active=false por defecto)
3. Completan KYC:
   - Upload: documento (frente + reverso) + selfie + número
   - kyc_status = "pending"
4. Admin revisa documentos en /admin/kyc
5. Si todo concide → KYC aprobado + is_active=true
6. Perfil visible para clientes

#### Para Clientes:
1. Se registran con role=client
2. Opcional: Completan KYC
3. Si KYC no completado → pueden agendar (métodos limitados)
4. Si KYC completado → acceso completo

### Estados KYC

| Estado | Descripción | Puede agendar |
|--------|-------------|---------------|
| none | No ha inciado KYC | Solo efectivo |
| pending | Dokumentos entregados, esperando review | Solo efectivo |
| approved | Verificado por admin | Todos los métodos |
| rejected | Documentos rechazados | Debe resubir |

### Validaciones Admin (para aprobar KYC)

Para aprobar KYC, admin verifica:
- ✓ Documento válido y vigente
- ✓ Número coincide con datos ingresados
- ✓ Foto del documento coincide con selfie
- ✓ No hay señales de fraude

---

# 🚫 SISTEMA ANTI-FRAUDE Y ANTI-EVASIÓN

Diseñar mecanismos para:

## Evitar evasión de la plataforma:
- Chat interno
- Ocultar datos de contacto hasta confirmación
- Sistema de reputación dependiente de la app
- Beneficios solo dentro de la plataforma

## Detección de fraude:
- Múltiples cuentas por IP
- Comportamientos sospechosos
- Reseñas falsas
- Cancelaciones repetidas

## Penalizaciones:
- Reducción de visibilidad
- Suspensión temporal
- Bloqueo

---

# 💳 SISTEMA DE PAGOS

Diseñar sistema con estas fases:

## Fase inicial:
- Efectivo
- Transferencias (Nequi, etc.)
- Validación manual

## Fase intermedia:
- Incentivos para pagos dentro de la app

## Fase avanzada:
- Integración con pasarela (Stripe/MercadoPago)
- Comisión automática por transacción

---

# 🎁 FIDELIZACIÓN

Diseñar sistema de retención:

## Clientes:
- Sistema de puntos
- Descuentos progresivos
- Historial de servicios

## Barberos:
- Ranking por desempeño
- Mayor visibilidad
- Beneficios por uso constante

---

# 📊 MODELO DE DATOS

Define y explica:
- Tablas principales (users, barbers, appointments, reviews, payments)
- Relaciones
- Índices para optimización

---

# 🧱 ARQUITECTURA Y ESCALABILIDAD

- Modularidad
- Separación de responsabilidades
- Preparado para microservicios en el futuro
- Uso de patrones (Repository, Service Layer)

---

# 🚀 FASES DE DESARROLLO

Divide el proyecto en fases:

## Fase 1 (MVP):
- Registro/login
- Listado de barberos
- Reservas

## Fase 2:
- Reseñas
- Calificaciones
- Panel de usuario

## Fase 3:
- Pagos integrados
- Sistema de puntos

## Fase 4:
- Mapa y geolocalización
- Sistema antifraude avanzado

---

# 🐳 DEVOPS

- Configuración Docker completa
- docker-compose
- Variables de entorno
- Setup para desarrollo y producción

---

# 🧪 CALIDAD DE CÓDIGO

- Código limpio (Clean Code)
- Principios SOLID
- Buen manejo de errores
- Testing básico (unit/integration)

---

# 📦 ENTREGA ESPERADA

Quiero que generes:

1. Estructura completa del proyecto (frontend + backend)
2. Código base listo para correr
3. Modelos de base de datos
4. Endpoints principales
5. Configuración Docker
6. Explicación clara de cada parte
7. Buenas prácticas y recomendaciones

---

# 🧠 EXTRA

Explícame cada decisión técnica como si fuera un desarrollador junior que quiere volverse profesional.
