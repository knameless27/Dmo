# LUMII Ortho — sistema visual

**Estado:** tokens y primera capa global implementados; aplicación transversal parcial. La validación visual queda pendiente porque Chromium no inicia bajo el sandbox disponible.

## Dirección

Modern Healthcare · Human-centered SaaS. Interfaz clínica premium y funcional, con jerarquía legible, densidad de trabajo y superficies suaves. Las composiciones varían según la tarea; los componentes comparten tokens y estados.

## Tokens CSS

Los tokens viven en `src/styles/main.css` y son consumidos por los componentes y vistas migrados.

| Grupo | Tokens base |
|---|---|
| Marca | `--color-brand-950: #173D46`, `--color-brand-800: #205660`, `--color-brand-700: #287D79`, `--color-brand-500: #399A91`, `--color-brand-300: #70BDB1` |
| Neutrales | background `#F5F7F6`, surface `#FFFFFF`, secondary `#EDF1EF`, border `#DCE4E0`, text `#263B40`, muted `#718087` |
| Estados | success `#238568`, warning `#D69A36`, danger `#D65F63`, info `#5484B9`; fondos suaves definidos en CSS |
| Tipografía | Plus Jakarta Sans; caption 11, small 12, body 14, H3 18, H2 22, H1 28, display 32 px; números tabulares |
| Espaciado | `--space-1..12`: 4, 8, 12, 16, 20, 24, 32, 40, 48 px |
| Radios | 6, 8, 12, 16, 20 px y full |

La fuente se carga desde Google Fonts y conserva fallback sans-serif. Sin conexión, el fallback mantiene legibilidad.

## Temas

`src/@core/theme.js` guarda la preferencia `light`, `dark` o `system` en `localStorage`, aplica el tema resuelto en `documentElement[data-theme]` y escucha cambios de preferencia del sistema. El tema oscuro tiene tokens propios y ajustes para superficies, calendario, Toastification y pantallas migradas. Algunas vistas heredadas mantienen declaraciones de color locales, así que aún no se declara cobertura dark global completa.

## Layout

- Header autenticado de 64 px (58 px en móvil); sidebar con anchos de 248 y 72 px en escritorio.
- Sidebar colapsable y persistente en el navegador; navegación móvil inferior para Inicio, Agenda, Pacientes y Más.
- Tablet y móvil abren navegación en un panel; el contenido reserva el espacio de la navegación inferior y respeta safe-area.
- Los módulos clínicos nuevos tienen composiciones adaptadas a propósito; la agenda muestra listado diario en móvil.

## Componentes compartidos

| Componente | Estado actual |
|---|---|
| `LumiiButton`, `LumiiIcon`, `LumiiBadge`, `FormField` | Base compartida implementada; adopción parcial |
| `MainInput`, `TextArea` | Etiquetas/errores accesibles; integración vee-validate en progreso |
| `MainModal`, `StateMessage`, `MainLoader` | Existentes con mejoras responsive/estados; falta normalizar APIs en todas las vistas |
| Agenda/calendario, tablas, selects, date picker, drawer, tooltip, pagination | Conservan patrones locales; consolidación pendiente |

No se añadió otra librería visual. En el package existente constan `vee-validate` y `@vee-validate/rules`; el historial recuperable no indica nombres adicionales de formularios solicitados.

## Calidad y cobertura

- Están definidas pruebas E2E que recorren rutas y viewports 360, 375, 390, 430, 768, 1024, 1280 y 1440 px para detectar overflow.
- Playwright no pudo arrancar Chromium por `sandbox_host_linux.cc: Check failed ... Operation not permitted`; no hay capturas ni aprobación visual/responsive.
- En escritorio el contenido compensa el sidebar; en tablet la navegación cambia a panel; en móvil usa barra inferior. La ausencia de inspección real deja pendientes solapes, contraste visual contextual, modales complejos y regresiones específicas de viewport.
- LUMII Patient no tiene rutas en el router actual; no se inventaron rutas ni una aplicación separada.
- Páginas registradas: acceso, landing pública, solicitud de cita, estado de acceso/403, dashboard, agenda, pacientes, profesionales, servicios, tratamientos y detalle, visitas, procedimientos y consentimientos.

## Trabajo pendiente

Completar migración visual de vistas heredadas, formularios y componentes; revisar estados dark en cada módulo y obtener capturas en un entorno con navegador habilitado. No declarar responsive aprobado hasta ejecutar la matriz de viewports.
