# LUMII Ortho frontend — progreso autónomo

Actualizado: 2026-12-16. Sin commits ni pushes.

## Ciclo funcional actual — Dashboard

- Infraestructura (LUMII-001/002/005/007/012/013/014/208/701/702/703/803): `DEFERRED_PRODUCT_DEVELOPMENT`, conforme a la directiva vigente; workflows preservados.
- Backend implementado: `GET /api/dashboard` dentro de `auth:sanctum` y `business.context`; permiso de lectura de agenda; consultas agregadas por negocio y ventana temporal; agenda próxima con eager loading y límite de ocho.
- Frontend implementado: dashboard consume API autenticada; quitados datos estáticos de métricas, citas y gráfico demo. Presenta métricas reales, estados loading/error/empty y etiqueta de rol.
- Integración: `X-Business-ID` suministrado por cliente API; el middleware resuelve membresía activa y rol.
- Prueba añadida: contexto requerido, aislamiento frente a otro negocio y respuesta vacía autorizada en `AuthorizationTest`. No ejecutada por PHP ausente y Docker inaccesible; `git diff --check` pendiente en esta sesión.
- Limitación: métricas clínicas como consentimientos pendientes no se muestran porque no hay persistencia backend conectada; no se inventan.
- Siguiente: configuración central de clínica; comenzar con información general/contacto persistida usando el modelo Business existente.

## Ciclo funcional siguiente — Información de clínica

- Backend: `PUT /api/businesses/{business}` actualiza nombre, slug único (case-insensitive), correo, teléfono, dirección y zona horaria; política de negocio exige rol autorizado y membresía activa; cambios persistidos sobre campos ya existentes.
- Frontend: sección autenticada `/ortho/settings`, lectura desde negocios asociados y edición conectada al endpoint; feedback de carga/error/éxito.
- Prueba añadida: owner actualiza; receptionist recibe 403. No ejecutada localmente.
- Validación ejecutable pendiente: PHPUnit bloqueado por ausencia de PHP y socket Docker inaccesible; no ejecutar infraestructura según prioridad vigente.
- Siguiente: completar gestión de usuarios/membresías dentro de configuración, reutilizando rutas existentes y cerrando huecos de autorización/validación.

> Estado revisado tras la auditoría de calidad: las etiquetas "completado" heredadas de informes anteriores no equivalen a aceptación. No hay aprobación responsive ni rework visual completo. Consultar `docs/product/frontend-audit-2026-12-16.md`; las filas aquí debajo son una clasificación inicial, no una declaración de calidad.

## Clasificación y estado por tarea del roadmap frontend

| ID | Clasificación | Estado actual | Nota |
|---|---|---|---|
| LUMII-401 | FRONTEND PARCIAL | Completado frontend | Formulario público quitado del login; endpoint de alta sigue siendo responsabilidad backend. |
| LUMII-006 | FRONTEND COMPLETABLE | Completado frontend | 403, selector de negocio, logout acotado y modal adaptable. |
| LUMII-307 | FRONTEND COMPLETABLE | Completado frontend parcial | Mensajes HTTP centralizados; no todos los consumidores presentan el mapeo. |
| LUMII-801 | FRONTEND COMPLETABLE | Pendiente de ejecución | E2E agregados; Chromium no inicia bajo el sandbox de este entorno. |
| LUMII-802 | BACKEND DEPENDIENTE | Pendiente de integración backend | E2E de frontend no sustituyen pruebas RBAC/IDOR del servidor. |
| LUMII-002 | BACKEND DEPENDIENTE | Pendiente | CI PostgreSQL pertenece a backend/infra. |
| LUMII-003 | BACKEND DEPENDIENTE | Bloqueado por decisión de producto | Alcance del paquete requiere validación de negocio. |
| LUMII-005 | FRONTEND COMPLETABLE | En curso | Código obsoleto detectado, falta auditoría completa. |
| LUMII-007 | FRONTEND COMPLETABLE | Pendiente | Suite actual depende de backend y Chromium. |
| LUMII-203 | FRONTEND COMPLETABLE | Completado como decisión | Se conserva Axios; lock y ADR actualizados. |
| LUMII-204 | FRONTEND COMPLETABLE | Completado | npm elegido. |
| LUMII-205 | FRONTEND COMPLETABLE | Completado | README declara npm. |
| LUMII-206 | FRONTEND COMPLETABLE | Completado frontend | package-lock agregado y ya no ignorado. |
| LUMII-207 | FRONTEND COMPLETABLE | Completado parcial | vue-i18n retirado; auditoría general pendiente. |
| LUMII-208 | BACKEND DEPENDIENTE | Pendiente | No existe configuración CI en este repositorio. |
| LUMII-209 | FRONTEND PARCIAL | Pendiente | Requiere resultados de auditoría completos. |
| LUMII-301 | FRONTEND COMPLETABLE | Completado parcial | Tokens base; aún quedan pantallas por migrar. |
| LUMII-302 | FRONTEND COMPLETABLE | En curso | StateMessage, MainInput, TextArea, SignaturePad y modales; quedan componentes/tablas. |
| LUMII-303 | FRONTEND COMPLETABLE | Completado como decisión | Vue components propios; no se añaden frameworks UI. |
| LUMII-304 | FRONTEND COMPLETABLE | Completado parcial | Navegación móvil; sidebar global y revisión visual quedan pendientes. |
| LUMII-305 | FRONTEND COMPLETABLE | En curso | Estados compartidos en agenda, CRUD y módulos clínicos. |
| LUMII-306 | FRONTEND COMPLETABLE | En curso | Español principal; textos residuales por revisar. |
| LUMII-308 | FRONTEND COMPLETABLE | En curso | Responsive en navegación, agenda, tratamientos y nuevos módulos; falta auditoría transversal. |
| LUMII-502 | FRONTEND COMPLETABLE | Pendiente | Separación por servicios está iniciada en APIs, falta refactor de agenda. |
| LUMII-503 | FRONTEND COMPLETABLE | Completado | Matriz está en master-backlog. |
| LUMII-903 | FRONTEND PARCIAL | Completado con mocks | Visitas, historial, procedimientos, tratamientos, medicamentos y consentimientos asociados. |
| LUMII-904 | FRONTEND PARCIAL | Preparado para integración | Contrato/repository local aislado; endpoint real inexistente aquí. |
| LUMII-907 | FRONTEND PARCIAL | Completado con mocks | CRUD local por negocio, formularios dinámicos y asociaciones configurables. |
| LUMII-908 | FRONTEND PARCIAL | Completado con mocks | Selección desde visita; reglas obligatorias reales dependen de backend. |
| LUMII-912 | FRONTEND PARCIAL | Completado con mocks | Plantillas, versiones, preview, firma, impresión/exportación. |
| LUMII-913 | FRONTEND COMPLETABLE | Completado frontend | Canvas pointer/táctil. No es firma electrónica validada. |
| LUMII-914 | FRONTEND PARCIAL | Completado con mocks | Vista y acciones de estado locales; estados auditables requieren backend. |
| LUMII-309 | FRONTEND PARCIAL | Pendiente | Página pública y presentación son posibles; contenido por clínica necesita API para producción. |
| LUMII-310 | FRONTEND COMPLETABLE | Pendiente | Sin chart lib; se puede resolver con SVG ligero y fixtures explícitos. |
| LUMII-311 | FRONTEND PARCIAL | Pendiente | Dashboard demo separable; métricas reales backend pendientes. |
| LUMII-918 | BACKEND DEPENDIENTE | Bloqueado por producto | Planes y pricing no se definen desde frontend. |
| LUMII-803 | BACKEND DEPENDIENTE | Pendiente | Gate de cobertura requiere infraestructura CI y cobertura habilitada. |

## Adaptador de datos clínicos

`src/api/clinical/repository.js` define contratos de encuentro, procedimiento, plantilla y consentimiento firmado. El proveedor actual es explícitamente `demo-local`; usa una clave local con namespace y negocio activo, no hace fallback a datos API y muestra advertencia en cada módulo. Sustituir el proveedor requiere implementar el mismo contrato contra endpoints autenticados; no se simulan respuestas de backend.

## Hecho en esta sesión

- Añadidos módulos de Visitas clínicas, Procedimientos y Consentimientos con CRUD local de demostración.
- Visitas incluyen historial por paciente, selección de procedimientos, tratamiento/medicamentos, notas, estados y consentimiento asociado.
- Procedimientos incluyen categorías, duración, campos configurables, medicamentos, tratamientos y asociación sugerida a plantillas.
- Consentimientos incluyen editor/versionado, preview, captura canvas, estados, impresión y exportación JSON.
- Añadidas rutas autenticadas y navegación a los módulos.
- E2E para creación local de visitas/procedimientos y acceso/móvil.
- Rediseño identidad: header petróleo con marca, sidebar desktop agrupada por tarea y navegación móvil, dashboard operativo con actividad semanal y agenda demo aisladas, landing pública editorial, tabla de pacientes con estructura móvil etiquetada, profesionales/servicios/tratamientos como listados de trabajo compactos, y modal adaptado como sheet móvil.

## Validación real

- ESLint directo: aprobado en `src` y `tests/e2e`.
- `git diff --check`: aprobado en los últimos cambios comprobados.
- Playwright: bloqueado; Chromium termina con `sandbox_host_linux.cc: Check failed ... Operation not permitted`.
- Responsive audit E2E: 8 casos creados (cada uno recorre las 14 rutas en los viewports asignados). Los 8 no llegan a ejecutar aserciones por fallo de lanzamiento del navegador; no hay resultados de overflow disponibles.
- `npm run lint`: bloqueado por `uv_interface_addresses returned Unknown system error 1`; ESLint directo evitó ese wrapper y pasó.
- Build (estado de esa auditoría): pendiente; actualizado por la sección final de identidad visual.

## Auditoría/rework visual posterior

- Auditoría estática de todas las rutas públicas y autenticadas guardada en `docs/product/frontend-audit-2026-12-16.md`; evaluación en los ocho viewports es inferencia de CSS, no inspección visual.
- Historial visible no identifica nombre exacto de la librería pedida. `vee-validate` y `@vee-validate/rules` son las dependencias existentes; están integradas solo parcialmente. No se instaló una alternativa inventada.
- Sidebar desktop, menú móvil/tablet, modal bottom-sheet/foco y filas de pacientes responsive implementados como primera pasada del rework.
- Se añadió E2E para overflow de documento en todas las rutas y los ocho anchos. Pendiente de ejecución real debido al sandbox de Chromium.
- ESLint directo y compilación estática de las 27 plantillas Vue pasan tras estos cambios. Build completo bloqueado por `uv_interface_addresses`.
- Nuevo lenguaje visual parcial: navegación lateral agrupada, sistema petróleo/teal y superficies cálidas, dashboard operativo con gráfica SVG y dataset aislado, landing pública editorial, modal móvil tipo sheet y listado de pacientes rotulado en móvil.
- No se considera terminado el rediseño: profesionales, servicios, tratamientos, expediente de paciente, agenda y documentos clínicos conservan gran parte de su composición anterior; requieren iteración y QA.

## Bloqueos externos

Endpoints de encuentros, procedimientos, plantillas/firmas y métricas públicas no están implementados en este repositorio. Se completó la experiencia y almacenamiento demo aislado; falta integración backend, autorización multi-tenant en servidor, auditoría, persistencia segura de documentos y validación legal de consentimiento.

**Backend encounters (6.1) ya disponible:** `EncounterController` expone `ortho/encounters` (index, store, show, update, changeStatus, destroy, interventions, addIntervention) con aislamiento por tenant y estados válidos. `EncountersView.vue` aún usa `clinicalRepository` (`demo-local`) y su contrato de campos difiere del API (`encounter_date` vs `starts_at`, `status` vs `encounter_state_id`); conectarlo es la tarea 6.2 Frontend pendiente.

**Backend procedures (7.1 LUMII-905) ya disponible:** `ProcedureController` expone `ortho/procedures` (index, store, show, update, destroy, changeStatus) con aislamiento por tenant y autorización por rol.

**Backend consentimientos (8.1 LUMII-909 a 911) ya disponible:** `ConsentController` expone `ortho/consent-templates` (index, store, show, update, changeStatus, destroy) y `ortho/consents` (index, store, show, revoke) con aislamiento por tenant, snapshot inmutable de contenido/versión al firmar, y sin update/destroy en registros firmados (solo revocación por estado).

**Cliente API procedures:** `src/api/procedures/index.js` agregado (getProcedures, getProcedure, createProcedure, updateProcedure, changeProcedureStatus, deleteProcedure) siguiendo el patrón de `api/agenda`. `ProceduresView.vue` aún usa `clinicalRepository` (`demo-local`) con un contrato de campos distinto al backend (`estimated_duration`/`active`/`fields` vs `duration_minutes`/`status`); conectar el view al API real es la tarea 7.2 Frontend pendiente.

**Cliente API consentimientos y view (8.2):** `src/api/consent-templates/index.js` y `src/api/consents/index.js` agregados; `ConsentsView.vue` conectado al API real (`ortho/consent-templates` y `ortho/consents`) con denormalización de `patient_name`/`template_name`, plantillas versionadas, activar/desactivar, vista previa, exportar JSON y revocación de registros firmados.

**Backend gestión documental (9.1) ya disponible:** `ClinicalDocumentController` expone `ortho/clinical-documents` (index, store, show, download, update, destroy, versions) con aislamiento por tenant, subida a disco privado con versión incremental, descarga mediante URL firmada temporal (10 min), eliminación lógica y auditoría de acceso en `clinical_document_accesses`.


## Identidad visual global — 2026-12-16

- Se centralizó la paleta de marca solicitada, neutrales, fondos semánticos, tipografía Plus Jakarta Sans, escala de espaciado/radios y tokens de elevación en `src/styles/main.css`.
- Tema `light` / `dark` / `system` integrado en `src/@core/theme.js`, persistencia local y selector visible en header; dark mode incluye tokens dedicados y estilos para calendario, superficies y componentes migrados. No se afirma cobertura exhaustiva en vistas heredadas.
- Header/sidebar responsive integra búsqueda de pacientes, selector de clínica (cuando hay más de una), perfil/logout, preferencia de tema y navegación inferior móvil. Sidebar 248/72 px y preferencia persistida.
- Se añadieron `LumiiIcon`, `LumiiButton`, `LumiiBadge`, `FormField`; LoginForm usa vee-validate, y MainInput/agenda/pacientes continúan adopción parcial.
- Agenda migró sus principales colores/superficies a tokens semánticos para que las vistas heredadas sean legibles con el tema oscuro.
- `docs/product/design-system.md` reemplaza el estado de propuesta por tokens y límites implementados. `docs/product/frontend-roadmap.md` mantiene alcance pendiente; el rediseño no está terminado transversalmente.
- Build producción: aprobado tras usar un shim local temporal de `os.networkInterfaces` que solo resuelve la restricción de enumeración de interfaces del entorno. Avisos webpack de bundle (vendors 670 KiB; app total 925 KiB).
- ESLint final (`npm run lint` con shim local de interfaces de red), ESLint directo y `git diff --check`: aprobados tras la migración de Agenda.
- Inspección visual y capturas: bloqueadas por Chromium sandbox (`Operation not permitted`). No se marcan breakpoints ni modos como visualmente aprobados.
- Rutas LUMII Patient: no existen en el router y no se añadieron para evitar cambiar arbitrariamente arquitectura/rutas. Persisten páginas con CSS heredado, componentes comunes aún no unificados y flujos documentales/financieros ausentes.
- QA final: `npm run test:e2e` intentó 42 pruebas; las 42 fallaron al iniciar Chromium (`Operation not permitted`) antes de ejecutar los casos. No es evidencia de regresiones funcionales ni de responsive aprobado. No hay script de pruebas unitarias en `package.json`.

## Auditoría de dependencias frontend — continuación

- Se buscó el uso de cada dependencia directa en `src`, configuración y pruebas. `@iconify/vue` no tenía imports ni referencias de runtime: los iconos usados pertenecen al componente local `LumiiIcon`.
- Se retiró `@iconify/vue` de `devDependencies` y del lockfile npm. No se modificaron las demás dependencias ni los cambios preexistentes del lockfile.
- `npm uninstall --package-lock-only --offline` completó y reportó cero vulnerabilidades en su auditoría local. No sustituye la ejecución del workflow ni una auditoría online actualizada.
- LUMII-207 sigue parcial: la auditoría encontró dependencias directas usadas por configuración de build/polyfills que no se deben retirar por falta de imports directos; falta validar con build y lint cuando el entorno permita correrlos.

## Onboarding, configuración y permisos — LUMII-919

- Onboarding `/onboarding/clinic`: tras login consulta `/api/businesses`; sin membresía activa muestra alta inicial; persiste ID retornado por backend. Guard Vue consulta membresías antes de montar páginas que consumen APIs tenant.
- Contexto centralizado conserva negocio activo si sigue autorizado, cambia a una membresía activa existente si la selección quedó obsoleta, y elimina IDs inválidos. No se establece un negocio ficticio.
- `/ortho/settings` tiene secciones general, operación, módulos, preferencias, usuarios/roles y capacidades. Configuración se guarda en backend; accesos a módulos reutilizan rutas existentes.
- Miembros y matriz de capacidades proceden del backend. Asociar usuario existente requiere Owner/Admin; invitaciones por email pendientes. La matriz refleja `BusinessAuthorization`, no permisos visuales inventados.
- Logo, publicación segura de archivos y notificaciones quedan pendientes por falta de soporte real.
- `PRODUCTION_BLOCKER: TEMPORARY_SETTINGS_AUTHORIZATION`: edición general temporal para cualquier membresía activa del negocio indicado; no concede permisos globales ni acceso a otro negocio. Debe sustituirse por capacidades granulares y superar pruebas de rol, revocación, IDOR, autoelevación, persistencia e aislamiento.
