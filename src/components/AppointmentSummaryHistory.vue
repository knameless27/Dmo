<template>
  <section class="related-history" aria-label="Historial de citas del paciente">
    <header class="history-heading">
      <div><span class="history-kicker"><LumiiIcon name="calendar" /> ATENCIONES</span><h3>Historial de citas</h3></div>
      <span class="history-count">{{ appointments.length }}</span>
    </header>
    <p v-if="loading" class="history-state">Cargando citas del paciente…</p>
    <p v-else-if="error" class="history-state history-error">{{ error }}</p>
    <p v-else-if="appointments.length === 0" class="history-state">Este paciente no tiene citas registradas.</p>
    <div v-else class="history-list">
      <button v-for="appointment in sortedAppointments" :key="appointment.id" type="button" class="history-entry" :class="{ selected: String(appointment.id) === String(selectedAppointmentId) }" :aria-current="String(appointment.id) === String(selectedAppointmentId) ? 'true' : undefined" @click="$emit('select', appointment)">
        <span class="entry-date"><LumiiIcon name="calendar" /><time :datetime="appointment.starts_at">{{ formatDate(appointment.starts_at) }}</time></span>
        <span class="entry-main">
          <strong>{{ relationName(appointment.service) }}</strong>
          <small><LumiiIcon name="people" /> {{ relationName(appointment.professional) }}</small>
          <small><LumiiIcon name="treatment" /> {{ treatmentName(appointment) }}</small>
        </span>
        <span class="entry-status" :class="'status-' + (appointment.status || 'unknown')">{{ statusLabel(appointment.status) }}</span>
      </button>
    </div>
  </section>
</template>

<script>
import { DateTime } from "luxon";
import LumiiIcon from "@/components/LumiiIcon.vue";

const TIME_ZONE = "America/Bogota";

export default {
  name: "AppointmentSummaryHistory",
  components: { LumiiIcon },
  props: {
    appointments: { type: Array, default: () => [] },
    selectedAppointmentId: { type: [String, Number], default: "" },
    loading: { type: Boolean, default: false },
    error: { type: String, default: "" },
  },
  emits: ["select"],
  computed: {
    sortedAppointments() {
      return [...this.appointments].sort((a, b) => String(b.starts_at || "").localeCompare(String(a.starts_at || "")));
    },
  },
  methods: {
    formatDate(value) {
      if (!value) return "Fecha pendiente";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).setLocale("es-CO").toFormat("dd LLL yyyy · h:mm a");
    },
    relationName(relation) {
      if (!relation) return "Sin asignar";
      if (typeof relation === "string") return relation;
      return relation.name || relation.full_name || [relation.first_name, relation.last_name].filter(Boolean).join(" ") || "Sin asignar";
    },
    treatmentName(appointment) {
      const treatment = appointment.treatment || appointment.treatment_name || appointment.treatment_type;
      if (!treatment) return "Sin tratamiento asociado";
      return typeof treatment === "object" ? treatment.name || "Sin tratamiento asociado" : treatment;
    },
    statusLabel(status) {
      return ({ scheduled: "Programada", confirmed: "Confirmada", completed: "Realizada", cancelled: "Cancelada", no_show: "No asistió" })[status] || status || "Sin estado";
    },
  },
};
</script>

<style scoped>
.related-history { min-width:0; padding:1rem; border:1px solid #e3ece7; border-radius:1rem; background:#fff; }
.history-heading { display:flex; align-items:center; justify-content:space-between; gap:.75rem; margin-bottom:.8rem; }
.history-kicker { display:flex; align-items:center; gap:.4rem; color:#789087; font-size:.62rem; font-weight:800; letter-spacing:.12em; }
.history-heading h3 { margin:.3rem 0 0; color:#24463b; font-size:1rem; }
.history-count { display:grid; min-width:1.8rem; height:1.8rem; place-items:center; border-radius:50%; background:#edf5f0; color:#39755c; font-size:.72rem; font-weight:750; }
.history-state { margin:.4rem 0; padding:.8rem; border-radius:.7rem; background:#f7faf8; color:#71847b; font-size:.78rem; line-height:1.45; }
.history-error { background:#fff4f2; color:#a34d45; }
.history-list { display:grid; max-height:22rem; gap:.55rem; overflow:auto; padding:.1rem .2rem .1rem 0; }
.history-entry { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.45rem .7rem; width:100%; padding:.75rem; border:1px solid #e7eeea; border-radius:.75rem; background:#fff; color:#385247; text-align:left; cursor:pointer; transition:border-color .15s,background .15s,box-shadow .15s,transform .15s; }
.history-entry:hover { transform:translateY(-1px); border-color:#a7d0bb; background:#f8fcf9; box-shadow:0 5px 14px #24523a0d; }
.history-entry.selected { border-color:#469477; background:#eff8f2; box-shadow:inset 3px 0 #469477; }
.entry-date { grid-column:1/-1; display:flex; align-items:center; gap:.4rem; color:#6b8478; font-size:.68rem; font-weight:700; }
.entry-main { display:grid; min-width:0; gap:.32rem; }
.entry-main strong { overflow:hidden; color:#24463b; font-size:.8rem; text-overflow:ellipsis; white-space:nowrap; }
.entry-main small { display:flex; align-items:center; gap:.35rem; overflow:hidden; color:#7b8b84; font-size:.68rem; text-overflow:ellipsis; white-space:nowrap; }
.entry-main :deep(.lumii-icon) { width:.9rem; height:.9rem; font-size:.65rem; }
.entry-status { align-self:start; padding:.25rem .5rem; border-radius:2rem; background:#edf3ff; color:#5874b4; font-size:.62rem; font-weight:750; white-space:nowrap; }
.entry-status.status-confirmed { background:#e8f5ec; color:#27835a; }
.entry-status.status-completed { background:#eaf2ff; color:#436fba; }
.entry-status.status-cancelled { background:#fff0ee; color:#bc5b57; }
.entry-status.status-no_show { background:#fff5e5; color:#a56d19; }
@media(max-width:700px) { .related-history { padding:.8rem; } .history-list { max-height:16rem; } }
</style>
