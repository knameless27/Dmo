# DMO — Roadmap de Frontend

**Repositorio:** `Dmo` (frontend).  
**Estado:** hoja de ruta de planificación; no se modifica código durante esta fase.

---

## 1. Alcance

Define el orden de implementación y los hitos del frontend SPA de DMO. Vinculado al `master-backlog.md` y a `product-vision.md`.

---

## 2. Bloque P0 — Seguridad e integridad

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-401 | Deshabilitar registro público de usuarios | P0 | Media | — | Sprint 1 |
| DMO-006 | Gaps frontend: 403, selector de negocio, modales | P1 | Media | DMO-004 | Sprint 2 |
| DMO-307 | Manejo centralizado de errores comprensibles | P1 | Media | DMO-004 | Sprint 2 |
| DMO-801 | Pruebas visuales y funcionales móviles y desktop | P2 | Alta | DMO-006, DMO-304, DMO-308 | Sprint 4 |
| DMO-802 | Pruebas de seguridad y autorización | P1 | Alta | DMO-004, DMO-006 | Sprint 4 |

---

## 3. Bloque P1 — Estabilización y UX

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-002 | CI validado con PostgreSQL | P1 | Media | DMO-001 | Sprint 1 |
| DMO-003 | Definir y documentar alcance paquete simple | P1 | Baja | — | Sprint 1 |
| DMO-005 | Eliminar código muerto y roto | P1 | Media | — | Sprint 1 |
| DMO-007 | Suite E2E completa en una invocación | P1 | Alta | DMO-006 | Sprint 3 |
| DMO-203 | Evaluar migración de Axios a ofetch | P2 | Media | — | Sprint 2 |
| DMO-204 | Evaluar pnpm como gestor de paquetes | P2 | Media | — | Sprint 2 |
| DMO-205 | Un único gestor de paquetes oficial | P1 | Baja | DMO-204 | Sprint 2 |
| DMO-206 | Lockfiles reproducibles | P1 | Baja | DMO-205 | Sprint 2 |
| DMO-207 | Eliminar dependencias obsoletas o sin uso | P1 | Media | DMO-206 | Sprint 3 |
| DMO-208 | Auditorías de dependencias en CI | P0 | Baja | DMO-206 | Sprint 1 |
| DMO-209 | Documentar vulnerabilidades no corregibles | P2 | Baja | DMO-208 | Sprint 3 |
| DMO-301 | Design system y tokens de diseño | P1 | Alta | — | Sprint 2 |
| DMO-302 | Componentes visuales compartidos | P1 | Alta | DMO-301 | Sprint 3 |
| DMO-303 | Evaluar Tailwind CSS + PrimeVue con Vue CLI | P2 | Media | DMO-301 | Sprint 2 |
| DMO-304 | Layout principal, navegación y sidebar responsive | P1 | Alta | DMO-301, DMO-303 | Sprint 3 |
| DMO-305 | Estados de carga, error, vacío y éxito | P1 | Media | DMO-302 | Sprint 3 |
| DMO-306 | Simplificación de internacionalización | P1 | Baja | — | Sprint 2 |
| DMO-308 | Estrategia mobile-first transversal | P2 | Alta | DMO-304, DMO-305 | Sprint 4 |
| DMO-502 | Separar lógica de negocio, presentación y acceso a datos | P2 | Alta | DMO-302 | Sprint 4 |
| DMO-503 | Matriz funcionalidad ↔ tareas frontend/backend | P2 | Media | master-backlog.md | Sprint 1 |
| DMO-903 | Módulo Office Visits (vistas y componentes) | P1 | Alta | DMO-301, DMO-302, DMO-901 | Sprint 3 |
| DMO-904 | Servicios API para Office Visits | P1 | Media | DMO-901, DMO-307 | Sprint 3 |
| DMO-907 | Catálogo de procedimientos (gestión por negocio) | P1 | Media | DMO-301, DMO-302, DMO-905 | Sprint 3 |
| DMO-908 | Selección de procedimientos en encuentro clínico | P1 | Media | DMO-903, DMO-907, DMO-906 | Sprint 3 |
| DMO-912 | Módulo de consentimientos (plantillas, visualización, firma) | P1 | Alta | DMO-301, DMO-302, DMO-909 | Sprint 3 |
| DMO-913 | Componente de firma manuscrita (canvas) | P1 | Media | DMO-912, DMO-308 | Sprint 3 |
| DMO-914 | Consentimientos pendientes/aceptados/rechazados | P1 | Media | DMO-910, DMO-912 | Sprint 3 |

---

## 4. Bloque P2 — Comercial y avanzado

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-309 | Página pública de cada clínica | P2 | Alta | DMO-301, DMO-304 | Sprint 5 |
| DMO-310 | Librería de gráficos y visualizaciones | P2 | Media | DMO-301 | Sprint 5 |
| DMO-311 | Dashboards con métricas reales | P2 | Alta | DMO-310, backend métricas | Sprint 6 |
| DMO-918 | Actualizar planes comerciales con consentimientos y encuentros | P2 | Media | DMO-406, DMO-602 | Sprint 5 |

---

## 5. Bloque P3 — Escala e infraestructura

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| DMO-803 | Gate de cobertura en CI | P2 | Media | DMO-007 | Sprint 6 |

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

1. **Sprint 1:** DMO-002, DMO-003, DMO-005, DMO-208, DMO-401, DMO-503
2. **Sprint 2:** DMO-203, DMO-204, DMO-205, DMO-206, DMO-301, DMO-303, DMO-306, DMO-006, DMO-307
3. **Sprint 3:** DMO-007, DMO-207, DMO-209, DMO-302, DMO-304, DMO-305, DMO-801, DMO-802, DMO-903, DMO-904, DMO-907, DMO-908, DMO-912, DMO-913, DMO-914
4. **Sprint 4:** DMO-308, DMO-502
5. **Sprint 5:** DMO-309, DMO-310, DMO-918
6. **Sprint 6:** DMO-311, DMO-803

---

## 8. Riesgos técnicos

- Múltiples librerías visuales competidoras sin decisión consolidada.
- Token de autenticación en `localStorage` (riesgo XSS).
- 403 no manejado consistentemente en router y API client.
- Suite E2E con identidades/cache compartidas puede superar `throttle:api`.
- Referencias residuales a Canadá/inglés/francés en UI.
- Firma manuscrita capturada no demuestra por sí sola identidad ni integridad documental.
- Acoplamiento prematuro entre Office Visits y Agenda.

---

## 9. Decisiones abiertas

- Gestor de paquetes: npm vs pnpm (DMO-204/205).
- Cliente HTTP: Axios vs ofetch (DMO-203).
- Librería UI: Tailwind + PrimeVue candidato vs otras (DMO-303).
- Patrón de componentes: Options API actual vs migración a Composition API (sin decisión).
- Tipo de firma para consentimientos: manuscrita capturada (v1) vs firma electrónica avanzada (futuro).

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no instala dependencias, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.
