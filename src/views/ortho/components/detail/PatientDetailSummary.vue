<template>
  <div class="patient-detail-summary">
    <div class="patient-detail-summary__grid">
      <div class="patient-detail-summary__card">
        <div class="patient-detail-summary__label">Profesional asignado</div>
        <div class="patient-detail-summary__value">{{ professional || "Sin asignar" }}</div>
      </div>
      <div class="patient-detail-summary__card">
        <div class="patient-detail-summary__label">Tratamiento actual</div>
        <div class="patient-detail-summary__value">{{ currentTreatment || "Sin tratamiento activo" }}</div>
      </div>
      <div class="patient-detail-summary__card">
        <div class="patient-detail-summary__label">Fecha de ingreso</div>
        <div class="patient-detail-summary__value">{{ patient.created_at ? formatDate(patient.created_at) : "-" }}</div>
      </div>
      <div class="patient-detail-summary__card">
        <div class="patient-detail-summary__label">Próxima cita</div>
        <div class="patient-detail-summary__value">{{ nextAppointment || "Sin cita programada" }}</div>
      </div>
      <div class="patient-detail-summary__card">
        <div class="patient-detail-summary__label">Visitas registradas</div>
        <div class="patient-detail-summary__value">{{ visitCount }}</div>
      </div>
      <div class="patient-detail-summary__card">
        <div class="patient-detail-summary__label">Saldo pendiente</div>
        <div class="patient-detail-summary__value">{{ pendingBalance }}</div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: "PatientDetailSummary",
  props: {
    patient: { type: Object, default: () => ({}) },
    appointments: { type: Array, default: () => [] },
    treatments: { type: Array, default: () => [] },
    payments: { type: Array, default: () => [] },
  },
  computed: {
    professional() {
      const prof = this.patient.professional || this.patient.assigned_professional;
      if (prof) return prof.full_name || prof.name || "Profesional";
      const firstAppt = (this.appointments || [])[0];
      return firstAppt && firstAppt.professional ? firstAppt.professional.full_name || firstAppt.professional.name : "Sin asignar";
    },
    currentTreatment() {
      const t = this.patient.current_treatment || (this.treatments && this.treatments.find((x) => x.status === "active"));
      return t ? (t.name || t.treatment_name || "Tratamiento activo") : "Sin tratamiento activo";
    },
    nextAppointment() {
      const upcoming = (this.appointments || []).find((a) => a.status === "scheduled" || a.status === "pending");
      return upcoming ? upcoming.scheduled_at : "Sin cita programada";
    },
    visitCount() {
      return (this.appointments || []).length;
    },
    pendingBalance() {
      const bal = this.patient.pending_balance ?? this.patient.saldo_pendiente ?? 0;
      return Number(bal || 0).toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    },
  },
  methods: {
    formatDate(value) {
      if (!value) return "-";
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(value));
    },
  },
};
</script>
<style scoped>
.patient-detail-summary__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
}
.patient-detail-summary__card {
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.patient-detail-summary__label {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
}
.patient-detail-summary__value {
  font-size: 1rem;
  color: var(--color-text-primary);
  font-weight: 600;
}
@media (max-width: 760px) {
  .patient-detail-summary__grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
