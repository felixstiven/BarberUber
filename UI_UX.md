# Especificaciones Técnicas de UI/UX: BarberUber

**Proyecto:** Marketplace de servicios de barbería (Web & Mobile)
**Concepto:** "El Uber de las Barberías"
**Estilo Visual:** Modern Premium / Dark Mode
**Audiencia:** Colombia y Latinoamérica

---

## Rutas de Diseño (Mockups de Referencia)

| # | Archivo | Descripción |
|---|--------|-----------|
| 1 | `/frontend/src/public/UI-UX/01-home-page.jpeg` | Homepage - Hero con toggle local/domicilio |
| 2 | `/frontend/src/public/UI-UX/01-home-page-dark.jpeg` | Homepage versión dark |
| 3 | `/frontend/src/public/UI-UX/02-barber-list.jpeg` | Lista de barberos con filtros |
| 4 | `/frontend/src/public/UI-UX/03-barber-profile.jpeg` | Perfil público del barbero |
| 5 | `/frontend/src/public/UI-UX/04-booking-services.jpeg` | Booking - Paso 1 selección servicios |
| 6 | `/frontend/src/public/UI-UX/06-appointments-owner.jpeg` | Mis Citas + Panel Owner (switch Cliente/dueño) |
| 7 | `/frontend/src/public/UI-UX/07-profile-owner.jpeg` | Mi Perfil Owner (Dashboard admin con switch Cliente/dueño) |
| 8 | `/frontend/src/public/UI-UX/08-booking-date.jpeg` | Booking - Paso 2 selección fecha/hora |

---

## 1. Identidad Visual (Design System)

### Paleta de Colores

| Nombre | Hexadecimal | Uso |
|--------|------------|-----|
| Fondo Principal | `#1A1A1A` | Negro profundo - fondo de página |
| Fondo Card | `#252525` | Gris oscuro - tarjetas |
| Acento Primario | `#D4AF37` | Dorado - CTAs principales |
| Acento Hover | `#B8962E` | Dorado oscuro - hover states |
| Éxito | `#10B981` | Verde esmeralda - completado/verificado |
| Información | `#3B82F6` | Azul vibrante - aceptado |
| Advertencia | `#F59E0B` | Amarillo - pendiente |
| En Camino | `#F97316` | Naranja - en camino |
| En Servicio | `#8B5CF6` | Violeta - en servicio |
| Error | `#EF4444` | Rojo - rechazado/cancelado |
| Texto Principal | `#FFFFFF` | Blanco - títulos |
| Texto Secundario | `#9CA3AF` | Gris claro - descripciones |
| Borde | `#333333` | Gris medio - bordes |

### Reglas de Interfaz

- **Bordes:** Radio de 16px (`rounded-2xl`) en botones y tarjetas
- **Botones Principales:** Color `#D4AF37` con hover `#B8962E`
- **Botones Secundarios:** Fondo `#252525` con borde `#333333`
- **Sombra:** `shadow-lg` con opacidad reducida
- **Tipografía:** Inter (sans-serif moderna)
- **Formato de Moneda:** Pesos Colombianos (COP) - `$XX.XXX`
- **Formato de Hora:** 12 horas (10:00 AM)

---

## 2. Componentes Globales

### 2.1 Barra de Navegación (Web/Desktop)

```
+------------------------------------------------------+
| [Logo] BarberUber     Inicio | Buscar | Citas    [Avatar] |
+------------------------------------------------------+
```

### 2.2 Navegación Inferior (Mobile Tabbar)

```
+------------------------------------------------------+
|  [Home]  |  [Buscar]  |  [Citas]  |  [Perfil]  |
+------------------------------------------------------+
```

- Iconos: Inicio (casa), Buscar (lupa), Citas (calendario), Perfil (usuario)
- Fondo: `#1A1A1A` con `backdrop-blur-md`
- Icono activo: color `#D4AF37`
- Labels pequeños debajo de iconos

---

## 3. Especificación de Vistas

### A. Página de Inicio (HomePage)

**Ruta:** `/` o `/home`
**Mockup:** `01-home-page.jpeg`, `01-home-page-dark.jpeg`

**Estructura:**
```
+------------------------------------------------------+
| BarberUber                                         |
+------------------------------------------------------+
| Encuentra tu estilo                                |
| +----------------------------------------------+   |
| | [En local] [A domicilio]  (toggle switch)   |   |
| +----------------------------------------------+   |
| 🔍 ¿Dónde estás? - Bogotá, Colombia              |
+------------------------------------------------------+
| BARBEROS DESTACADOS                                |
| +------------------+  +------------------+        |
| | [Foto]          |  | [Foto]          |        |
| | ⭐4.5         |  | ⭐4.8         |        |
| | $45.000       |  | $40.000       |        |
| | 2km cerca     |  | 1.5km cerca   |        |
| | [Verificado]  |  | [Verificado]  |        |
| +------------------+  +------------------+        |
| +------------------+  +------------------+        |
| | [Foto]          |  | [Foto]          |        |
| | ⭐4.2         |  | ⭐4.9         |        |
| | $35.000       |  | $50.000       |        |
| | 3km cerca     |  | 0.5km cerca  |        |
| | [Verificado]  |  | [Verificado]  |        |
| +------------------+  +------------------+        |
+------------------------------------------------------+
|  [Inicio] [Buscar] [Citas] [Perfil]              |
+------------------------------------------------------+
```

**Componentes:**
- Logo "BarberUber" en texto dorado
- Hero con título "Encuentra tu estilo"
- Toggle switch con opciones "En local" / "A domicilio"
- Search bar de ubicación con ícono ubicador
- Grid de BarberCards (2 columnas)
- Bottom navigation

### B. Página de Lista de Barberos (BarberListPage)

**Ruta:** `/barbers` o `/search`
**Mockup:** `02-barber-list.jpeg`

**Estructura:**
```
+------------------------------------------------------+
| 🔍Buscar...       [Mapa] [Filtros]                  |
+------------------------------------------------------+
| Filtros: [Distancia] [Precio] [Rating]              |
+------------------------------------------------------+
| +------------------+  +------------------+        |
| | [Foto]          |  | [Foto]          |        |
| | ⭐4.5(32)     |  | ⭐4.8(56)      |        |
| | Cra 10 #20-30  |  | Calle 45 #10-15 |        |
| | $45.000       |  | $40.000       |        |
| | 1.5km          |  | 2.1km         |        |
| | [Local]        |  | [Domicilio]    |        |
| | [Verificado]  |  |               |        |
| +------------------+  +------------------+        |
+------------------------------------------------------+
```

**Filtros Disponibles:**
- Distancia (slider 1-10km)
- Precio rango ($XX.XXX - $XX.XXX)
- Rating mínimo (1-5 estrellas)

### C. Página de Perfil de Barbero (BarberPublicPage)

**Ruta:** `/barbers/:id`
**Mockup:** `03-barber-profile.jpeg`

**Estructura:**
```
+------------------------------------------------------+
| < Atrás                                           |
+------------------------------------------------------+
|           [Foto Principal Grande]                |
|                                                    |
|  Carlos Barbero                                   |
|  ⭐4.5 (128 reseñas)                               |
|  [KYC Verificado]            📍 1.5 km            |
|                                                    |
|  Servicios                                        |
|  +------------------------------------------+     |
|  | [✓] Corte clásico   $45.000  45min      |    |
|  | [ ] Barba         $25.000  30min       |    |
|  | [ ] Completo      $70.000  75min      |    |
|  +------------------------------------------+     |
|                                                    |
|  Horarios                                          |
|  L  M  X  J  V  S  D                             |
|  +------------------------------------------+     |
|  Lun-Vie: 9:00 AM - 7:00 PM                        |
|  Sab: 9:00 AM - 5:00 PM                          |
|  Dom: Cerrado                                      |
|  +------------------------------------------+     |
|                                                    |
|  [         Reservar Cita          ] (dorado)      |
+------------------------------------------------------+
```

### D. Flujo de Reserva (BookingPage)

**Paso 1 - Selección de Servicios:**
**Ruta:** `/booking/:barberId`
**Mockup:** `04-booking-services.jpeg`

```
+------------------------------------------------------+
| < Atrás                                           |
| Paso 1 de 3                                       |
+------------------------------------------------------+
| Selecciona los servicios                            |
| +------------------------------------------+     |
| | [✓] Corte clásico   $45.000  45min      |    |
| | [✓] Barba         $25.000  30min      |    |
| | [ ] Completo      $70.000  75min      |    |
| +------------------------------------------+     |
|                                                    |
| Total: $70.000 (75min)                            |
|                                                    |
| [           Continuar            ] (dorado)        |
+------------------------------------------------------+
```

**Paso 2 - Fecha y Hora:**
**Mockup:** `05-booking-date.jpeg`

```
+------------------------------------------------------+
| < Atrás                                           |
| Paso 2 de 3                                       |
+------------------------------------------------------+
| 📅 Vie 23                                        |
| +------------------------------------------+     |
| | 9:00 | 10:00 | 11:00 | 1:00 | 2:00 |   |
|  (Pills de horarios disponibles)                    |
| +------------------------------------------+     |
|                                                    |
| [           Continuar            ] (dorado)        |
+------------------------------------------------------+
```

### E. Página de Citas + Panel Owner (AppointmentsPage)

**Ruta:** `/appointments` o `/citas`
**Mockup:** `06-appointments-owner.jpeg`

**Característica especial:** Switch "Cliente" / "dueño" en la parte superior

**Modo Cliente:**
```
+------------------------------------------------------+
|  Mis Citas     [Cliente] [dueño]                     |
|  [Próximas] [Historial]                            |
+------------------------------------------------------+
|  +------------------------------------------+     |
|  | 🔵 Pendiente                              |    |
|  | [Foto] Carlos Barbero                     |    |
|  | Corte + Barba (70min)                   |    |
|  | Vie 23, 10:00 AM                       |    |
|  | [Cancelar]                              |    |
|  +------------------------------------------+     |
|  +------------------------------------------+     |
|  | 🟢 Aceptada                             |    |
|  | [Foto] Juan Estilo                      |    |
|  | Completo (75min)                       |    |
|  | Jue 22, 2:00 PM                      |    |
|  | [Completar]                             |    |
|  +------------------------------------------+     |
+------------------------------------------------------+
```

**Modo Owner (dueño):**
```
+------------------------------------------------------+
|  Panel Dueño     [Cliente] [dueño]                   |
|  [Citas] [Gestión]                                |
+------------------------------------------------------+
|  +------------------------------------------+     |
|  | 📅 Vie 23                               |    |
|  | +--------------------------------------+ |    |
|  | | 🟢 Aceptada  - 10:00 AM - Carlos B.  | |    |
|  | | [Completar]                         | |    |
|  | +--------------------------------------+ |    |
|  | | 🔵 Pendiente  - 11:00 AM - Juan P.  | |    |
|  | | [Aceptar] [Rechazar]                 | |    |
|  | +--------------------------------------+ |    |
|  | | 🟢 Aceptada  - 2:00 PM - María G.   | |    |
|  | | [Completar]                         | |    |
|  | +--------------------------------------+ |    |
|  +------------------------------------------+     |
+------------------------------------------------------+
```

**Estados y Colores:**

| Estado | Color | Etiqueta |
|--------|-------|---------|
| Pendiente | `#F59E0B` | Amarillo |
| Aceptada | `#3B82F6` | Azul |
| En camino | `#F97316` | Naranja |
| Llegando | `#F97316` | Naranja |
| En servicio | `#8B5CF6` | Violeta |
| Completada | `#10B981` | Verde |
| Cancelada | `#EF4444` | Rojo |
| Rechazada | `#EF4444` | Rojo |

### F. Mi Perfil + Panel Owner (ProfilePage)

**Ruta:** `/profile` o `/perfil`
**Mockup:** `07-profile-owner.jpeg`

**Característica especial:** Switch "Cliente" / "dueño" en la parte superior

**Modo Cliente:**
```
+------------------------------------------------------+
|  Mi Perfil     [Cliente] [dueño]                     |
+------------------------------------------------------+
|           [Avatar Grande]                          |
|                                                    |
|  Juan Pérez                                       |
|  juan@email.com                                   |
|  +57 300 123 4567                                 |
|                                                    |
|  ---------- MI CUENTA --------                      |
|  +------------------------------------------+     |
|  | Información de cuenta                     |    |
|  | Mi ubicación                            |    |
|  | Métodos de pago                          |    |
|  | Notificaciones                         |    |
|  +------------------------------------------+     |
|                                                    |
|  [      Quiero ser Barbero     ] (dorado)         |
|                                                    |
|  [Cerrar Sesión] (texto rojo)                      |
+------------------------------------------------------+
```

**Modo Owner (dueño):**
```
+------------------------------------------------------+
|  Mi Perfil     [Cliente] [dueño]                     |
+------------------------------------------------------+
|           [Avatar Grande]                          |
|                                                    |
|  Admin BarberUber                                  |
|  admin@barberuber.com                              |
|                                                    |
|  ESTADÍSTICAS                                     |
|  $1.250.000  Ganancias totales                    |
|  156        Citas completadas                      |
|  45        Barberos activos                        |
|                                                    |
|  ---------- MENÚ --------                          |
|  +------------------------------------------+     |
|  | Gestionar barberos                       |    |
|  | Todos los usuarios                      |    |
|  | Citas                                |    |
|  | Promociones                           |    |
|  | Reportes                             |    |
|  | Configuración                        |    |
|  +------------------------------------------+     |
|                                                    |
|  [Ajustes] [Cerrar Sesión]                        |
+------------------------------------------------------+
```

---

## 4. Componentes Reutilizables (UI Components)

### 4.1 BarberCard
```tsx
interface BarberCardProps {
  id: string;
  name: string;
  photo: string;
  rating: number;
  reviewCount: number;
  priceRange: string;  // "$45.000"
  distance: string;   // "2km cerca"
  isKycVerified: boolean;
  serviceType: 'local' | 'domicilio';
  onClick?: () => void;
}
```

### 4.2 ServiceChip
```tsx
interface ServiceChipProps {
  name: string;
  price: number;
  duration: number; // minutos
  isSelected: boolean;
  onSelect: () => void;
}
```

### 4.3 TimeSlot
```tsx
interface TimeSlotProps {
  time: string; // "10:00 AM"
  isAvailable: boolean;
  isSelected: boolean;
  onSelect: () => void;
}
```

### 4.4 StatusBadge
```tsx
interface StatusBadgeProps {
  status: 'pending' | 'accepted' | 'en_camino' | 'llegando' | 'en_servicio' | 'completed' | 'cancelled' | 'rejected';
}
```

### 4.5 RatingStars
```tsx
interface RatingStarsProps {
  rating: number; // 1-5
  reviewCount?: number;
  size?: 'sm' | 'md' | 'lg';
}
```

### 4.6 PrimaryButton
```tsx
interface PrimaryButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
}
```

### 4.7 ToggleSwitch
```tsx
interface ToggleSwitchProps {
  leftLabel: string;  // "En local"
  rightLabel: string; // "A domicilio"
  value: 'local' | 'domicilio';
  onChange: (value: 'local' | 'domicilio') => void;
}
```

### 4.8 RoleSwitch (Cliente / Dueño)
```tsx
interface RoleSwitchProps {
  value: 'cliente' | 'dueño';
  onChange: (value: 'cliente' | 'dueño') => void;
}
```

### 4.9 StatsCard
```tsx
interface StatsCardProps {
  value: string;      // "$1.250.000"
  label: string;       // "Ganancias totales"
  trend?: 'up' | 'down';
}
```

---

## 5. Dashboard del Owner (Dueño/Admin)

**Mockup:** `07-profile-owner.jpeg` (modo dueña)

### 5.1 Panel Principal (ProfilePage - Modo Owner)

```
+------------------------------------------------------+
|  Mi Perfil     [Cliente] [dueño]                     |
+------------------------------------------------------+
|           [Avatar Grande]                          |
|                                                    |
|  Admin BarberUber                                  |
|  admin@barberuber.com                              |
|                                                    |
|  ESTADÍSTICAS                                     |
|  $1.250.000  Ganancias totales                    |
|  156        Citas completadas                      |
|  45        Barberos activos                        |
|                                                    |
|  ---------- MENÚ --------                          |
|  +------------------------------------------+     |
|  | Gestionar barberos                       |    |
|  | Todos los usuarios                      |    |
|  | Citas                                |    |
|  | Promociones                           |    |
|  | Reportes                             |    |
|  | Configuración                        |    |
|  +------------------------------------------+     |
|                                                    |
|  [Ajustes] [Cerrar Sesión]                        |
+------------------------------------------------------+
```

### 5.2 Módulos del Owner

| Módulo | Descripción |
|--------|-------------|
| Gestionar barberos | Aprobar/rechazar KYC, activar/desactivar perfiles |
| Todos los usuarios | Lista de usuarios (clientes, barberos) |
| Citas | Vista general de todas las citas |
| Promociones | Crear cupones de descuento |
| Reportes | Ganancias, métricas, estadísticas |
| Configuración | Ajustes de la plataforma |

### 5.3 Flujo de Trabajo KYC (Owner)

```
+------------------------------------------------------+
|  Revisión KYC                                        |
+------------------------------------------------------+
|  +------------------------------------------+     |
|  | [Foto usuario] Juan Pérez               |    |
|  | Documento: CC 12345678                  |    |
|  | [DocumentoFrente.jpg] [DocumentoTras.jpg]|   |
|  | [Selfie.jpg]                            |    |
|  |                                         |    |
|  | [    Aprobar    ]  [    Rechazar    ]    |    |
|  +------------------------------------------+     |
+------------------------------------------------------+
```

### 5.4 Reportes (Owner)

```
+------------------------------------------------------+
|  Reportes                                           |
+------------------------------------------------------+
|  GRAFICAS                                           |
|  +------------------------------------------+     |
|  | ████████░░░░░░░ Ganancias semanal         |    |
|  | $450.000                                 |    |
|  +------------------------------------------+     |
|                                                    |
|  DETALLE                                           |
|  | 45 Barberos activos                      |    |
|  | 156 Citas este mes                      |    |
|  | $1.250.000 Ganancias total              |    |
|  | 15% Comisión por servicio              |    |
+------------------------------------------------------+
```

---

## 6. Consideraciones Técnicas

### 6.1 Tech Stack

| Capa | Tecnología |
|------|------------|
| Frontend Web | React + TypeScript + Vite |
| Estilos | TailwindCSS |
| Estado | React Query |
| Validaciones | Zod |
| Mobile | React Native + Expo (futuro) |

### 6.2 Responsive Breakpoints

| Dispositivo | Ancho | Columnas |
|------------|------|---------|
| Mobile | < 640px | 1 |
| Tablet | 640-1024px | 2 |
| Desktop | > 1024px | 3-4 |

### 6.3 Archivos de Componentes Existentes

- `frontend/src/components/ui/Button.tsx`
- `frontend/src/components/ui/Card.tsx`
- `frontend/src/components/ui/Input.tsx`
- `frontend/src/components/ui/Modal.tsx`
- `frontend/src/components/ui/ConfirmModal.tsx`

### 6.4 Páginas Existentes

- `frontend/src/pages/HomePage.tsx`
- `frontend/src/pages/BarberPublicPage.tsx`
- `frontend/src/pages/BarberManagePage.tsx`
- `frontend/src/pages/BookingPage.tsx`
- `frontend/src/pages/AppointmentsPage.tsx`
- `frontend/src/pages/ProfilePage.tsx`

---

## 7. Notas para Desarrolladores

1. **Seguir los mockups**: Todas las páginas deben parecerse a las imágenes en `/frontend/src/public/UI-UX/`

2. **Colores exactos**: Usar `#D4AF37` para acentos dorados, NO `#F59E0B`

3. **Bottom navigation**: Implementar en todas las páginas móviles

4. **Badges de estado**: Usar colores específicos por estado

5. **Role Switch (Cliente/dueño)**: 
   - Las vistas 6 y 7 tienen un switch para cambiar entre modo cliente y modo owner
   - Cuando `role === 'admin'`, mostrar automáticamente en modo owner
   - Guardar preferencia en localStorage

6. **Formatos**:
   - Peso colombiano: `$XX.XXX`
   - Hora 12h: `10:00 AM`
   - Distancia: `2km cerca`

7. **KYC Verificado**: Mostrar badge verde cuando `kyc_status === 'approved'`

8. **Módulos Owner**: Incluir gestión KYC, reportes, promociones en el panel admin