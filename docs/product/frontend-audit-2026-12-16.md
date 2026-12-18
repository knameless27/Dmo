# Auditoría frontend LUMII Ortho — 2026-12-16

## Método y límites de evidencia

Auditoría estática de las rutas declaradas en `src/router/main.js`, plantillas Vue, estilos por vista, tokens, componentes, dependencias y pruebas. Se intentó Playwright en el entorno actual; Chromium termina antes de abrir con `sandbox_host_linux.cc: Check failed: . shutdown: Operation not permitted`. No hay `chromium`, `chromium-browser` ni `google-chrome` en PATH. Por ello no se hicieron capturas ni se declara observación visual en ninguno de los ocho anchos solicitados. Los riesgos de overflow abajo se infieren de CSS y necesitan medición en navegador.

Anchos objetivo: 360, 375, 390, 430, 768, 1024, 1280 y 1440 px. La suite Playwright configura solo 390 px móvil y el preset desktop; no cubre el conjunto.

## Dependencias de formularios e instrucciones

- `vee-validate` 4 y `@vee-validate/rules` están en `package.json` y lockfile. Se usan en login, `RegisterForm`, `MainInput` y las reglas globales.
- No aparece Yup, Zod, Vuelidate ni FormKit instalado ni mencionado por los documentos del repositorio.
- El historial de instrucciones visible en esta sesión no nombra una librería exacta solicitada; solo menciona que había librerías de formularios solicitadas. El historial Git local muestra commits antiguos titulados sobre validaciones, pero no contiene el texto de aquellas instrucciones. No se inventa un nombre alternativo. Antes de añadir otra dependencia, se usará vee-validate ya instalada; si la solicitud original era otra librería, hace falta recuperar ese mensaje para confirmar cuál.
- El uso actual de vee-validate es parcial: login/RegisterForm usan `Form`, algunos campos usan `Field`, pero pacientes, profesionales, servicios, agenda, tratamientos y los módulos clínicos nuevos usan validación nativa/manual. No hay esquemas compartidos tipados ni FieldArray en uso.

## Rutas auditadas (lectura estática)

| Ruta | Tipo | Hallazgo principal |
|---|---|---|
| `/` | Pública | Contenido placeholder/stock y un mapa de 600 px inline; no es una landing de clínica configurable. En 360–430 se fuerza el mapa a ancho local, pero eso requiere verificar los ancestros. |
| `/login` | Pública | Formulario vee-validate básico; el layout de tarjeta sí limita ancho, falta validar visualmente foco/teclado y errores. |
| `/book_appointment` | Protegida | Calendario FullCalendar, modales y un flujo RegisterForm condicionado a estado login; hay textos heredados y formato fecha mixto. Riesgo de calendario ancho en 360–768. |
| `/ortho/patients` | Protegida | Tabla CSS de cinco columnas en desktop que se apila en móvil; detalle con mucha densidad dentro de modal. Formularios nativos, modal con min-width desktop cancelado solo en breakpoint. |
| `/ortho/professionals` | Protegida | Cards, formulario con disponibilidad y select múltiple; availability grid de 4 columnas baja a 2 en móvil; requiere revisión de foco/altura del select. |
| `/ortho/services` | Protegida | Cards, formulario y select múltiple. Formularios se reducen a una columna bajo 760 px, pero modal y controles requieren viewport testing. |
| `/ortho/agenda` | Protegida | Vista diaria móvil y calendario FullCalendar coexistentes; filtros y formulario adaptados bajo 700 px. Dos calendarios/vistas pueden duplicar información; necesita revisión real de interacción y overflow. |
| `/ortho/dashboard` | Protegida, demo | Centro de operaciones con métricas y datos SVG demo aislados; visualmente reconstruido, no son datos operativos. |
| `/ortho/treatments` | Protegida | Filtros fijan columnas mínimas 240+240 px en desktop; media query de 760 px las apila. Modal/form requiere medición. |
| `/ortho/treatments/:id` | Protegida | Grilla dos columnas y formularios con mínimo desktop; adapta bajo 700 px. Panel y acciones con densidad alta. |
| `/ortho/encounters` | Protegida, demo local | Formulario con ancho mínimo `min(680px, 82vw)`, una columna en móvil. Lista sin paginación; advertencia demo visible. |
| `/ortho/procedures` | Protegida, demo local | Catálogo adaptativo; editor multilinea. Campos dinámicos son texto separado por líneas y aún no producen captura por procedimiento en visitas. |
| `/ortho/consents` | Protegida, demo local | Plantillas/estados en cards, editor y preview; flujo de firma ocurre en visita, no aquí. Tabs ARIA incompletos como patrón de tabs; exportación e impresión locales. |
| `/forbidden` y fallback | Estado público | Texto simple responsive; sin problemas estructurales inferidos. |

## Hallazgos transversales

1. El cambio previo de color no constituyó un rework completo: sidebar inexistente, navegación usa menú plegable vertical, landing sigue genérica, vistas administrativas conservan el mismo patrón CRUD/card y no existe dashboard.
2. Los tokens son incompletos en la práctica: pacientes, profesionales y servicios todavía declaran colores de la paleta anterior; agenda y controles tienen colores hardcodeados. Hay dos sistemas visuales coexistiendo.
3. Varias vistas conservan reglas de escritorio (formularios 80–82vw con mínimos de 650–760 px, grids de tablas, calendarios). Sus media queries no prueban ausencia de scroll horizontal.
4. `MainInput`/`TextArea` dan etiqueta/ARIA, pero checkbox de contraseña, validación vee-validate y formulario nativo coexisten sin API común. MainInput aún mantiene estado duplicado (`phone`/vee Field) y el id global por secuencia no es estable ante remontajes.
5. `MainModal` se desplaza con overflow, pero no gestiona focus trap, retorno de foco, bloqueo del scroll de fondo ni drawer mobile.
6. No hay tabla compartida, paginación común, date/time picker, tabs accesibles reutilizables, confirm dialog, tooltip ni drawer. Loading/error/empty se usan de forma mixta.
7. La captura de firma muestra una advertencia legal; las firmas demo son data URL en localStorage y no sirven como evidencia legal o clínica.
8. La integración visual no se puede aprobar por inspección estática. Necesita ejecución Playwright en entorno con Chromium permitido y pruebas a cada ancho.

## Priorización de rework

- P0 arquitectura: unificar el sistema de formularios con vee-validate existente y esquemas; eliminar duplicación MainInput; unificar tokens/componentes base.
- P1 layout y responsive: layout autenticado con navegación lateral desktop y drawer móvil; adaptar grillas CRUD a tabla desktop y filas/card compactas móvil; calendario con modo móvil dedicado.
- P1 jerarquía: revisar cada módulo con encabezados compactos, barra de acciones/filtros, densidad y paneles contextuales; landing pública pasa a página informativa honesta mientras no haya API clínica.
- P1 QA: fixture de viewports en Playwright (360/375/390/430/768/1024/1280/1440), assertions de scrollWidth, navegación, formularios/modales y capturas. Ejecución pendiente del entorno navegador.

## Cambios posteriores a la auditoría (no implican aprobación)

- Se cambió la navegación autenticada a sidebar fija sobre escritorio (>=1101 px) y panel desplegable en móvil/tablet.
- Se transformó visualmente la tabla de pacientes en filas compactas en escritorio y tarjetas con rótulos en viewport móvil; profesionales, servicios y tratamientos pasan a filas/listados compactos.
- Dashboard demo y landing pública tienen una composición editorial propia.
- El modal pasa a bottom sheet en teléfonos, limita altura y añade ciclo de foco/scroll lock.
- Se añadió `responsive-audit.spec.js` para 13 rutas a los ocho anchos objetivo. Pendiente de ejecución por el bloqueo de Chromium; debe corregirse cualquier overflow que revele esa ejecución.
- `vee-validate` permanece como única librería detectada e integrada parcialmente. Se inicia el rework con lo instalado, sin inventar una dependencia distinta cuyo nombre no aparece en la instrucción recuperable.
- La ruta de visitas también captura valores para campos dinámicos de consentimientos y conserva el snapshot renderizado en el registro demo.
