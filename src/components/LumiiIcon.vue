<template>
  <span
    class="lumii-icon"
    :class="{ 'has-tooltip': tooltipLabel }"
    :data-tooltip="tooltipLabel"
    :style="{ '--lumii-icon-size': `${size}px` }"
    aria-hidden="true"
  >
    <i class="pi" :class="iconClass" aria-hidden="true"></i>
  </span>
</template>

<script>
const icons = {
  dashboard: ["pi-th-large", "Panel de control"],
  calendar: ["pi-calendar", "Calendario"],
  patients: ["pi-users", "Pacientes"],
  encounter: ["pi-file-edit", "Visita clínica"],
  treatment: ["pi-briefcase", "Tratamiento"],
  people: ["pi-user", "Profesionales"],
  services: ["pi-wrench", "Servicios"],
  procedure: ["pi-file", "Procedimiento"],
  consent: ["pi-check-square", "Consentimiento"],
  home: ["pi-home", "Inicio"],
  search: ["pi-search", "Buscar"],
  more: ["pi-ellipsis-h", "Más opciones"],
  settings: ["pi-cog", "Configuración"],
  theme: ["pi-palette", "Tema visual"],
  activity: ["pi-bolt", "Actividad"],
  plus: ["pi-plus", "Agregar"],
  close: ["pi-times", "Cerrar"],
  edit: ["pi-pencil", "Editar"],
  delete: ["pi-trash", "Eliminar"],
  view: ["pi-eye", "Ver detalles"],
  filter: ["pi-filter", "Filtrar"],
  clock: ["pi-clock", "Horario"],
  list: ["pi-list", "Lista"],
  print: ["pi-print", "Imprimir"],
  download: ["pi-download", "Descargar"],
  upload: ["pi-upload", "Subir archivo"],
  warning: ["pi-exclamation-triangle", "Advertencia"],
  info: ["pi-info-circle", "Información"],
  success: ["pi-check-circle", "Correcto"],
  check: ["pi-check-square", "Check"],
  building: ["pi-building", "Clínica"],
  logout: ["pi-sign-out", "Cerrar sesión"],
  menu: ["pi-bars", "Menú"],
  back: ["pi-arrow-left", "Volver"],
  next: ["pi-arrow-right", "Continuar"],
  chevron: ["pi-chevron-down", "Abrir opciones"],
  "chevron-left": ["pi-chevron-left", "Contraer navegación"],
  "chevron-right": ["pi-chevron-right", "Expandir navegación"],
  notifications: ["pi-bell", "Notificaciones"],
  globe: ["pi-globe", "Idioma y región"],
  email: ["pi-envelope", "Correo electrónico"],
  phone: ["pi-phone", "Teléfono"],
  lock: ["pi-lock", "Seguridad"],
};

export default {
  name: "LumiiIcon",
  props: {
    name: { type: String, required: true },
    size: { type: Number, default: 18 },
    label: { type: String, default: "" },
  },
  computed: {
    iconClass() {
      return icons[this.name]?.[0] || icons.activity[0];
    },
    tooltipLabel() {
      return this.label || icons[this.name]?.[1] || "Icono";
    },
  },
  data() {
    return { icons };
  },
};
</script>

<style scoped>
.lumii-icon {
  position: relative;
  display: inline-grid;
  flex: 0 0 auto;
  width: 1.15em;
  height: 1.15em;
  place-items: center;
  line-height: 1;
}

.lumii-icon > .pi {
  font-size: var(--lumii-icon-size, 1em);
  line-height: 1;
}

.has-tooltip::after {
  position: absolute;
  z-index: 1000;
  left: 50%;
  bottom: calc(100% + 0.55rem);
  width: max-content;
  max-width: min(16rem, 75vw);
  padding: 0.42rem 0.62rem;
  border: 1px solid #ffffff24;
  border-radius: 0.55rem;
  background: #173d36;
  box-shadow: 0 8px 22px #0d2e2630;
  color: #fff;
  content: attr(data-tooltip);
  font-family: inherit;
  font-size: 0.68rem;
  font-weight: 600;
  line-height: 1.2;
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 0.2rem);
  transition: opacity 130ms ease, transform 130ms ease;
  white-space: nowrap;
}

.has-tooltip::before {
  position: absolute;
  z-index: 1000;
  left: 50%;
  bottom: calc(100% + 0.23rem);
  border: 0.34rem solid transparent;
  border-top-color: #173d36;
  content: "";
  opacity: 0;
  pointer-events: none;
  transform: translate(-50%, 0.2rem);
  transition: opacity 130ms ease, transform 130ms ease;
}

.has-tooltip:hover::before,
.has-tooltip:focus-visible::before {
  opacity: 1;
  transform: translate(-50%, 0);
}

.has-tooltip:hover::after,
.has-tooltip:focus-visible::after {
  opacity: 1;
  transform: translate(-50%, 0);
}
</style>
