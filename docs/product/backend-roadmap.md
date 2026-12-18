# LUMII — Roadmap de Backend

**Repositorio:** `Lumii-back` (backend).  
**Estado:** hoja de ruta de planificación; no se modifica código durante esta fase.

---

## 1. Alcance

Define el orden de implementación y los hitos del backend Laravel 12 de LUMII. Vinculado al `master-backlog.md` y a `product-vision.md`.

---

## 2. Bloque P0 — Seguridad e integridad

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-001 | Reconciliar motor de base de datos y compose | P0 | Media | docker-compose raíz | Sprint 1 |
| LUMII-701 | Compose raíz a PostgreSQL con puerto no conflictivo | P0 | Media | LUMII-001 | Sprint 1 |
| LUMII-702 | Reconstruir imagen backend con pdo_pgsql | P0 | Baja | Dockerfile | Sprint 1 |
| LUMII-201 | Auditar vulnerabilidades críticas y altas | P0 | Media | — | Sprint 1 |
| LUMII-202 | Actualizar paquetes vulnerables | P1 | Media | LUMII-201 | Sprint 2 |
| LUMII-401 | Deshabilitar registro público de usuarios | P0 | Media | — | Sprint 1 |
| LUMII-402 | Usuario inicial SuperAdmin vía seeder idempotente | P0 | Media | — | Sprint 1 |
| LUMII-900 | Modelo y migración de Office Visits / Clinical Encounters | P0 | L | LUMII-001, LUMII-405 | Sprint 1 |
| LUMII-905 | Catálogo de procedimientos (modelo, migración) | P0 | L | LUMII-001, LUMII-405 | Sprint 1 |
| LUMII-909 | Plantillas de consentimiento (modelo, migración) | P0 | L | LUMII-001 | Sprint 1 |

---

## 3. Bloque P1 — Estabilización y UX

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-002 | CI validado con PostgreSQL | P1 | Media | LUMII-001, LUMII-702 | Sprint 1 |
| LUMII-003 | Definir y documentar alcance paquete simple | P1 | Baja | — | Sprint 1 |
| LUMII-004 | Endurecer autenticación y sesión | P1 | Alta | LUMII-402 | Sprint 2 |
| LUMII-004b | Rate limits por tenant en endpoints mutantes | P1 | Media | LUMII-004 | Sprint 2 |
| LUMII-005 | Eliminar código muerto y roto | P1 | Media | — | Sprint 1 |
| LUMII-205 | Un único gestor de paquetes oficial | P1 | Baja | — | Sprint 2 |
| LUMII-206 | Lockfiles reproducibles | P1 | Baja | LUMII-205 | Sprint 2 |
| LUMII-207 | Eliminar dependencias obsoletas o sin uso | P1 | Media | LUMII-206 | Sprint 3 |
| LUMII-208 | Auditorías de dependencias en CI | P0 | Baja | LUMII-206 | Sprint 1 |
| LUMII-209 | Documentar vulnerabilidades no corregibles | P2 | Baja | LUMII-208 | Sprint 3 |
| LUMII-404 | Sistema de logs para SuperAdmin | P1 | Alta | LUMII-004 | Sprint 3 |
| LUMII-405 | Desacoplar agenda (límites de dominio, contratos) | P2 | Alta | LUMII-005 | Sprint 4 |
| LUMII-501 | ADR: desacoplamiento de módulos y extracción futura | P2 | Media | LUMII-405 | Sprint 4 |
| LUMII-901 | Controladores y endpoints de Office Visits | P0 | L | LUMII-900 | Sprint 2 |
| LUMII-902 | Policies y autorización para Office Visits | P1 | M | LUMII-900, LUMII-004 | Sprint 2 |
| LUMII-906 | Reglas de consentimiento por procedimiento | P1 | M | LUMII-905 | Sprint 2 |
| LUMII-910 | Registro de consentimiento firmado (evidencia inmutable) | P0 | L | LUMII-909, LUMII-900 | Sprint 2 |
| LUMII-911 | Validación de consentimiento requerido antes de procedimiento | P0 | L | LUMII-910, LUMII-901 | Sprint 2 |

---

## 4. Bloque P2 — Comercial y avanzado

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-008 | Módulo de pagos completo | P2 | Alta | LUMII-406 | Sprint 5 |
| LUMII-009 | Dashboard y reportes reales | P2 | Alta | métricas backend | Sprint 5 |
| LUMII-010 | Notificaciones e integraciones | P2 | Media | proveedor definido | Sprint 5 |
| LUMII-011 | Múltiples negocios por usuario + cambio de negocio | P1 | Media | LUMII-004 | Sprint 3 |
| LUMII-406 | Entidades y reglas de pricing y planes | P1 | Media | — | Sprint 3 |
| LUMII-407 | Endpoints para página pública de clínica | P2 | Media | LUMII-406 | Sprint 5 |
| LUMII-915 | ADR: desacoplamiento de módulos clínicos | P2 | Media | LUMII-501, LUMII-900, LUMII-905, LUMII-909 | Sprint 4 |
| LUMII-917 | Pruebas de seguridad y autorización para Office Visits y Consentimientos | P1 | M | LUMII-802, LUMII-900, LUMII-909 | Sprint 4 |
| LUMII-918 | Actualizar planes comerciales con consentimientos y encuentros | P2 | M | LUMII-406, LUMII-602 | Sprint 5 |

---

## 5. Bloque P3 — Escala e infraestructura

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-012 | Cobertura de pruebas y gate de coverage | P2 | Media | PHPUnit configurado | Sprint 6 |
| LUMII-013 | Prueba de concurrencia multi-nodo | P2 | Alta | entorno multi-nodo | Sprint 6 |
| LUMII-014 | Backups automatizados y restore drill | P2 | Media | PostgreSQL productivo | Sprint 6 |
| LUMII-703 | CD / despliegue a staging y producción | P2 | Alta | TLS, secretos | Sprint 6 |
| LUMII-803 | Gate de cobertura en CI | P2 | Media | LUMII-012 | Sprint 6 |

---

## 6. FUTURO — Sin necesidad inmediata

| ID | Tarea | Notas |
|----|-------|-------|
| LUMII-100 | EMR / historias clínicas | Separar administrativo de clínico; no ahora |
| LUMII-101 | Suscripciones y facturación recurrente | Sin proveedores de pagos todavía |
| LUMII-102 | Verticales especializadas | Después del paquete simple |
| LUMII-103 | Proveedores de pagos terceros | Después de planes comerciales |
| LUMII-104 | IA / asistente clínico | Plan "Asistente IA"; futuro |

---

## 7. Orden de implementación recomendado

1. **Sprint 1:** LUMII-001, LUMII-701, LUMII-702, LUMII-201, LUMII-401, LUMII-402, LUMII-002, LUMII-003, LUMII-005, LUMII-208, LUMII-900, LUMII-905, LUMII-909
2. **Sprint 2:** LUMII-202, LUMII-004, LUMII-004b, LUMII-011, LUMII-205, LUMII-206, LUMII-901, LUMII-902, LUMII-906, LUMII-910, LUMII-911
3. **Sprint 3:** LUMII-207, LUMII-209, LUMII-404, LUMII-406
4. **Sprint 4:** LUMII-405, LUMII-501, LUMII-915, LUMII-917
5. **Sprint 5:** LUMII-008, LUMII-009, LUMII-010, LUMII-407, LUMII-918
6. **Sprint 6:** LUMII-012, LUMII-013, LUMII-014, LUMII-703, LUMII-803

---

## 8. Riesgos técnicos

- `pdo_pgsql` no cargado en contenedor backend (requiere rebuild de imagen).
- Puerto host 5433 conflictivo si otro Postgres usa 5432 en el host.
- Volumen MySQL `lumii-mysql` no reutilizable sin reconciliar esquema.
- `DashboardSuperAdminController` y `Appointment_State/AppointmentStateController.php` referencian modelos inexistentes.
- Controladores sin rutas (`PermissionController`, `RoleController`, `UserController`) expuestos o no.
- Token de sesión no `HttpOnly` (riesgo XSS).
- Logout no revoca todos los tokens.
- Registro público de usuarios habilitado.
- Acoplamiento prematuro entre Office Visits y Agenda.
- Firma manuscrita capturada no demuestra por sí sola identidad ni integridad documental.

---

## 9. Decisiones abiertas

- Motor de BD definitivo para producción: PostgreSQL (validado en QA) vs MySQL (histórico).
- Proveedor de notificaciones (email/WhatsApp): por definir.
- Proveedor de pagos para planes superiores: por definir (no implementar todavía).
- Tipo de firma para consentimientos: manuscrita capturada (v1) vs firma electrónica avanzada (futuro).
- Alcance del catálogo base de procedimientos vs personalización total por clínica.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no ejecuta migraciones, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.
