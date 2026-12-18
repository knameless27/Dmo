# LUMII — Visión de Producto

**Repositorios:** `Lumii-back` (Laravel 12, PHP 8.4, PostgreSQL) y `Lumii` (Vue 3, Vue CLI 5).  
**Estado:** desarrollo en QA aislado validado con PostgreSQL. No aprobado para piloto ni producción.

---

## 1. Qué es LUMII

LUMII es una plataforma SaaS multi-tenant orientada a pequeños negocios, con el primer producto comercial **LUMII Ortho** dirigido a clínicas de ortodoncia.

- **Multi-tenant:** cada clínica (negocio) opera isolada; los datos pertenecen exclusivamente al negocio correspondiente.
- **Arquitectura:** monolito modular. Backend Laravel + API REST (Sanctum); frontend Vue 3 SPA consumiendo la API.
- **Motor de datos:** PostgreSQL (validado en QA aislado). El `docker-compose.yml` raíz fue ajustado a PostgreSQL pero no desplegado.
- **Autenticación:** Sanctum bearer tokens (estado actual: token en cookie JS-legible + localStorage — riesgo de seguridad pendiente de endurecer).

---

## 2. Objetivo del producto

Permitir a pequeñas clínicas administrar su operación: pacientes, profesionales, servicios, agenda/citas, tratamientos y controles, pagos administrativos, con aislamiento por negocio y control de accesos basado en roles (RBAC).

No es un sistema de historias clínicas (EMR) ni toma decisiones clínicas. Esa separación se mantiene intencionalmente.

---

## 3. Módulos existentes y su estado

| Módulo | Estado real | Evidencia |
|--------|-------------|-----------|
| Core: usuarios, negocios, membresías, RBAC | Implementado y validado en QA aislado | `docs/audit/feature-inventory.md`; `tests/Feature/AuthTest.php`, `TenantIsolationTest.php`, `AuthorizationTest.php` |
| Ortho: Pacientes | Implementado y validado (CRUD, balance, historial) | `PatientTest.php`; Playwright patient flow |
| Ortho: Profesionales y Servicios | Implementado y validado (CRUD, disponibilidad, asociaciones) | `ProfessionalServiceTest.php`; Playwright |
| Ortho: Agenda / Citas | Implementado y validado (CRUD, transiciones, concurrencia) | `AgendaAppointmentsTest.php`; concurrency scripts; Playwright agenda |
| Ortho: Tratamientos y controles | Implementación parcial (administrativo, no clínico) | `TreatmentTest.php` |
| Ortho: Pagos | Implementación parcial (sin métodos de pago, sin reportes financieros) | `PaymentController` sin pruebas dedicadas |
| Ortho: Encuentros Clínicos / Office Visits | No implementado (diseñado en `docs/product/clinical-encounters.md`) | LUMII-900..LUMII-904 |
| Ortho: Catálogo de Procedimientos | No implementado (diseñado en `docs/product/procedures-catalog.md`) | LUMII-905..LUMII-908 |
| Ortho: Consentimientos Informados | No implementado (diseñado en `docs/product/informed-consent.md`) | LUMII-909..LUMII-914 |
| Dashboard | Implementación parcial (solo nombre de usuario) | `DashboardController` stub; `DashboardSuperAdminController` defectuoso |
| Notificaciones / integraciones | No implementado (solo configuración de correo) | `config/mail.php` |
| Suscripciones / pricing | No implementado | Sin modelo ni rutas |

---

## 4. Módulos pendientes (no asumen existencia)

- Historial clínico electrónico (EMR) — explícitamente fuera de alcance por ahora.
- Suscripciones y facturación recurrente.
- Integraciones con proveedores externos (pagos, WhatsApp, email).
- Página pública de cada clínica.
- Dashboard real con métricas y visualizaciones.
- Sistema de logs para SuperAdmin.

---

## 5. Responsabilidades: frontend vs backend

### Backend (`Lumii-back`)
- API REST bajo `routes/api.php` con middleware `auth:sanctum` y `business.context`.
- Resolución del negocio activo vía cabecera `X-Business-ID` (`ResolveBusinessContext`).
- Autorización mediante políticas (`app/Policies`) y matriz `BusinessAuthorization`.
- Modelos con scope `forBusiness($businessId)` para aislamiento tenant.
- Servicios de dominio: `AppointmentService`, `TreatmentService`, `TreatmentControlService`.
- Migraciones y seeders en `database/`.
- No implementa lógica de presentación; devuelve JSON.

### Frontend (`Lumii`)
- SPA Vue 3 con Vue Router, Pinia, Axios, VeeValidate, FullCalendar.
- Almacena token en cookie (`httpOnly: false`) y `user_data` en `localStorage`.
- Envía `Authorization: Bearer` y `X-Business-ID` en cada petición API (`src/api/index.js`).
- Guard de navegación `requiresAuth` basado solo en presencia de token (`src/router/main.js`).
- No implementa lógica de negocio; consume y presenta datos del backend.

---

## 6. Dependencias entre tareas

Ver `docs/product/master-backlog.md` y `docs/audit/roadmap.md`. Dependencias críticas:

- LUMII-001 (motor de BD) → LUMII-002 (CI PostgreSQL), LUMII-702 (imagen con pdo_pgsql).
- LUMII-004 (auth) → LUMII-307 (errores frontend), LUMII-404 (logs SuperAdmin).
- LUMII-003 (alcance paquete simple) → LUMII-602 (planes comerciales).
- LUMII-501 (ADR modularidad) → LUMII-405 (desacoplar agenda).
- LUMII-301 (design system) → LUMII-302..LUMII-311 (componentes y vistas).

---

## 7. Decisiones arquitectónicas ya tomadas

1. Monolito modular (no microservices todavía).
2. Backend y frontend en repositorios separados, misma visión de producto.
3. PostgreSQL como motor validado; MySQL solo como referencia histórica (`.env.mysql.example`).
4. Tenant resuelto por cabecera `X-Business-ID` validada contra membresía activa.
5. Usuarios globales separados de pacientes/profesionales de Ortho.
6. RBAC por membresía (rol por negocio), no por rol global.
7. No registros públicos de usuarios (requerimiento nuevo LUMII-401).
8. Cuenta inicial SuperAdmin vía seeder idempotente con contraseña por variable de entorno (requerimiento nuevo LUMII-402).
9. Módulos clínicos (Office Visits, Procedimientos, Consentimientos) como dominios separados del módulo de agenda; desacoplamiento intencional (ADR pendiente LUMII-915).
10. Consentimientos informados como núcleo funcional del producto, no característica exclusiva del plan IA (requerimiento LUMII-918).

---

## 8. Qué falta para llegar a…

### Producto comercial (paquete simple)
- Alcance acordado con el primer cliente (no definido aún).
- Auth endurecida: HttpOnly cookies, CSRF, cambio de contraseña, reset de contraseña.
- Rate limits por tenant en endpoints mutantes.
- Eliminar registro público; alta solo administrativa.
- Eliminar código muerto/roto.
- Frontend: manejo de errores comprensible, 403, estados de carga/error.
- CI validado con PostgreSQL.

### Piloto
- Todo lo del producto comercial + pruebas E2E completas en una invocación.
- Backups y restore probados.
- Staging con TLS.
- Auditoría de dependencias en CI.
- Sin vulnerabilidades críticas sin justificar.

### Producción
- Todo lo del piloto + CD, secretos gestionados, monitoreo, logs centralizados, escalabilidad multi-nodo, pruebas de carga, restore drill documentado.

---

## 9. Documentos relacionados

- `docs/audit/executive-summary.md` — diagnóstico de auditoría.
- `docs/audit/roadmap.md` — roadmap técnico con IDs y criterios de aceptación.
- `docs/audit/known-issues.md` — problemas conocidos y deuda técnica.
- `docs/product/master-backlog.md` — backlog unificado.
- `docs/product/architecture-decisions.md` — ADRs.
- `docs/product/commercial-plans.md` — planes y pricing.
- `docs/product/security-requirements.md` — requisitos de seguridad.
- `docs/product/clinical-encounters.md` — diseño del módulo Office Visits.
- `docs/product/informed-consent.md` — diseño del módulo de consentimientos informados.
- `docs/product/procedures-catalog.md` — diseño del catálogo de procedimientos.

---

**Confirmación:** este documento no modifica código funcional, no ejecuta migraciones, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.
