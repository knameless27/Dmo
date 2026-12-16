# DMO — Criterios de Aceptación

**Repositorios:** `Dmo-back` y `Dmo`.  
**Estado:** criterios de planificación para validar cada tarea del backlog.

---

## 1. Cómo leer este documento

Cada criterio está vinculado a un ID de tarea del `master-backlog.md`. Un criterio se considera cumplido solo cuando existe evidencia verificable (prueba, documento, reporte QA, build exitoso). No se declara cumplido por el mero hecho de que exista código.

---

## 2. Bloque P0 — Seguridad e integridad

### DMO-001 — Reconciliar motor de base de datos y compose
- `docker compose config --quiet` válido.
- Backend se conecta a `database:5432` con `DB_CONNECTION=pgsql`.
- Puerto host no conflictivo (5433 si hay otro Postgres en 5432).
- Volumen MySQL `dmo-mysql` no reutilizado sin reconciliar esquema.

### DMO-701 — Compose raíz a PostgreSQL con puerto no conflictivo
- Mismo criterio que DMO-001 (compose raíz ajustado).

### DMO-702 — Reconstruir imagen backend con pdo_pgsql
- `php -m` dentro del contenedor incluye `pdo_pgsql`.
- `php artisan migrate --seed --force` ejecuta contra PostgreSQL.

### DMO-201 — Auditar vulnerabilidades críticas y altas
- Informe de vulnerabilidades con severidad por dependencia.
- Ninguna vulnerabilidad crítica sin justificación documentada.

### DMO-202 — Actualizar paquetes vulnerables
- Todas las pruebas backend y frontend pasan tras actualización.
- Lockfiles actualizados y commit-ready (sin hacer commit en esta fase).

### DMO-401 — Deshabilitar registro público de usuarios
- Endpoints públicos de registro devuelven 404 o 403.
- No existen endpoints alternativos públicos de registro.
- Frontend no muestra formulario de registro.

### DMO-402 — Usuario inicial SuperAdmin vía seeder idempotente
- Seeder idempotente (puede correr varias veces sin duplicar).
- Contraseña provista por variable de entorno, nunca hardcodeada.
- Rol SuperAdmin asignado.
- No sobrescribe contraseñas de cuentas existentes.
- Cambio de contraseña obligatorio en primer acceso.
- Documentado para desarrollo y producción.

---

## 3. Bloque P1 — Estabilización y UX

### DMO-002 — CI validado con PostgreSQL
- CI ejecuta PHPUnit contra PostgreSQL (`phpunit.postgresql.xml`, `dmo_test`).
- Frontend lint y build pasan en CI.
- `composer audit --no-dev` y `npm audit --omit=dev` en CI.

### DMO-003 — Definir y documentar alcance paquete simple
- Documento de alcance aceptado por producto/cliente.
- Alcance mapeado a estados de funcionalidad del `feature-inventory.md`.

### DMO-004 — Endurecer autenticación y sesión
- Tokens no legibles por JS (`HttpOnly`).
- Logout revoca tokens.
- 401/403 manejados en frontend.
- Contraseñas hasheadas nativamente (sin Base64).

### DMO-004b — Rate limits por tenant en endpoints mutantes
- Endpoints mutantes con límite específico por negocio/usuario.
- Límite de auth aislado del límite de API general.
- Pruebas que disparan 429 en ráfaga de peticiones mutantes.

### DMO-005 — Eliminar código muerto y roto
- `DashboardSuperAdminController` eliminado o aislado (no referencias a modelos inexistentes).
- `Appointment_State/AppointmentStateController.php` eliminado o corregido.
- Controladores sin rutas (`PermissionController`, `RoleController`, `UserController`) eliminados o documentados como inactivos.
- Ruta de prueba de regresión confirma que endpoints removidos no están expuestos.

### DMO-006 — Gaps frontend: 403, selector de negocio, modales
- 403 manejado en API client y router.
- Selector de negocio funcional con invalidación de caché.
- Modales scrollables en viewports estrechos.
- Sin errores de consola en pruebas E2E.

### DMO-007 — Suite E2E completa en una invocación
- Suite Playwright completa pasa en una sola ejecución de CI.
- Identidades/cache aisladas por escenario para no superar `throttle:api`.
- No se reducen límites de producción para ocultar el problema.

### DMO-203 — Evaluar migración de Axios a ofetch / cliente HTTP moderno
- Decisión documentada (adoptar o mantener Axios).
- Si se migra, todas las llamadas API funcionan y pruebas E2E pasan.

### DMO-204 — Evaluar pnpm como gestor de paquetes frontend
- Decisión documentada con justificación (compatibilidad, mantenimiento, seguridad).
- Si se adopta, `pnpm-lock.yaml` reproducible y `pnpm install` funciona.

### DMO-205 — Un único gestor de paquetes oficial por proyecto
- Documentado en README de cada repositorio.
- Un solo lockfile por proyecto.

### DMO-206 — Lockfiles reproducibles
- `package-lock.json` / `composer.lock` / `pnpm-lock.yaml` presentes.
- CI instala con lockfile (`npm ci`, `composer install`).

### DMO-207 — Eliminar dependencias obsoletas o sin uso
- Build y pruebas pasan tras eliminación.
- No quedan librerías visuales compitiendo entre sí.

### DMO-208 — Auditorías de dependencias en CI
- CI ejecuta `composer audit` y `npm audit` (o equivalente).
- Vulnerabilidades críticas/altas fallan el build de CI.

### DMO-209 — Documentar vulnerabilidades no corregibles
- Registro de vulnerabilidades conocidas con justificación, riesgo y mitigación.

### DMO-301 — Design system y tokens de diseño
- Tokens de color, tipografía, espaciado, bordes definidos.
- Componentes usan tokens.
- Guía de estilos documentada.

### DMO-302 — Componentes visuales compartidos
- Un solo sistema UI (no múltiples librerías visuales).
- Componentes: inputs, selects, autocomplete, date pickers, time pickers, modales, dialogs, dropdowns, tabs, toasts, tooltips, data tables, paginación, formularios, validaciones, carga, confirmación.
- Formularios intuitivos (no excesivamente densos).

### DMO-303 — Evaluar Tailwind CSS + PrimeVue con Vue CLI
- Decisión documentada sobre compatibilidad estable con Vue CLI 5.
- Si se adopta, build y lint pasan.
- No se instalan varias librerías visuales competidoras.

### DMO-304 — Layout principal, navegación y sidebar responsive
- Layout responsive móvil y desktop.
- Navegación móvil usable con una mano.

### DMO-305 — Estados de carga, error, vacío y éxito
- Cada vista maneja loading, error, empty, success de forma consistente.

### DMO-306 — Simplificación de internacionalización
- Solo español activo; formatos para Latinoamérica/Colombia.
- Sin referencias a Canadá, inglés o francés en UI.
- Retiros documentados.

### DMO-307 — Manejo centralizado de errores comprensibles
- Errores 409, 401, 403 traducidos a mensajes claros (ej. "Este horario ya está reservado").
- Validación de errores junto a campos correspondientes.
- Diferenciación entre conexión, validación, autorización e internos.
- Detalles técnicos solo en logs.

### DMO-308 — Estrategia mobile-first transversal
- Pruebas visuales y funcionales móviles (390×844) y desktop.
- Navegación una mano, áreas táctiles adecuadas, tablas adaptadas, sin scroll horizontal.
- Rendimiento aceptable en gama media.

### DMO-404 — Sistema de logs para SuperAdmin
- Endpoints de logs protegidos por backend (solo SuperAdmin).
- Frontend sección de logs con filtros (fecha, usuario, negocio, tipo, severidad), paginación, búsqueda.
- Logs sin contraseñas, tokens, secretos ni clínica innecesaria.
- Registro de accesos al módulo de logs.
- Diferenciación logs técnicos vs auditoría documentada.

### DMO-501 — ADR: desacoplamiento de módulos y extracción futura
- ADRs aprobados con límites de dominio, contratos, interfaces.
- Agenda identificada como módulo piloto de extracción futura.
- No microservicios todavía.

### DMO-502 — Separar lógica de negocio, presentación y acceso a datos (frontend)
- Agenda separada de componentes globales.
- Sin dependencias directas innecesarias con pacientes/profesionales/servicios.
- Sin imports circulares.

### DMO-503 — Matriz funcionalidad ↔ tareas frontend/backend
- Matriz completa en `master-backlog.md`.
- Agente de un solo repositorio entiende su alcance sin pérdida de contexto.

### DMO-601 — Documentar visión de producto DMO
- Visión leída por agente de un solo repo sin pérdida de contexto.
- Responsabilidades frontend/backend claras.

### DMO-603 — Definir alcance paquete comercial simple
- Alcance aceptado con cliente (no inventado).

### DMO-801 — Pruebas visuales y funcionales móviles y desktop
- Suite E2E pasa en móvil y desktop.
- Business-switch y cache invalidation verificados.

### DMO-802 — Pruebas de seguridad y autorización
- Pruebas IDOR, tenant isolation, RBAC, rate limits, logs SuperAdmin, errores.
- Cobertura de endpoints mutantes.

---

## 4. Bloque P2 — Comercial y avanzado

### DMO-008 — Módulo de pagos completo
- Métodos de pago enumerados.
- Reembolsos/reversiones.
- Reportes de ingresos.
- Precisión decimal preservada.
- Pruebas de integridad financiera.

### DMO-009 — Dashboard y reportes reales
- Métricas reales desde backend (pacientes, citas, ingresos, actividad, tratamientos).
- Sin referencias a modelos inexistentes (`Facility`, `Office_visit`).
- Pruebas de métricas.

### DMO-010 — Notificaciones e integraciones
- Proveedor de email y WhatsApp definido (o documento de decisión).
- Plantillas de notificación.
- Recordatorios de citas.
- Webhooks documentados.

### DMO-011 — Múltiples negocios por usuario + cambio de negocio
- Usuario puede listar y cambiar negocio activo.
- Caché invalidado al cambiar de negocio.
- API impone nuevo contexto.

### DMO-309 — Página pública de cada clínica
- URL pública identificable por clínica.
- Responsive y SEO básico.
- Datos solo del negocio correspondiente.
- Separación presentación pública vs app administrativa.
- Endpoints backend para datos públicos (nombre, logo, servicios, profesionales, contacto, dirección, horarios).

### DMO-310 — Librería de gráficos y visualizaciones
- Decisión PrimeVue vs ApexCharts/ECharts documentada.
- Gráficos limpios, responsive, legibles en pantallas pequeñas.
- Datos del backend con aislamiento por negocio.

### DMO-311 — Dashboards con métricas reales
- Indicadores de ingresos, evolución pacientes, actividad clínica, tratamientos.
- Datos reales, no estáticos.

### DMO-406 — Entidades y reglas de pricing y planes
- Tres planes definidos: Básico, Interoperabilidad, Asistente IA.
- Entidades: plan, funcionalidad, límite, suscripción.
- Validación de funcionalidades en backend (no solo frontend).
- Distinción disponible / planificado / futuro.
- Sin cobros recurrentes aún.

### DMO-407 — Endpoints para página pública de clínica
- Endpoints públicos filtran solo datos autorizados.
- Tenant-scoped.
- Pruebas de tenant isolation en endpoints públicos.

---

## 5. Bloque P3 — Escala e infraestructura

### DMO-012 — Cobertura de pruebas y gate de coverage
- Gate de coverage configurado en CI.
- Cobertura reportada.

### DMO-013 — Prueba de concurrencia multi-nodo
- Script de concurrencia ejecutado en >1 nodo.
- Sin doble confirmación mismo profesional/hora.

### DMO-014 — Backups automatizados y restore drill
- Backups programados.
- Restore drill documentado y probado.
- Producción con `DB_SSLMODE=verify-full` (no `disable` de QA).

### DMO-703 — CD / despliegue a staging y producción
- Staging desplegado.
- TLS en producción.
- Secretos gestionados.

### DMO-803 — Gate de cobertura en CI
- CI mide y reporta cobertura; umbral definido.

---

## 6. Bloque P0-P2 — Encuentros Clínicos, Procedimientos y Consentimientos

### DMO-900 — Backend: modelo y migración de Office Visits / Clinical Encounters
- Modelo `Encounter` con `business_id`, `patient_id`, `professional_id`, `encounter_date`, `reason`, `status`, `clinical_notes`.
- Migración válida contra PostgreSQL.
- Aislamiento por `business_id` en todas las consultas (scope `forBusiness`).
- Relación opcional con cita (agenda); un encuentro puede existir sin cita.

### DMO-901 — Backend: controladores y endpoints de Office Visits
- Endpoints: `GET/POST/PATCH/DELETE /api/encounters` protegidos por `auth:sanctum` y `business.context`.
- Validación de entrada en todos los endpoints.
- Endpoint de listado con filtros por paciente, profesional, fecha, estado.

### DMO-902 — Backend: policies y autorización para Office Visits
- Policies para encuentros por rol (owner, admin, professional, receptionist).
- IDOR bloqueado: ningún endpoint permite acceder a encuentro de otro negocio.
- Pruebas de autorización por rol.

### DMO-903 — Frontend: módulo Office Visits (vistas y componentes)
- Vistas de creación, edición, listado y detalle de encuentros.
- Estados loading/error/vacío/success en todas las vistas.
- Responsive móvil y desktop.

### DMO-904 — Frontend: servicios API para Office Visits
- Servicios Axios para consumir endpoints de encuentros.
- Manejo centralizado de errores 401/403/409.

### DMO-905 — Backend: catálogo de procedimientos
- Modelo `Procedure` con `business_id`, `name`, `category`, `description`, `active`, `estimated_duration`.
- Reglas de consentimiento en backend (no hardcodeadas en frontend).
- Aislamiento por `business_id`.

### DMO-906 — Backend: reglas de consentimiento por procedimiento
- Relación configurable entre procedimientos, tratamientos, medicamentos y consentimientos.
- Backend determina qué consentimientos son requeridos para un procedimiento.

### DMO-907 — Frontend: catálogo de procedimientos
- Vistas para crear, editar, activar/desactivar procedimientos por negocio.
- Catálogo filtrado por negocio activo.

### DMO-908 — Frontend: selección de procedimientos en encuentro
- Al seleccionar un procedimiento, el sistema muestra los consentimientos requeridos.
- Integración con módulo de consentimientos.

### DMO-909 — Backend: plantillas de consentimiento
- Modelo `ConsentTemplate` con versionado, `content`, `version`, `active`.
- Modificación crea nueva versión; versiones anteriores inmutables.
- Configurable por negocio.

### DMO-910 — Backend: registro de consentimiento firmado
- Modelo `SignedConsent` con `content_snapshot`, `template_version`, `signature_data`, `signed_at`, `status`.
- Snapshot inmutable tras la firma.
- Estados: pendiente, aceptado, rechazado, revocado.

### DMO-911 — Backend: validación de consentimiento requerido
- Backend rechaza completar encuentro con consentimientos obligatorios pendientes.
- Validación antes de marcar procedimiento como realizado.

### DMO-912 — Frontend: módulo de consentimientos
- Vistas para gestionar plantillas, revisar documentos y firmar consentimientos.
- Vistas móviles y desktop.

### DMO-913 — Frontend: componente de firma manuscrita
- Componente de firma capturado en pantalla (canvas/táctil/mouse).
- Funcional desde móvil, tablet y computador.
- No afirmar firma digital certificada sin proveedor.

### DMO-914 — Frontend: estados de consentimientos
- Listado por estado: pendiente, aceptado, rechazado, revocado.
- Visibilidad de consentimientos de un paciente.

### DMO-915 — ADR: desacoplamiento de módulos clínicos
- ADRs aprobados con límites de dominio para Office Visits, Procedures, Consent.
- Módulos extraíbles sin reescribir el sistema.
- No acoplamiento prematuro con agenda.

### DMO-916 — Requisitos de seguridad para consentimientos
- Documentos no en rutas públicas; URLs con token temporal.
- Auditoría de acceso y modificación de consentimientos.
- No registrar información clínica en logs técnicos.
- Política de retención documentada.

### DMO-917 — Pruebas de seguridad para Office Visits y Consentimientos
- Pruebas de IDOR y tenant isolation para endpoints de encuentros y consentimientos.
- Pruebas de integridad documental (snapshots inmutables).
- Pruebas de validación de consentimiento obligatorio.

### DMO-918 — Actualizar planes comerciales
- Tres planes actualizados con encuentros clínicos, procedimientos y consentimientos en el plan Básico.
- No exclusivos del plan Asistente IA.

---

## 7. FUTURO — Sin necesidad inmediata

### DMO-100..DMO-104
- No se declaran criterios de aceptación todavía; son ideas para evolución futura (EMR, suscripciones, verticales, proveedores pagos, IA).

---

## 7. Matriz de validación por repositorio

| Tarea | Backend evidencia | Frontend evidencia |
|-------|-------------------|--------------------|
| DMO-001 | `docker-compose.yml`, `.env.example` | — |
| DMO-002 | `.github/workflows/ci.yml` | `.github/workflows/ci.yml` |
| DMO-004 | `AuthController.php`, `config/sanctum.php` | `src/store/auth/main.js`, `src/api/index.js` |
| DMO-307 | — | `src/api/index.js`, componentes de notificación |
| DMO-401 | `routes/api.php` | `src/router/main.js`, vistas auth |
| DMO-402 | `database/seeders/` | — |
| DMO-404 | `app/Http/Controllers/Dashboard/`, policies | vistas de logs |
| DMO-405 | `app/Services/Ortho/AppointmentService.php` | componentes agenda desacoplados |
| DMO-406 | modelos de planes/pricing | — |
| DMO-407 | `routes/api.php` (endpoints públicos) | página pública |
| DMO-900 | `app/Models/Encounter.php`, migración | — |
| DMO-901 | `routes/api.php`, `app/Http/Controllers/EncounterController.php` | — |
| DMO-902 | `app/Policies/EncounterPolicy.php` | — |
| DMO-905 | `app/Models/Procedure.php`, migración | — |
| DMO-909 | `app/Models/ConsentTemplate.php`, migración | — |
| DMO-910 | `app/Models/SignedConsent.php`, migración | — |
| DMO-911 | `app/Services/ConsentValidationService.php` | — |
| DMO-903 | — | vistas de encuentros clínicos |
| DMO-904 | — | `src/api/index.js` (servicios encounters) |
| DMO-907 | — | vistas de catálogo de procedimientos |
| DMO-908 | — | componente selección de procedimientos |
| DMO-912 | — | vistas de consentimientos |
| DMO-913 | — | componente de firma (canvas) |
| DMO-914 | — | vistas estados de consentimientos |

---

## 8. Confirmación de restricciones

Este documento solo establece criterios de aceptación. No modifica código funcional, no ejecuta migraciones destructivas, no elimina volúmenes ni bases de datos, no hace deploy, commits ni push, no cambia configuraciones de producción, no inventa funcionalidades existentes y no declara como producción nada validado solo en desarrollo aislado.
