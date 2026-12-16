# DMO — Roadmap de Backend

**Repositorio:** `Dmo-back` (backend).  
**Estado:** hoja de ruta de planificación; no se modifica código durante esta fase.

---

## 1. Alcance

Define el orden de implementación y los hitos del backend Laravel 12 de DMO. Vinculado al `master-backlog.md` y a `product-vision.md`.

---

## 2. Bloque P0 — Seguridad e integridad

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-001 | Reconciliar motor de base de datos y compose | P0 | Media | docker-compose raíz | Sprint 1 |
| DMO-701 | Compose raíz a PostgreSQL con puerto no conflictivo | P0 | Media | DMO-001 | Sprint 1 |
| DMO-702 | Reconstruir imagen backend con pdo_pgsql | P0 | Baja | Dockerfile | Sprint 1 |
| DMO-201 | Auditar vulnerabilidades críticas y altas | P0 | Media | — | Sprint 1 |
| DMO-202 | Actualizar paquetes vulnerables | P1 | Media | DMO-201 | Sprint 2 |
| DMO-401 | Deshabilitar registro público de usuarios | P0 | Media | — | Sprint 1 |
| DMO-402 | Usuario inicial SuperAdmin vía seeder idempotente | P0 | Media | — | Sprint 1 |
| DMO-900 | Modelo y migración de Office Visits / Clinical Encounters | P0 | L | DMO-001, DMO-405 | Sprint 1 |
| DMO-905 | Catálogo de procedimientos (modelo, migración) | P0 | L | DMO-001, DMO-405 | Sprint 1 |
| DMO-909 | Plantillas de consentimiento (modelo, migración) | P0 | L | DMO-001 | Sprint 1 |

---

## 3. Bloque P1 — Estabilización y UX

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-002 | CI validado con PostgreSQL | P1 | Media | DMO-001, DMO-702 | Sprint 1 |
| DMO-003 | Definir y documentar alcance paquete simple | P1 | Baja | — | Sprint 1 |
| DMO-004 | Endurecer autenticación y sesión | P1 | Alta | DMO-402 | Sprint 2 |
| DMO-004b | Rate limits por tenant en endpoints mutantes | P1 | Media | DMO-004 | Sprint 2 |
| DMO-005 | Eliminar código muerto y roto | P1 | Media | — | Sprint 1 |
| DMO-205 | Un único gestor de paquetes oficial | P1 | Baja | — | Sprint 2 |
| DMO-206 | Lockfiles reproducibles | P1 | Baja | DMO-205 | Sprint 2 |
| DMO-207 | Eliminar dependencias obsoletas o sin uso | P1 | Media | DMO-206 | Sprint 3 |
| DMO-208 | Auditorías de dependencias en CI | P0 | Baja | DMO-206 | Sprint 1 |
| DMO-209 | Documentar vulnerabilidades no corregibles | P2 | Baja | DMO-208 | Sprint 3 |
| DMO-404 | Sistema de logs para SuperAdmin | P1 | Alta | DMO-004 | Sprint 3 |
| DMO-405 | Desacoplar agenda (límites de dominio, contratos) | P2 | Alta | DMO-005 | Sprint 4 |
| DMO-501 | ADR: desacoplamiento de módulos y extracción futura | P2 | Media | DMO-405 | Sprint 4 |
| DMO-901 | Controladores y endpoints de Office Visits | P0 | L | DMO-900 | Sprint 2 |
| DMO-902 | Policies y autorización para Office Visits | P1 | M | DMO-900, DMO-004 | Sprint 2 |
| DMO-906 | Reglas de consentimiento por procedimiento | P1 | M | DMO-905 | Sprint 2 |
| DMO-910 | Registro de consentimiento firmado (evidencia inmutable) | P0 | L | DMO-909, DMO-900 | Sprint 2 |
| DMO-911 | Validación de consentimiento requerido antes de procedimiento | P0 | L | DMO-910, DMO-901 | Sprint 2 |

---

## 4. Bloque P2 — Comercial y avanzado

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-008 | Módulo de pagos completo | P2 | Alta | DMO-406 | Sprint 5 |
| DMO-009 | Dashboard y reportes reales | P2 | Alta | métricas backend | Sprint 5 |
| DMO-010 | Notificaciones e integraciones | P2 | Media | proveedor definido | Sprint 5 |
| DMO-011 | Múltiples negocios por usuario + cambio de negocio | P1 | Media | DMO-004 | Sprint 3 |
| DMO-406 | Entidades y reglas de pricing y planes | P1 | Media | — | Sprint 3 |
| DMO-407 | Endpoints para página pública de clínica | P2 | Media | DMO-406 | Sprint 5 |
| DMO-915 | ADR: desacoplamiento de módulos clínicos | P2 | Media | DMO-501, DMO-900, DMO-905, DMO-909 | Sprint 4 |
| DMO-917 | Pruebas de seguridad y autorización para Office Visits y Consentimientos | P1 | M | DMO-802, DMO-900, DMO-909 | Sprint 4 |
| DMO-918 | Actualizar planes comerciales con consentimientos y encuentros | P2 | M | DMO-406, DMO-602 | Sprint 5 |

---

## 5. Bloque P3 — Escala e infraestructura

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-012 | Cobertura de pruebas y gate de coverage | P2 | Media | PHPUnit configurado | Sprint 6 |
| DMO-013 | Prueba de concurrencia multi-nodo | P2 | Alta | entorno multi-nodo | Sprint 6 |
| DMO-014 | Backups automatizados y restore drill | P2 | Media | PostgreSQL productivo | Sprint 6 |
| DMO-703 | CD / despliegue a staging y producción | P2 | Alta | TLS, secretos | Sprint 6 |
| DMO-803 | Gate de cobertura en CI | P2 | Media | DMO-012 | Sprint 6 |

---

## 6. FUTURO — Sin necesidad inmediata

| ID | Tarea | Notas |
|----|-------|-------|
| DMO-100 | EMR / historias clínicas | Separar administrativo de clínico; no ahora |
| DMO-101 | Suscripciones y facturación recurrente | Sin proveedores de pagos todavía |
| DMO-102 | Verticales especializadas | Después del paquete simple |
| DMO-103 | Proveedores de pagos terceros | Después de planes comerciales |
| DMO-104 | IA / asistente clínico | Plan "Asistente IA"; futuro |

---

## 7. Orden de implementación recomendado

1. **Sprint 1:** DMO-001, DMO-701, DMO-702, DMO-201, DMO-401, DMO-402, DMO-002, DMO-003, DMO-005, DMO-208, DMO-900, DMO-905, DMO-909
2. **Sprint 2:** DMO-202, DMO-004, DMO-004b, DMO-011, DMO-205, DMO-206, DMO-901, DMO-902, DMO-906, DMO-910, DMO-911
3. **Sprint 3:** DMO-207, DMO-209, DMO-404, DMO-406
4. **Sprint 4:** DMO-405, DMO-501, DMO-915, DMO-917
5. **Sprint 5:** DMO-008, DMO-009, DMO-010, DMO-407, DMO-918
6. **Sprint 6:** DMO-012, DMO-013, DMO-014, DMO-703, DMO-803

---

## 8. Riesgos técnicos

- `pdo_pgsql` no cargado en contenedor backend (requiere rebuild de imagen).
- Puerto host 5433 conflictivo si otro Postgres usa 5432 en el host.
- Volumen MySQL `dmo-mysql` no reutilizable sin reconciliar esquema.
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
