<template>
  <MainModal :show-modal="showModal" :default-button="false" modal-class="agenda-detail-modal" modal-width="min(80rem, calc(100vw - 2rem))" @close-modal="emitClose">
    <div class="agenda-modal">
      <header class="modal-heading">
        <div>
          <span class="eyebrow">
            DETALLE DE CITA</span>
          <h2>{{ detail.id ? patientName(detail.patient) : 'Detalle de la cita' }}</h2>
          <p v-if="detail.id" class="heading-date"><LumiiIcon name="clock" /> {{ formatDateTime(detail.starts_at) }} <span v-if="detail.ends_at">— {{ formatTime(detail.ends_at) }}</span></p>
        </div>
        <button type="button" class="close-button" aria-label="Cerrar detalle" @click="emitClose"><LumiiIcon name="close" /></button>
      </header>

      <StateMessage v-if="loading" kind="loading" message="Cargando detalle..." />
      <StateMessage v-else-if="error" kind="error" :message="error" />
      <template v-else-if="detail.id">
        <section class="overview-panel">
          <div class="overview-top">
            <div><span class="eyebrow">RESUMEN DE LA ATENCIÓN</span><h3>{{ relationName(detail.service) }}</h3></div>
            <span class="status-pill" :class="`status-${detail.status}`">{{ statusLabel(detail.status) }}</span>
          </div>
          <div class="info-grid">
            <article class="info-item"><span class="info-icon"><LumiiIcon name="people" /></span><div><small>Profesional</small><strong>{{ relationName(detail.professional) }}</strong></div></article>
            <article class="info-item"><span class="info-icon"><LumiiIcon name="clock" /></span><div><small>Horario</small><strong>{{ formatTime(detail.starts_at) }}<template v-if="detail.ends_at"> – {{ formatTime(detail.ends_at) }}</template></strong><small>{{ formatDate(detail.starts_at) }}</small></div></article>
            <article class="info-item"><span class="info-icon"><LumiiIcon name="treatment" /></span><div><small>Tratamiento</small><strong>{{ treatmentName(detail) }}</strong></div></article>
            <article class="info-item"><span class="info-icon"><LumiiIcon name="patients" /></span><div><small>Paciente</small><strong>{{ patientName(detail.patient) }}</strong></div></article>
          </div>
          <div v-if="detail.notes || detail.reason" class="appointment-notes">
            <p v-if="detail.notes"><strong>Notas</strong><span>{{ detail.notes }}</span></p>
            <p v-if="detail.reason"><strong>Motivo</strong><span>{{ detail.reason }}</span></p>
          </div>
        </section>

        <aside v-if="['scheduled', 'confirmed'].includes(detail.status)" class="actions-panel" aria-label="Acciones de la cita">
          <div v-if="['scheduled', 'confirmed'].includes(detail.status)" class="action-grid">
            <button type="button" class="action-card" aria-label="Editar cita" title="Editar cita · Actualizar sus datos" @click="emitEdit"><LumiiIcon name="edit" label="Editar cita · Actualizar sus datos" /></button>
            <button type="button" class="action-card" aria-label="Reprogramar cita" title="Reprogramar · Cambiar fecha u hora" @click="emitReschedule"><LumiiIcon name="calendar" label="Reprogramar · Cambiar fecha u hora" /></button>
            <button type="button" class="action-card action-success" aria-label="Iniciar consulta" title="Iniciar o recuperar consulta" :disabled="startingEncounter" @click="$emit('start-encounter')"><LumiiIcon name="activity" label="Iniciar consulta" /></button>
            <button v-if="detail.status === 'scheduled'" type="button" class="action-card action-success" aria-label="Confirmar cita" title="Confirmar cita" @click="emitStatus('confirmed')"><LumiiIcon name="success" label="Confirmar cita" /></button>
            <button type="button" class="action-card action-success" aria-label="Completar cita" title="Completar cita · Registrar la atención" @click="emitStatus('completed')"><LumiiIcon name="check" label="Completar cita · Registrar la atención" /></button>
            <button type="button" class="action-card action-warning" aria-label="Registrar que no asistió" title="No asistió · Registrar la ausencia" @click="emitStatus('no_show')"><LumiiIcon name="warning" label="No asistió · Registrar la ausencia" /></button>
            <button type="button" class="action-card action-danger" aria-label="Cancelar cita" title="Cancelar cita" @click="emitCancel"><LumiiIcon name="close" label="Cancelar cita" /></button>
          </div>
          <StateMessage v-if="encounterStartError" kind="error" :message="encounterStartError" />
        </aside>

        <EntityChangeHistory :entries="historyEntries" title="Cambios de esta cita" empty-message="Esta cita todavía no tiene cambios registrados." />
      </template>
    </div>
  </MainModal>
</template>

<script>
import { DateTime } from "luxon";
import MainModal from "@/components/MainModal.vue";
import StateMessage from "@/components/StateMessage.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "AgendaAppointmentDetail",
  components: { MainModal, StateMessage, LumiiIcon },
  props: {
    showModal: { type: Boolean, default: false },
    detail: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false },
    error: { type: String, default: "" },
    patients: { type: Array, default: () => [] },
    professionals: { type: Array, default: () => [] },
    services: { type: Array, default: () => [] },
    patientHistoryLoading: { type: Boolean, default: false },
    patientHistoryError: { type: String, default: "" },
    startingEncounter: { type: Boolean, default: false },
    encounterStartError: { type: String, default: "" },
    timezone: { type: String, default: "America/Bogota" },
  },
  emits: ["close", "edit", "reschedule", "status", "cancel", "select-appointment", "start-encounter"],
  computed: {
    historyEntries() {
      return (this.detail.events || []).map((event, index) => ({
        id: event.id || `${event.event_type || "change"}-${event.created_at || index}`,
        title: this.eventLabel(event.event_type),
        actor: event.actor?.name || "Usuario del negocio",
        timestamp: event.created_at,
        reason: event.reason,
        icon: this.eventIcon(event.event_type),
        changes: this.eventChanges(event),
      }));
    },
  },
  methods: {
    emitClose() { this.$emit("close"); },
    emitEdit() { this.$emit("edit"); },
    emitReschedule() { this.$emit("reschedule"); },
    emitStatus(status) { this.$emit("status", status); },
    emitCancel() { this.$emit("cancel"); },
    patientName(patient) {
      if (!patient) return "Paciente";
      if (typeof patient === "string") return patient;
      return patient.full_name || [patient.first_name, patient.last_name].filter(Boolean).join(" ") || patient.name || "Paciente";
    },
    relationName(relation) {
      if (!relation) return "Sin asignar";
      if (typeof relation === "string") return relation;
      return relation.name || relation.full_name || [relation.first_name, relation.last_name].filter(Boolean).join(" ") || "Sin asignar";
    },
    treatmentName(appointment) {
      const treatment = appointment.treatment || appointment.treatment_name || appointment.treatment_type;
      return !treatment ? "Sin tratamiento asociado" : typeof treatment === "object" ? this.relationName(treatment) : treatment;
    },
    formatTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(this.timezone).setLocale("es-CO").toFormat("h:mm a");
    },
    formatDate(value) {
      if (!value) return "Fecha pendiente";
      return DateTime.fromISO(value, { setZone: true }).setZone(this.timezone).setLocale("es-CO").toFormat("dd LLL yyyy");
    },
    formatDateTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(this.timezone).setLocale("es-CO").toFormat("dd LLL yyyy · h:mm a");
    },
    statusLabel(status) {
      return ({ scheduled: "Programada", confirmed: "Confirmada", completed: "Completada", cancelled: "Cancelada", no_show: "No asistió" })[status] || status || "Sin estado";
    },
    eventLabel(type) {
      return ({ create: "Cita creada", edit: "Datos de la cita actualizados", professional: "Profesional modificado", time: "Horario modificado", status: "Estado actualizado", cancel: "Cita cancelada", completion: "Cita completada", no_show: "Paciente ausente", reschedule: "Cita reprogramada" })[type] || "Cita actualizada";
    },
    eventIcon(type) {
      return ({ create: "calendar", edit: "edit", professional: "people", time: "clock", status: "activity", cancel: "close", completion: "success", no_show: "warning", reschedule: "calendar" })[type] || "activity";
    },
    eventChanges(event) {
      const previous = event.old_values || {};
      const next = event.new_values || {};
      const changes = [];
      const value = (key, formatter = (item) => item ?? "Sin asignar") => `${formatter(previous[key])} → ${formatter(next[key])}`;
      const changed = (key) => previous[key] !== next[key];
      if (!event.old_values) {
        changes.push(`Paciente: ${this.resourceLabel("patient", next.patient_id)}`);
        changes.push(`Profesional: ${this.resourceLabel("professional", next.professional_id)}`);
        changes.push(`Servicio: ${this.resourceLabel("service", next.service_id)}`);
        if (next.starts_at) changes.push(`Horario: ${this.formatDateTime(next.starts_at)}–${this.formatTime(next.ends_at)}`);
        if (next.status) changes.push(`Estado: ${this.statusLabel(next.status)}`);
        return changes;
      }
      if (changed("patient_id")) changes.push(`Paciente: ${value("patient_id", (id) => this.resourceLabel("patient", id))}`);
      if (changed("professional_id")) changes.push(`Profesional: ${value("professional_id", (id) => this.resourceLabel("professional", id))}`);
      if (changed("service_id")) changes.push(`Servicio: ${value("service_id", (id) => this.resourceLabel("service", id))}`);
      if (changed("starts_at") || changed("ends_at")) {
        const interval = (start, end) => start ? `${this.formatDateTime(start)}–${this.formatTime(end)}` : "Sin horario";
        changes.push(`Horario: ${interval(previous.starts_at, previous.ends_at)} → ${interval(next.starts_at, next.ends_at)}`);
      }
      if (changed("status")) changes.push(`Estado: ${this.statusLabel(previous.status)} → ${this.statusLabel(next.status)}`);
      if (changed("notes")) changes.push("Notas administrativas actualizadas");
      return changes;
    },
    resourceLabel(type, id) {
      if (!id) return "Sin asignar";
      const current = this.detail[type];
      if (current && String(current.id) === String(id)) return this.relationName(current);
      const collection = type === "patient" ? this.patients : type === "professional" ? this.professionals : this.services;
      const match = collection.find((item) => String(item.id) === String(id));
      return match ? this.relationName(match) : `ID ${id}`;
    },
  },
};
</script>

<style scoped>
.agenda-modal { position:relative; width:100%; max-height:min(88vh,58rem); overflow:auto; padding:.25rem 3.55rem .5rem .2rem; color:#29483b; }
.modal-heading,.overview-top,.section-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; }
.modal-heading { margin-bottom:1.1rem; }
.modal-heading h2 { margin:.35rem 0 .25rem; color:#244638; font-size:1.55rem; }
.eyebrow { display:flex; align-items:center; gap:.4rem; color:#789087; font-size:.62rem; font-weight:800; letter-spacing:.12em; }
.heading-date { display:flex; align-items:center; gap:.38rem; margin:0; color:#73867c; font-size:.82rem; }
.close-button { display:grid; width:2.25rem; height:2.25rem; flex:0 0 auto; place-items:center; padding:0; border-radius:50%; background:#fff; color:#688075; cursor:pointer; transition:background .15s,transform .15s; }
.close-button :deep(.lumii-icon) { display:grid; width:1.15em; height:1.15em; place-items:center; margin:0; }
.overview-panel,.actions-panel { margin-bottom:1rem; padding:1rem; border:1px solid #e3ece7; border-radius:1rem; background:linear-gradient(135deg,#fbfdfb,#f5faf6); }
.overview-panel { padding:.65rem .75rem; border-radius:.85rem; }
.overview-top { align-items:center; margin-bottom:.55rem; }
.overview-top h3,.section-heading h3 { margin:.3rem 0 0; color:#284b3c; font-size:1.05rem; }
.status-pill { display:inline-flex; padding:.35rem .7rem; border-radius:2rem; background:#edf3ff; color:#5874b4; font-size:.7rem; font-weight:750; white-space:nowrap; }
.status-confirmed { background:#e8f5ec; color:#27835a; }.status-completed { background:#eaf2ff; color:#436fba; }.status-cancelled { background:#fff0ee; color:#bc5b57; }.status-no_show { background:#fff5e5; color:#a56d19; }
.info-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:.4rem; }
.info-item { display:flex; min-width:0; align-items:center; gap:.45rem; padding:.45rem .5rem; border:1px solid #e8efea; border-radius:.65rem; background:#fff; }
.info-icon,.action-icon { display:grid; width:1.7rem; height:1.7rem; flex:0 0 auto; place-items:center; border-radius:.55rem; color:#438267; font-size:.82rem; }
.info-item>div { display:grid; min-width:0; gap:.1rem; }.info-item small { color:#839188; font-size:.6rem; }.info-item strong { overflow-wrap:anywhere; color:#385649; font-size:.7rem; }
.appointment-notes { display:grid; gap:.35rem; margin-top:.45rem; }.appointment-notes p { display:grid; gap:.12rem; margin:0; padding:.45rem .55rem; border-radius:.55rem; background:#fff; color:#6c8075; font-size:.7rem; }.appointment-notes strong { color:#456657; font-size:.62rem; }
.actions-panel { position:absolute; z-index:3; top:3.1rem; right:.15rem; padding:.45rem; border:1px solid #e3ece7; border-radius:1rem; background:#fff; box-shadow:0 8px 24px #244b3618; }.action-grid { display:flex; flex-direction:column; align-items:center; gap:.45rem; }
.action-card { display:grid; width:2.55rem; height:2.55rem; place-items:center; padding:0; border:1px solid #e5ede8; border-radius:.8rem; background:#fff; color:#438267; cursor:pointer; transition:transform .15s,border-color .15s,background .15s,box-shadow .15s; }
.action-card:hover { transform:translateX(-2px); border-color:#9bc8ad; background:#f3faf5; box-shadow:0 5px 14px #244b3612; }.action-card :deep(.lumii-icon) { display:grid; width:1.15em; height:1.15em; place-items:center; margin:0; }
.action-card :deep(.lumii-icon.has-tooltip)::after { top:50%; right:calc(100% + .55rem); bottom:auto; left:auto; transform:translate(-.2rem,-50%); }
.action-card:hover :deep(.lumii-icon.has-tooltip)::after { transform:translate(0,-50%); }
.action-card :deep(.lumii-icon.has-tooltip)::before { top:50%; right:calc(100% + .23rem); bottom:auto; left:auto; border: .34rem solid transparent; border-left-color:#173d36; transform:translate(-.2rem,-50%); }
.action-card:hover :deep(.lumii-icon.has-tooltip)::before { transform:translate(0,-50%); }
.action-success .action-icon { background:#eaf7ef; color:#2b9360; }.action-warning .action-icon { background:#fff6e8; color:#bc852f; }.action-danger .action-icon { background:#fff0ee; color:#bb5c56; }.action-danger:hover { border-color:#e5aaa4; background:#fffafa; }
.histories-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); align-items:start; gap:.8rem; }
@media(max-width:900px) { .info-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }.histories-grid { grid-template-columns:1fr; } }
@media(max-width:600px) { .agenda-modal { width:100%; padding-right:3.4rem; }.modal-heading h2 { font-size:1.25rem; }.overview-panel { padding:.55rem; }.info-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }.actions-panel { right:.1rem; padding:.35rem; }.action-card { width:2.3rem; height:2.3rem; } }
</style>
