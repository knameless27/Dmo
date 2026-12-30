<template>
  <div class="patient-detail-appointments">
    <div class="patient-detail-appointments__header">
      <div>
        <h3>Citas registradas</h3>
        <p class="patient-detail-appointments__subtitle">
          Historial y próximas citas agendadas para el paciente
        </p>
      </div>
      <span class="patient-detail-appointments__count">
        {{ appointments.length }} {{ appointments.length === 1 ? "cita" : "citas" }}
      </span>
    </div>

    <div v-if="appointments.length === 0" class="patient-detail-appointments__empty">
      <div class="empty-icon">
        <LumiiIcon name="calendar" :size="24" label="Sin citas" />
      </div>
      <strong>Sin citas registradas</strong>
      <span>Cuando se agenden citas aparecerán aquí con su estado y profesional.</span>
    </div>

    <div v-else class="patient-detail-appointments__table-wrap">
      <table class="patient-detail-appointments__table">
        <thead>
          <tr>
            <th>Fecha y hora</th>
            <th>Profesional</th>
            <th>Tratamiento</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="appt in appointments" :key="appt.id">
            <td class="cell-date">{{ formatDateTime(appt.starts_at) }}</td>
            <td>{{ appt.professional?.name || "Sin asignar" }}</td>
            <td>{{ appt.service?.name || "Sin asignar" }}</td>
            <td>
              <LumiiBadge :variant="statusVariant(appt.appointment_state.name)">
                {{ statusLabel(appt.appointment_state.name) }}
              </LumiiBadge>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import LumiiBadge from "@/components/LumiiBadge.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientDetailAppointments",
  components: { LumiiBadge, LumiiIcon },
  props: {
    appointments: { type: Array, default: () => [] },
  },
  methods: {
    formatDateTime(value) {
      if (!value) return "Sin fecha";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Bogota",
      }).format(date);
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
        scheduled: "brand",
        pending: "warning",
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
.patient-detail-appointments__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}

.patient-detail-appointments__header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.patient-detail-appointments__subtitle {
  margin: 3px 0 0;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.patient-detail-appointments__count {
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.76rem;
  font-weight: 600;
  white-space: nowrap;
}

.patient-detail-appointments__table-wrap {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow-x: auto;
  background: var(--color-surface);
}

.patient-detail-appointments__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.patient-detail-appointments__table th,
.patient-detail-appointments__table td {
  text-align: left;
  padding: 11px 14px;
  border-bottom: 1px solid var(--color-border);
}

.patient-detail-appointments__table th {
  background: var(--color-surface-secondary);
  font-weight: 700;
  color: var(--color-text-muted);
  font-size: 0.72rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.patient-detail-appointments__table tbody tr:last-child td {
  border-bottom: none;
}

.patient-detail-appointments__table tbody tr:hover {
  background: var(--color-surface-secondary);
}

.cell-date {
  font-weight: 600;
  color: var(--color-text-primary);
  white-space: nowrap;
}

.patient-detail-appointments__empty {
  padding: 36px 20px;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  color: var(--color-text-muted);
}

.empty-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--color-surface);
  color: var(--color-primary);
  margin-bottom: 4px;
}

.patient-detail-appointments__empty strong {
  color: var(--color-text-primary);
  font-size: 0.92rem;
}

.patient-detail-appointments__empty span {
  font-size: 0.82rem;
  max-width: 320px;
}
</style>
