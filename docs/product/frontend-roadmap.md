# DMO — Roadmap de Frontend

**Repositorio:** `Dmo` (frontend).  
**Estado:** implementación en curso; las tareas que dependen del backend o requieren decisiones de producto siguen pendientes.

**Prioridad funcional vigente:** Dashboard real → configuración de clínica → usuarios/permisos → agenda → pacientes → Office Visits → procedimientos/tratamientos → consentimientos → finanzas → portal paciente. Infraestructura aplazada como `DEFERRED_PRODUCT_DEVELOPMENT` según `AUTONOMOUS_PROGRESS.md`.

- Configuración clínica (DMO-919): edición conectada de datos generales, zona horaria, horarios, duración, locale/moneda y preferencias del portal; identidad visual/logo y notificaciones quedan pendientes.
- Onboarding y contexto: consulta membresías tras login; rutas protegidas esperan inicialización y validación de selección activa; sin negocio dirige a onboarding. Onboarding crea primera clínica y guarda el ID devuelto.
- DMO-919: información general, operación, preferencias y accesos a módulos; miembros/capacidades conectados al backend. Invitación, logo y validación UI end-to-end pendientes.
- `PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION`: escritura general temporal a miembro activo, documentada como no apta para producción.
- Horario/duración y preferencias regionales persisten, pero aún no son consumidas por agenda, tarifas o todas las vistas; no se consideran funcionales de extremo a extremo.

**Auditoría de calidad:** estado visual y responsive reabierto tras auditoría estática del 2026-12-16. Ningún módulo se considera responsive aprobado sin evidencia Playwright por viewport. Ver `docs/product/frontend-audit-2026-12-16.md` y `AUTONOMOUS_PROGRESS.md`.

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
| DMO-919 | Configuración central de clínica por negocio | P1 | Alta | DMO-011 | Prioridad funcional actual |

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

## 10. Avance de implementación

- Dashboard: conectado a `GET /api/dashboard`; abandona el proveedor `demo-local` y presenta métricas persistidas y agenda del día. Prueba de autorización/tenant añadida en backend. Pendiente ejecutar PHPUnit y validar con base de datos existente.

Implementado en esta iteración, sin declarar validación funcional:

- DMO-006: vista 403, selector cuando hay varios negocios y cierre de sesión sin borrar otras preferencias del navegador; los modales existentes admiten ESC y viewport estrecho.
- DMO-301: tokens iniciales de color, tipografía, espaciado, bordes y capas; varias vistas adoptan los tokens, la migración completa sigue pendiente.
- DMO-303: se mantiene el sistema de componentes Vue actual y no se añaden Tailwind ni PrimeVue; se evita sumar una librería visual mientras se consolida la base existente.
- DMO-304: navegación adaptable a móvil con menú plegable y objetivos táctiles de 44 px.
- DMO-306: interfaz activa en español; se retiró vue-i18n porque no quedaban vistas dependientes de traducciones, y los formatos existentes de módulos clínicos usan `es-CO`/`COP`.
- DMO-307: el cliente API asigna mensajes legibles por estado HTTP y las vistas administrativas los muestran; deben migrarse los demás consumidores.
- DMO-401 (frontend): el formulario de registro de cuentas ya no aparece en el acceso. El bloqueo del endpoint y las altas administrativas son cambios del backend y siguen pendientes en su repositorio.
- DMO-204/205/206: npm queda como gestor oficial y `package-lock.json` es el lockfile reproducible; README usa `npm ci`.
- DMO-203: se conserva Axios; la capa API común sigue centralizando encabezados y manejo de sesión.

El código anterior no se considera validado en QA, piloto ni producción. No se ejecutaron pruebas en esta iteración.

Siguiente avance:

- DMO-302/305: se creó `StateMessage` para estados de carga, error y vacío con roles accesibles, indicador de carga y respeto por movimiento reducido. Pacientes, profesionales, servicios y tratamientos ya lo usan en sus listados; los formularios y las vistas restantes siguen pendientes de migración.
- DMO-302: `MainInput` y `TextArea` ahora asocian etiquetas y errores a sus campos mediante atributos ARIA, y notifican correctamente `update:modelValue`.
- DMO-302/305: agenda comparte el componente de estado en citas del día, búsqueda de pacientes, horarios y detalle.
- DMO-306: los textos del flujo de solicitud de citas se localizaron al español colombiano.
- DMO-801: se agregaron pruebas E2E de login sin registro público y navegación móvil; falta ejecutarlas en un entorno con Chromium permitido.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no instala dependencias, no hace commits ni push, y no declara como producción nada validado solo en desarrollo aislado.

### Estado de identidad visual global (2026-12-16)

| Entregable | Estado | Evidencia / límite |
|---|---|---|
| Tokens de marca, neutros, semánticos, tipografía, spacing y radios | Completado frontend parcial | Centralizados en `src/styles/main.css`; falta migrar colores locales restantes en todos los módulos. |
| Tema Light/Dark/System | Completado frontend parcial | Preferencia persistente en `src/@core/theme.js`; dark mode implementado para tokens y superficies migradas, cobertura heredada pendiente. |
| Layout autenticado | Completado frontend parcial | Header, sidebar 248/72, búsqueda a pacientes, selector clínica, perfil y navegación inferior; falta validación visual real. |
| Componentes globales | Completado frontend parcial | Nuevos DmoButton, DmoIcon, DmoBadge y FormField; consolidación de tables, dialogs, datepickers, menus y APIs pendiente. |
| Vistas DMO Clinic existentes | Pendiente de implementación transversal | Landing, acceso, cita pública, dashboard, agenda, pacientes, profesionales, servicios, tratamientos/detalle y vistas clínicas registradas; varias mantienen estilos heredados. |
| DMO Patient | Bloqueado por dependencia de producto/rutas | No hay módulo/rutas de paciente en el router del repositorio; no se inventaron. |
| Responsive visual (360–1440 px) | Bloqueado por dependencia del entorno | Tests E2E existen; Chromium no inicia con permisos del sandbox. No se declara aprobado ni se adjuntan capturas inexistentes. |
| Build | Completado frontend | `npm run build` pasó usando shim local temporal para enumeración de interfaces de red; quedan avisos de tamaño webpack. |
| ESLint / diff | Completado frontend | `npm run lint` (con shim local de interfaces de red), ESLint directo y `git diff --check` pasaron tras los cambios finales. |
| E2E / responsive | Bloqueado por dependencia del entorno | Se intentaron 42 pruebas; Chromium no inicia (`Operation not permitted`), por lo que los casos no llegaron a sus aserciones. |
| Unit tests | Pendiente de implementación | `package.json` no define script de pruebas unitarias. |
