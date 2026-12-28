<template>
  <div class="patient-detail-treatment">
    <div v-if="!treatment" class="patient-detail-treatment__empty">
      No hay tratamiento activo asignado.
    </div>
    <div v-else class="patient-detail-treatment__card">
      <div class="patient-detail-treatment__header">
        <h3>{{ treatment.name || treatment.treatment_name || "Tratamiento" }}</h3>
        <LumiiBadge :variant="statusVariant(treatment.status)">{{ statusLabel(treatment.status) }}</LumiiBadge>
      </div>
      <div class="patient-detail-treatment__row">
        <strong>Descripción:</strong>
        <span>{{ treatment.description || treatment.notes || "Sin descripción disponible." }}</span>
      </div>
      <div class="patient-detail-treatment__row">
        <strong>Estado:</strong>
        <span>{{ statusLabel(treatment.status) }}</span>
      </div>
      <div class="patient-detail-treatment__row">
        <strong>Inicio:</strong>
        <span>{{ formatDate(treatment.start_date || treatment.created_at) }}</span>
      </div>
      <div class="patient-detail-treatment__row">
        <strong>Próximo control:</strong>
        <span>{{ treatment.next_control || "-" }}</span>
      </div>
    </div>
  </div>
</template>
<script>
import LumiiBadge from "@/components/LumiiBadge.vue";

export default {
  name: "PatientDetailTreatment",
  components: { LumiiBadge },
  props: {
    patient: { type: Object, default: () => ({}) },
    treatments: { type: Array, default: () => [] },
  },
  computed: {
    treatment() {
      return (
        this.patient.current_treatment ||
        this.patient.active_treatment ||
        (this.treatments && this.treatments.find((t) => t.status === "active")) ||
        (this.treatments && this.treatments[0]) ||
        null
      );
    },
  },
  methods: {
    statusLabel(status) {
      const map = {
        planned: "Planificado",
        active: "Activo",
        paused: "Pausado",
        completed: "Finalizado",
        cancelled: "Cancelado",
      };
      return map[status] || status;
    },
    statusVariant(status) {
      const map = {
        planned: "primary",
        active: "success",
        paused: "neutral",
        completed: "neutral",
        cancelled: "danger",
      };
      return map[status] || "neutral";
    },
    formatDate(value) {
      if (!value) return "-";
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(value));
    },
  },
};
</script>
<style scoped>
.patient-detail-treatment__card {
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.patient-detail-treatment__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--color-border);
  padding-bottom: 10px;
}
.patient-detail-treatment__header h3 {
  margin: 0;
  font-size: 1.1rem;
}
.patient-detail-treatment__row {
  display: flex;
  gap: 8px;
}
.patient-detail-treatment__row strong {
  color: var(--color-text-muted);
  width: 150px;
  flex: 0 0 auto;
}
.patient-detail-treatment__empty {
  padding: 24px;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
