# LUMII — Decisiones de Arquitectura (ADR)

**Repositorios:** `Lumii-back` y `Lumii`.  
**Estado:** planificación y documentación; no se modifica código durante esta fase.

### Decisión vigente: onboarding y contexto de clínica

La creación de la primera clínica y la membresía Owner es atómica. El guard Vue valida la selección usando `GET /api/businesses` antes de cargar rutas tenant-scoped. Los roles de clínica viven en `business_user.role`; la matriz visible proviene de `BusinessAuthorization`. `PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION` identifica la edición general temporal a todo miembro activo.

---

## 1. Arquitectura actual (estado real)

- **Monolito modular:** backend Laravel 12 + API REST (Sanctum) en un solo repositorio `Lumii-back`; frontend Vue 3 SPA en `Lumii`.
- **Base de datos:** PostgreSQL validado en QA aislado; el `docker-compose.yml` raíz fue ajustado a PostgreSQL (puerto 5433 host / 5432 interno) pero no desplegado.
- **Multi-tenancy:** cabecera `X-Business-ID` resuelta por `ResolveBusinessContext`; validada contra membresía activa del usuario. Modelos con scope `forBusiness($businessId)`.
- **Autenticación:** Sanctum bearer tokens (estado actual: cookie `httpOnly: false` + `localStorage` — riesgo de seguridad pendiente).
- **Autorización:** Spatie Permission + matriz propia `BusinessAuthorization` por rol de membresía (no por rol global).
- **Usuarios globales vs Ortho:** usuarios de auth separados de pacientes/profesionales de Ortho.
- **Servicios de dominio:** `AppointmentService`, `TreatmentService`, `TreatmentControlService`, `TreatmentAppointmentSync`.
- **Módulos clínicos planeados (no implementados):** Office Visits / Clinical Encounters, Catálogo de Procedimientos, Consentimientos Informados. Diseñados en `docs/product/clinical-encounters.md`, `docs/product/procedures-catalog.md`, `docs/product/informed-consent.md`.

---

## 2. Decisiones tomadas (arquitectura vigente)

| # | Decisión | Contexto | Estado |
|---|----------|----------|--------|
| ADR-001 | Monolito modular (no microservices todavía) | Permitir evolución sin complejidad distribuida prematura | Vigente |
| ADR-002 | Backend y frontend en repositorios separados, misma visión de producto | Equipos pueden trabajar de forma independiente | Vigente |
| ADR-003 | PostgreSQL como motor validado; MyQL solo referencia histórica | QA aislado pasó con PostgreSQL | Vigente |
| ADR-004 | Tenant por cabecera `X-Business-ID` + membresía activa | Aislamiento por negocio sin aceptar `business_id` del cliente como autoridad | Vigente |
| ADR-005 | Usuarios globales separados de pacientes/profesionales de Ortho | Modelo de dominio claro | Vigente |
| ADR-006 | RBAC por membresía (rol por negocio), no rol global | Un usuario puede tener distinto rol en cada negocio | Vigente |
| ADR-007 | No registros públicos de usuarios | Alta solo administrativa autorizada | Pendiente de implementar (LUMII-401) |
| ADR-008 | Cuenta inicial SuperAdmin vía seeder idempotente, contraseña por env | Bootstrap controlado sin credenciales hardcodeadas | Pendiente de implementar (LUMII-402) |
| ADR-009 | Módulos clínicos (Office Visits, Procedures, Consent) como dominios separados de Agenda | Desacoplamiento intencional; un encuentro no requiere cita previa | Pendiente de implementar (LUMII-915) |
| ADR-010 | Consentimientos informados como núcleo funcional, no exclusivo del plan IA | Los consentimientos están disponibles en el plan Básico | Pendiente de implementar (LUMII-918) |

---

## 3. Decisiones en evaluación (requieren confirmación)

| # | Decisión | Opciones | Pendiente de |
|---|----------|----------|--------------|
| ADR-010 | Motor de BD definitivo para producción | PostgreSQL (validado en QA) | Confirmar que no hay datos MySQL que migrar |
| ADR-011 | Gestor de paquetes oficial frontend | npm | Decidido: npm y `package-lock.json`; instalaciones reproducibles con `npm ci` |
| ADR-012 | Cliente HTTP frontend | Mantener Axios | Se conserva el cliente existente; la capa común centraliza encabezados y errores |
| ADR-013 | Librería de gráficos | PrimeVue integrado vs ApexCharts/ECharts separada | Evaluar tamaño y necesidades |
| ADR-014 | Proveedor de notificaciones (email/WhatsApp) | Por definir | No inventar integraciones que no existen |
| ADR-015 | Proveedor de pagos para planes superiores | Por definir | No implementar cobros recurrentes aún |
| ADR-016 | Tipo de firma para consentimientos (v1) | Manuscrita capturada (canvas) vs firma electrónica avanzada con proveedor externo | v1 = firma manuscrita; no afirmar cumplimiento legal sin validación |
| ADR-017 | Alcance del catálogo de procedimientos | Catálogo base semilla vs personalización total por clínica | Personalización por clínica sin catálogo base predefinido |

---

## 4. Desacoplamiento de módulos (arquitectura extensible)

**Objetivo:** los módulos deben poder extraerse como paquetes independientes en el futuro sin reescribir el sistema. Prioridad especial: módulo de agenda.

**Principios:**
- Límites de dominio claros por módulo.
- Separar controladores, casos de uso, servicios, modelos y persistencia.
- Contratos (interfaces) para comunicación entre módulos.
- Evitar consultas y dependencias directas entre módulos cuando se puedan sustituir por interfaces o servicios.
- Mantener aislamiento por negocio (`business_id`).
- No introducir complejidad distribuida prematuramente (no microservices todavía).
- Frontend: separar módulo de agenda de componentes globales; evitar imports circulares.

**Estructura propuesta para agenda (pendiente de implementar):**
```
app/
  Modules/
    Appointment/
      Domain/          Entidades, value objects, casos de uso
      Application/     Servicios de aplicación, contratos
      Infrastructure/  Repositorios Eloquent, migraciones
      Interfaces/      Contratos de comunicación con otros módulos
      Controllers/     Controladores HTTP
      Policies/        Autorización
```

**Extracción futura:** cuando un módulo madure, puede convertirse en paquete Composer (backend) o paquete npm (frontend) sin romper el monolito.

---

## 5. Decisiones de frontend

| # | Decisión | Estado |
|---|----------|--------|
| FE-001 | Design system con tokens (color, tipografía, espaciado, bordes) | Base implementada en `src/styles/main.css`; migración de vistas pendiente |
| FE-002 | Componentes Vue propios con tokens; sin añadir Tailwind/PrimeVue en esta etapa | Evaluado; continuar con componentes existentes y evitar peso/dependencias adicionales |
| FE-003 | Español como idioma activo; formatos Latam/Colombia | Implementado parcialmente; revisar textos restantes y formatos |
| FE-004 | Mobile-first transversal | Navegación, acceso y vistas de tratamientos adaptados; revisión del resto pendiente |
| FE-005 | Manejo centralizado de errores comprensibles | Implementado en cliente API para las vistas que consumen `userMessage`; cobertura pendiente |
| FE-006 | Página pública de clínica separada de app administrativa | Pendiente (LUMII-309) |
| FE-007 | Componente de firma manuscrita (canvas/táctil/mouse) para consentimientos | Pendiente (LUMII-913) |
| FE-008 | Módulo Office Visits separado de componentes de agenda | Pendiente (LUMII-903) |

---

## 6. Decisiones de backend

| # | Decisión | Estado |
|---|----------|--------|
| BE-001 | Registro público deshabilitado; alta solo administrativa | Pendiente (LUMII-401) |
| BE-002 | Seeder SuperAdmin idempotente con contraseña por env | Pendiente (LUMII-402) |
| BE-003 | Logs solo SuperAdmin; sin secretos en logs | Pendiente (LUMII-404) |
| BE-004 | Desacoplar agenda con límites de dominio | Pendiente (LUMII-405) |
| BE-005 | Entidades y reglas de pricing/planes (3 niveles) | Pendiente (LUMII-406) |
| BE-006 | Endpoints públicos para página pública de clínica | Pendiente (LUMII-407) |
| BE-007 | Modelo y endpoints de Office Visits / Clinical Encounters | Pendiente (LUMII-900, LUMII-901) |
| BE-008 | Modelo y endpoints de catálogo de procedimientos | Pendiente (LUMII-905) |
| BE-009 | Reglas de consentimiento por procedimiento (backend) | Pendiente (LUMII-906) |
| BE-010 | Modelo y endpoints de plantillas de consentimiento | Pendiente (LUMII-909) |
| BE-011 | Modelo y endpoints de consentimiento firmado (evidencia inmutable) | Pendiente (LUMII-910) |
| BE-012 | Validación de consentimiento obligatorio antes de completar encuentro | Pendiente (LUMII-911) |

---

## 7. Decisiones NO tomadas (intencionalmente)

- No se implementan microservicios todavía.
- No se implementan suscripciones/facturación recurrente todavía.
- No se implementa EMR/historias clínicas todavía (separar administrativo de clínico).
- No se implementan cobros recurrentes ni proveedores de pagos terceros todavía.
- No se declara nada como producción si solo fue probado en desarrollo aislado.

---

**Confirmación:** este documento no modifica código funcional, no ejecuta migraciones, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.
