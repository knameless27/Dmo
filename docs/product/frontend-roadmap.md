# LUMII — Roadmap de Frontend

**Repositorio:** `Lumii` (frontend).  
**Estado:** implementación en curso; las tareas que dependen del backend o requieren decisiones de producto siguen pendientes.

**Prioridad funcional vigente:** Dashboard real → configuración de clínica → usuarios/permisos → agenda → pacientes → Office Visits → procedimientos/tratamientos → consentimientos → finanzas → portal paciente. Infraestructura aplazada como `DEFERRED_PRODUCT_DEVELOPMENT` según `AUTONOMOUS_PROGRESS.md`.

- Configuración clínica (LUMII-919): edición conectada de datos generales, zona horaria, horarios, duración, locale/moneda y preferencias del portal; identidad visual/logo y notificaciones quedan pendientes.
- Onboarding y contexto: consulta membresías tras login; rutas protegidas esperan inicialización y validación de selección activa; sin negocio dirige a onboarding. Onboarding crea primera clínica y guarda el ID devuelto.
- LUMII-919: información general, operación, preferencias y accesos a módulos; miembros/capacidades conectados al backend. Invitación, logo y validación UI end-to-end pendientes.
- `PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION`: escritura general temporal a miembro activo, documentada como no apta para producción.
- Horario/duración y preferencias regionales persisten, pero aún no son consumidas por agenda, tarifas o todas las vistas; no se consideran funcionales de extremo a extremo.

**Auditoría de calidad:** estado visual y responsive reabierto tras auditoría estática del 2026-12-16. Ningún módulo se considera responsive aprobado sin evidencia Playwright por viewport. Ver `docs/product/frontend-audit-2026-12-16.md` y `AUTONOMOUS_PROGRESS.md`.

---

## 1. Alcance

Define el orden de implementación y los hitos del frontend SPA de LUMII. Vinculado al `master-backlog.md` y a `product-vision.md`.

---

## 2. Bloque P0 — Seguridad e integridad

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-401 | Deshabilitar registro público de usuarios | P0 | Media | — | Sprint 1 |
| LUMII-006 | Gaps frontend: 403, selector de negocio, modales | P1 | Media | LUMII-004 | Sprint 2 |
| LUMII-307 | Manejo centralizado de errores comprensibles | P1 | Media | LUMII-004 | Sprint 2 |
| LUMII-801 | Pruebas visuales y funcionales móviles y desktop | P2 | Alta | LUMII-006, LUMII-304, LUMII-308 | Sprint 4 |
| LUMII-802 | Pruebas de seguridad y autorización | P1 | Alta | LUMII-004, LUMII-006 | Sprint 4 |

---

## 3. Bloque P1 — Estabilización y UX

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-002 | CI validado con PostgreSQL | P1 | Media | LUMII-001 | Sprint 1 |
| LUMII-003 | Definir y documentar alcance paquete simple | P1 | Baja | — | Sprint 1 |
| LUMII-005 | Eliminar código muerto y roto | P1 | Media | — | Sprint 1 |
| LUMII-007 | Suite E2E completa en una invocación | P1 | Alta | LUMII-006 | Sprint 3 |
| LUMII-203 | Evaluar migración de Axios a ofetch | P2 | Media | — | Sprint 2 |
| LUMII-204 | Evaluar pnpm como gestor de paquetes | P2 | Media | — | Sprint 2 |
| LUMII-205 | Un único gestor de paquetes oficial | P1 | Baja | LUMII-204 | Sprint 2 |
| LUMII-206 | Lockfiles reproducibles | P1 | Baja | LUMII-205 | Sprint 2 |
| LUMII-207 | Eliminar dependencias obsoletas o sin uso | P1 | Media | LUMII-206 | Sprint 3 |
| LUMII-208 | Auditorías de dependencias en CI | P0 | Baja | LUMII-206 | Sprint 1 |
| LUMII-209 | Documentar vulnerabilidades no corregibles | P2 | Baja | LUMII-208 | Sprint 3 |
| LUMII-301 | Design system y tokens de diseño | P1 | Alta | — | Sprint 2 |
| LUMII-302 | Componentes visuales compartidos | P1 | Alta | LUMII-301 | Sprint 3 |
| LUMII-303 | Evaluar Tailwind CSS + PrimeVue con Vue CLI | P2 | Media | LUMII-301 | Sprint 2 |
| LUMII-304 | Layout principal, navegación y sidebar responsive | P1 | Alta | LUMII-301, LUMII-303 | Sprint 3 |
| LUMII-305 | Estados de carga, error, vacío y éxito | P1 | Media | LUMII-302 | Sprint 3 |
| LUMII-306 | Simplificación de internacionalización | P1 | Baja | — | Sprint 2 |
| LUMII-308 | Estrategia mobile-first transversal | P2 | Alta | LUMII-304, LUMII-305 | Sprint 4 |
| LUMII-502 | Separar lógica de negocio, presentación y acceso a datos | P2 | Alta | LUMII-302 | Sprint 4 |
| LUMII-503 | Matriz funcionalidad ↔ tareas frontend/backend | P2 | Media | master-backlog.md | Sprint 1 |
| LUMII-903 | Módulo Office Visits (vistas y componentes) | P1 | Alta | LUMII-301, LUMII-302, LUMII-901 | Sprint 3 |
| LUMII-904 | Servicios API para Office Visits | P1 | Media | LUMII-901, LUMII-307 | Sprint 3 |
| LUMII-907 | Catálogo de procedimientos (gestión por negocio) | P1 | Media | LUMII-301, LUMII-302, LUMII-905 | Sprint 3 |
| LUMII-908 | Selección de procedimientos en encuentro clínico | P1 | Media | LUMII-903, LUMII-907, LUMII-906 | Sprint 3 |
| LUMII-912 | Módulo de consentimientos (plantillas, visualización, firma) | P1 | Alta | LUMII-301, LUMII-302, LUMII-909 | Sprint 3 |
| LUMII-913 | Componente de firma manuscrita (canvas) | P1 | Media | LUMII-912, LUMII-308 | Sprint 3 |
| LUMII-914 | Consentimientos pendientes/aceptados/rechazados | P1 | Media | LUMII-910, LUMII-912 | Sprint 3 |

---

## 4. Bloque P2 — Comercial y avanzado

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-309 | Página pública de cada clínica | P2 | Alta | LUMII-301, LUMII-304 | Sprint 5 |
| LUMII-310 | Librería de gráficos y visualizaciones | P2 | Media | LUMII-301 | Sprint 5 |
| LUMII-311 | Dashboards con métricas reales | P2 | Alta | LUMII-310, backend métricas | Sprint 6 |
| LUMII-918 | Actualizar planes comerciales con consentimientos y encuentros | P2 | Media | LUMII-406, LUMII-602 | Sprint 5 |
| LUMII-919 | Configuración central de clínica por negocio | P1 | Alta | LUMII-011 | Prioridad funcional actual |

---

## 5. Bloque P3 — Escala e infraestructura

| ID | Tarea | Prioridad | Complejidad | Dependencias | Hito estimado |
|----|-------|-----------|-------------|--------------|---------------|
| LUMII-803 | Gate de cobertura en CI | P2 | Media | LUMII-007 | Sprint 6 |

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

1. **Sprint 1:** LUMII-002, LUMII-003, LUMII-005, LUMII-208, LUMII-401, LUMII-503
2. **Sprint 2:** LUMII-203, LUMII-204, LUMII-205, LUMII-206, LUMII-301, LUMII-303, LUMII-306, LUMII-006, LUMII-307
3. **Sprint 3:** LUMII-007, LUMII-207, LUMII-209, LUMII-302, LUMII-304, LUMII-305, LUMII-801, LUMII-802, LUMII-903, LUMII-904, LUMII-907, LUMII-908, LUMII-912, LUMII-913, LUMII-914
4. **Sprint 4:** LUMII-308, LUMII-502
5. **Sprint 5:** LUMII-309, LUMII-310, LUMII-918
6. **Sprint 6:** LUMII-311, LUMII-803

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

- Gestor de paquetes: npm vs pnpm (LUMII-204/205).
- Cliente HTTP: Axios vs ofetch (LUMII-203).
- Librería UI: Tailwind + PrimeVue candidato vs otras (LUMII-303).
- Patrón de componentes: Options API actual vs migración a Composition API (sin decisión).
- Tipo de firma para consentimientos: manuscrita capturada (v1) vs firma electrónica avanzada (futuro).

## 10. Avance de implementación

- Dashboard: conectado a `GET /api/dashboard`; abandona el proveedor `demo-local` y presenta métricas persistidas y agenda del día. Prueba de autorización/tenant añadida en backend. Pendiente ejecutar PHPUnit y validar con base de datos existente.

Implementado en esta iteración, sin declarar validación funcional:

- LUMII-006: vista 403, selector cuando hay varios negocios y cierre de sesión sin borrar otras preferencias del navegador; los modales existentes admiten ESC y viewport estrecho.
- LUMII-301: tokens iniciales de color, tipografía, espaciado, bordes y capas; varias vistas adoptan los tokens, la migración completa sigue pendiente.
- LUMII-303: se mantiene el sistema de componentes Vue actual y no se añaden Tailwind ni PrimeVue; se evita sumar una librería visual mientras se consolida la base existente.
- LUMII-304: navegación adaptable a móvil con menú plegable y objetivos táctiles de 44 px.
- LUMII-306: interfaz activa en español; se retiró vue-i18n porque no quedaban vistas dependientes de traducciones, y los formatos existentes de módulos clínicos usan `es-CO`/`COP`.
- LUMII-307: el cliente API asigna mensajes legibles por estado HTTP y las vistas administrativas los muestran; deben migrarse los demás consumidores.
- LUMII-401 (frontend): el formulario de registro de cuentas ya no aparece en el acceso. El bloqueo del endpoint y las altas administrativas son cambios del backend y siguen pendientes en su repositorio.
- LUMII-204/205/206: npm queda como gestor oficial y `package-lock.json` es el lockfile reproducible; README usa `npm ci`.
- LUMII-203: se conserva Axios; la capa API común sigue centralizando encabezados y manejo de sesión.

El código anterior no se considera validado en QA, piloto ni producción. No se ejecutaron pruebas en esta iteración.

Siguiente avance:

- LUMII-302/305: se creó `StateMessage` para estados de carga, error y vacío con roles accesibles, indicador de carga y respeto por movimiento reducido. Pacientes, profesionales, servicios y tratamientos ya lo usan en sus listados; los formularios y las vistas restantes siguen pendientes de migración.
- LUMII-302: `MainInput` y `TextArea` ahora asocian etiquetas y errores a sus campos mediante atributos ARIA, y notifican correctamente `update:modelValue`.
- LUMII-302/305: agenda comparte el componente de estado en citas del día, búsqueda de pacientes, horarios y detalle.
- LUMII-306: los textos del flujo de solicitud de citas se localizaron al español colombiano.
- LUMII-801: se agregaron pruebas E2E de login sin registro público y navegación móvil; falta ejecutarlas en un entorno con Chromium permitido.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no instala dependencias, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.

### Estado de identidad visual global (2026-12-16)

| Entregable | Estado | Evidencia / límite |
|---|---|---|
| Tokens de marca, neutros, semánticos, tipografía, spacing y radios | Completado frontend parcial | Centralizados en `src/styles/main.css`; falta migrar colores locales restantes en todos los módulos. |
| Tema Light/Dark/System | Completado frontend parcial | Preferencia persistente en `src/@core/theme.js`; dark mode implementado para tokens y superficies migradas, cobertura heredada pendiente. |
| Layout autenticado | Completado frontend parcial | Header, sidebar 248/72, búsqueda a pacientes, selector clínica, perfil y navegación inferior; falta validación visual real. |
| Componentes globales | Completado frontend parcial | Nuevos LumiiButton, LumiiIcon, LumiiBadge y FormField; consolidación de tables, dialogs, datepickers, menus y APIs pendiente. |
| Vistas LUMII Clinic existentes | Pendiente de implementación transversal | Landing, acceso, cita pública, dashboard, agenda, pacientes, profesionales, servicios, tratamientos/detalle y vistas clínicas registradas; varias mantienen estilos heredados. |
| LUMII Patient | Bloqueado por dependencia de producto/rutas | No hay módulo/rutas de paciente en el router del repositorio; no se inventaron. |
| Responsive visual (360–1440 px) | Bloqueado por dependencia del entorno | Tests E2E existen; Chromium no inicia con permisos del sandbox. No se declara aprobado ni se adjuntan capturas inexistentes. |
| Build | Completado frontend | `npm run build` pasó usando shim local temporal para enumeración de interfaces de red; quedan avisos de tamaño webpack. |
| ESLint / diff | Completado frontend | `npm run lint` (con shim local de interfaces de red), ESLint directo y `git diff --check` pasaron tras los cambios finales. |
| E2E / responsive | Bloqueado por dependencia del entorno | Se intentaron 42 pruebas; Chromium no inicia (`Operation not permitted`), por lo que los casos no llegaron a sus aserciones. |
| Unit tests | Pendiente de implementación | `package.json` no define script de pruebas unitarias. |
