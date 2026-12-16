# DMO — Design System

**Repositorios:** `Dmo-back` y `Dmo`.  
**Estado:** requisitos pendientes de implementar; no modificar código durante esta fase de planificación.

---

## 1. Alcance

Aplica al frontend SPA (`Dmo`) y a los componentes visuales expuestos por el backend cuando sea relevante. Objetivo: una interfaz consistente, accesible, mobile-first y mantenible.

---

## 2. Tokens de diseño

| Categoría | Tokens propuestos | Uso |
|-----------|-------------------|-----|
| Colores | Primario, secundario, éxito, advertencia, error, información, superficie, fondo, texto principal, texto secundario, texto inverso, borde | Colores de marca, estados, fondos, texto, bordes |
| Tipografía | Familia, tamaños (xs..xxxl), pesos, alturas de línea, letra espaciada | Títulos, cuerpo, etiquetas, subtítulos |
| Espaciado | Escala 0..12 (4px base), márgenes, rellenos, gaps | Layout, componentes, listas |
| Bordes | Radio (sm, md, lg, full), grosor, estilo | Botones, inputs, tarjetas, modales |
| Sombras | sm, md, lg, xl | Tarjetas, modales, dropdowns, tooltips |
| Breakpoints | xs, sm, md, lg, xl, xxl | Responsive layout |
| Z-index | base, dropdown, modal, tooltip, toast, overlay | Apilamiento de capas |

---

## 3. Paleta de colores

Se propone una paleta de marca definida por la clínica (colores primario y secundario) más colores semánticos:

- **Primario:** acción principal, marca.
- **Secundario:** acciones secundarias.
- **Éxito:** confirmaciones, estados positivos.
- **Advertencia:** atención, borradores pendientes.
- **Error:** errores, validaciones fallidas, acciones destructivas.
- **Información:** avisos, ayudas contextuales.
- **Superficie:** fondos de tarjetas, componentes elevados.
- **Fondo:** fondo general de la aplicación.
- **Texto principal:** títulos, contenido principal.
- **Texto secundario:** subtítulos, leyendas.
- **Texto inverso:** texto sobre fondos oscuros.
- **Borde:** divisores, contornos de inputs.

---

## 4. Componentes visuales compartidos

Un único sistema UI. No se instalan varias librerías visuales competidoras. Componentes requeridos:

| Componente | Estado | Notas |
|------------|--------|-------|
| Inputs (texto, email, número, fecha, hora, teléfono, contraseña) | Pendiente | Con validación visual y mensajes de error |
| Selects y autocompletado | Pendiente | Buscables, con grupo de opciones |
| Date pickers y time pickers | Pendiente | Formato DD/MM/YYYY, HH:mm |
| Botones (primario, secundario, ghost, peligro, outline) | Pendiente | Estados: default, hover, active, disabled, loading |
| Modales y dialogs | Pendiente | Scrollables en viewports estrechos, cierre con ESC y clic fuera |
| Dropdowns | Pendiente | Menús contextuales, selectores de acción |
| Tabs | Pendiente | Navegación dentro de vistas |
| Toasts / notificaciones | Pendiente | Éxito, error, advertencia, información |
| Tooltips | Pendiente | Ayudas contextuales cortas |
| Data tables | Pendiente | Ordenación, paginación, búsqueda, filas vacías |
| Paginación | Pendiente | Controles de página, por página |
| Formularios | Pendiente | Agrupados por secciones, validación por campo |
| Carga / skeletons / spinners | Pendiente | Estados de carga de página y de sección |
| Diálogos de confirmación | Pendiente | Acciones destructivas |
| Badges y etiquetas | Pendiente | Estados de cita, tratamiento, pago |
| Avatar y imagen de perfil | Pendiente | Fallback con iniciales |

---

## 5. Reglas de uso

- Los componentes consumen tokens de diseño, no valores hardcodeados.
- Cada componente maneja estados: vacío, carga, error, éxito.
- Formularios muestran mensajes de error junto al campo correspondiente.
- Navegación mobile usable con una mano; áreas táctiles mínimas 44×44 px.
- Sin scroll horizontal en móvil.
- Internacionalización: solo español activo; formatos para Latinoamérica/Colombia.

---

## 6. Accesibilidad

- Contraste WCAG AA mínimo.
- Navegación por teclado completa.
- Etiquetas ARIA en componentes complejos.
- Foco visible en todos los elementos interactivos.
- Textos alternativos en imágenes.

---

## 7. Estado actual

- No existe design system documentado.
- Hay múltiples librerías visuales candidatas sin decisión consolidada.
- Los componentes están dispersos y no comparten tokens.

---

**Confirmación:** este documento es de planificación. No modifica código funcional, no instala dependencias, no hace commits ni push.
