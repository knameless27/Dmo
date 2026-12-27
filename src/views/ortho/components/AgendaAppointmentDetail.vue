<template>
  <MainModal :show-modal="showModal" :default-button="false" @close-modal="emitClose">
    <div class="agenda-modal">
      <h2>Detalle de la cita</h2>
      <StateMessage v-if="loading" kind="loading" message="Cargando detalle..." />
      <StateMessage v-else-if="error" kind="error" :message="error" />
      <template v-else-if="detail.id">
        <p><strong>Paciente:</strong> {{ patientName(detail.patient) }}</p>
        <p><strong>Profesional:</strong> {{ relationName(detail.professional) }}</p>
        <p><strong>Servicio:</strong> {{ relationName(detail.service) }}</p>
        <p><strong>Fecha:</strong> {{ formatDateTime(detail.starts_at) }}–{{ formatTime(detail.ends_at) }}</p>
        <p><strong>Estado:</strong> <span class="status-pill" :class="`status-${detail.status}`">{{ statusLabel(detail.status) }}</span></p>
        <p><strong>Notas:</strong> {{ detail.notes || "Sin notas" }}</p>
        <p v-if="detail.reason"><strong>Motivo:</strong> {{ detail.reason }}</p>
        <section v-if="detail.events?.length" class="appointment-history" aria-label="Historial de cambios">
          <h3>Historial de cambios</h3>
          <ol>
            <li v-for="event in detail.events" :key="event.id">
              <p>
                <strong>{{ eventLabel(event.event_type) }}</strong>
                <span> · {{ event.actor?.name || "Usuario del negocio" }}</span>
                <time :datetime="event.created_at"> · {{ formatDateTime(event.created_at) }}</time>
              </p>
              <ul v-if="eventChanges(event).length">
                <li v-for="change in eventChanges(event)" :key="change">{{ change }}</li>
              </ul>
              <p v-if="event.reason"><strong>Motivo:</strong> {{ event.reason }}</p>
            </li>
          </ol>
        </section>
        <div v-if="['scheduled', 'confirmed'].includes(detail.status)" class="detail-actions">
          <button type="button" @click="emitEdit">Editar</button>
          <button type="button" @click="emitReschedule">Reprogramar</button>
          <button v-if="detail.status === 'scheduled'" type="button" @click="emitStatus('confirmed')">Confirmar</button>
          <button v-if="detail.status === 'scheduled' || detail.status === 'confirmed'" type="button" @click="emitStatus('completed')">Completar</button>
          <button v-if="detail.status === 'scheduled' || detail.status === 'confirmed'" type="button" @click="emitStatus('no_show')">No asistió</button>
          <button type="button" class="danger" @click="emitCancel">Cancelar cita</button>
        </div>
        <button type="button" @click="emitClose">Cerrar</button>
      </template>
    </div>
  </MainModal>
</template>

<script>
import { DateTime } from "luxon";
import MainModal from "@/components/MainModal.vue";
import StateMessage from "@/components/StateMessage.vue";

const TIME_ZONE = "America/Bogota";

export default {
  name: "AgendaAppointmentDetail",
  components: { MainModal, StateMessage },
  props: {
    showModal: { type: Boolean, default: false },
    detail: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false },
    error: { type: String, default: "" },
    patients: { type: Array, default: () => [] },
    professionals: { type: Array, default: () => [] },
    services: { type: Array, default: () => [] },
  },
  emits: [
    "close",
    "edit",
    "reschedule",
    "status",
    "cancel",
  ],
  methods: {
    emitClose() {
      this.$emit("close");
    },
    emitEdit() {
      this.$emit("edit");
    },
    emitReschedule() {
      this.$emit("reschedule");
    },
    emitStatus(status) {
      this.$emit("status", status);
    },
    emitCancel() {
      this.$emit("cancel");
    },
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
    formatTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).setLocale("es-CO").toFormat("h:mm a");
    },
    formatDateTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).setLocale("es-CO").toFormat("dd/LL/yyyy h:mm a");
    },
    statusLabel(status) {
      return ({
        scheduled: "Programada",
        confirmed: "Confirmada",
        completed: "Completada",
        cancelled: "Cancelada",
        no_show: "No asistió",
      })[status] || status || "Sin estado";
    },
    eventLabel(type) {
      return ({
        create: "Cita creada",
        edit: "Datos de la cita actualizados",
        professional: "Profesional modificado",
        time: "Horario modificado",
        status: "Estado actualizado",
        cancel: "Cita cancelada",
        completion: "Cita completada",
        no_show: "Paciente ausente",
        reschedule: "Cita reprogramada",
      })[type] || "Cita actualizada";
    },
    eventChanges(event) {
      const previous = event.old_values || {};
      const next = event.new_values || {};
      const changes = [];
      const value = (key, formatter = (item) => item ?? "Sin asignar") =>
        `${formatter(previous[key])} → ${formatter(next[key])}`;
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
.appointment-history { margin-top:1rem; padding-top:.75rem; border-top:1px solid var(--agenda-line); }
.appointment-history h3 { margin:0 0 .5rem; font-size:1rem; }
.appointment-history ol,.appointment-history ul { display:grid; gap:.45rem; padding-left:1.25rem; }
.appointment-history p { margin:.25rem 0; }
.appointment-history time { color:#74857e; font-size:.85rem; }
.detail-actions { display:flex; flex-wrap:wrap; gap:.6rem; justify-content:flex-end; margin-top:.5rem; }
.detail-actions button { padding:.65rem .85rem; font-size:.95rem; }
.status-pill { display:inline-flex; align-items:center; width:fit-content; padding:.28rem .65rem; border-radius:2rem; background:#eef3f1; color:#657971; font-size:.74rem; font-weight:700; }
.status-confirmed { background:#e8f5ec; color:#27835a; }
.status-completed { background:#eaf2ff; color:#436fba; }
.status-cancelled { background:#fff0ee; color:#bc5b57; }
.status-no_show { background:#fff5e5; color:#a56d19; }
.status-scheduled { background:#edf3ff; color:#5874b4; }
.danger { background:#fff0ee; color:#a94343; }
</style>
