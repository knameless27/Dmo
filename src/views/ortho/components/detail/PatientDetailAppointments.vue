<template>
  <div class="patient-detail-appointments">
    <div class="patient-detail-appointments__header">
      <h3>Citas registradas</h3>
    </div>
    <div v-if="appointments.length === 0" class="patient-detail-appointments__empty">
      No hay citas registradas.
    </div>
    <table v-else class="patient-detail-appointments__table">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Profesional</th>
          <th>Tratamiento</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="appt in appointments" :key="appt.id">
          <td>{{ formatDateTime(appt.scheduled_at) }}</td>
          <td>{{ appt.professional?.full_name || appt.professional_name || "-" }}</td>
          <td>{{ appt.treatment?.name || appt.treatment_name || "-" }}</td>
          <td>
            <LumiiBadge :variant="statusVariant(appt.status)">{{ statusLabel(appt.status) }}</LumiiBadge>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script>
import LumiiBadge from "@/components/LumiiBadge.vue";

export default {
  name: "PatientDetailAppointments",
  components: { LumiiBadge },
  props: {
    appointments: { type: Array, default: () => [] },
  },
  methods: {
    formatDateTime(value) {
      if (!value) return "Sin fecha";
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Bogota",
      }).format(new Date(value));
    },
    statusLabel(status) {
      const map = {
        scheduled: "Programada",
        pending: "Pendiente",
        completed: "Completada",
        cancelled: "Cancelada",
        no_show: "Inasistencia",
      };
      return map[status] || status;
    },
    statusVariant(status) {
      const map = {
        scheduled: "primary",
        pending: "neutral",
        completed: "success",
        cancelled: "danger",
        no_show: "danger",
      };
      return map[status] || "neutral";
    },
  },
};
</script>
<style scoped>
.patient-detail-appointments__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}
.patient-detail-appointments__table th,
.patient-detail-appointments__table td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid var(--color-border);
}
.patient-detail-appointments__table th {
  font-weight: 700;
  color: var(--color-text-muted);
  font-size: 0.78rem;
  text-transform: uppercase;
}
.patient-detail-appointments__empty {
  padding: 24px;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
