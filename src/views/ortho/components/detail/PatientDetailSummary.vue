<template>
  <div class="patient-detail-summary">
    <div class="patient-detail-summary__grid">
      <div
        v-for="item in summaryCards"
        :key="item.key"
        class="patient-detail-summary__card"
        :class="item.tone ? `tone-${item.tone}` : ''"
      >
        <div class="patient-detail-summary__top">
          <span class="patient-detail-summary__label">{{ item.label }}</span>
          <span class="patient-detail-summary__icon">
            <LumiiIcon :name="item.icon" :size="15" :label="item.label" />
          </span>
        </div>
        <div class="patient-detail-summary__value">{{ item.value }}</div>
        <div v-if="item.hint" class="patient-detail-summary__hint">
          {{ item.hint }}
        </div>
      </div>
      <div v-if="patient.administrative_notes" class="patient-detail-summary__card summary">
        <div class="patient-detail-summary__top">
          <span class="patient-detail-summary__label"
            >Notas administrativas</span
          >
          <span class="patient-detail-summary__icon">
            <LumiiIcon
              name="activity"
              :size="15"
              label="notas administrativas"
            />
          </span>
        </div>
        <div class="patient-detail-summary__value">
          {{ patient.administrative_notes }}
        </div>
      </div>
    </div>
    <section v-if="patient.medical_record_accessible" class="patient-medical-record">
      <h3>Historial médico</h3>
      <dl>
        <div v-for="field in medicalFields" :key="field.key">
          <dt>{{ field.label }}</dt>
          <dd>{{ patient[field.key] || emptyMedicalValue(field.key) }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>

<script>
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientDetailSummary",
  components: { LumiiIcon },
  props: {
    patient: { type: Object, default: () => ({}) },
    appointments: { type: Array, default: () => [] },
    treatments: { type: Array, default: () => [] },
    payments: { type: Array, default: () => [] },
  },
  data() {
    return {
      medicalFields: [
        { key: "allergies", label: "Alergias" },
        { key: "medical_history", label: "Antecedentes médicos" },
        { key: "current_medications", label: "Medicamentos actuales" },
        { key: "relevant_conditions", label: "Enfermedades relevantes" },
        { key: "clinical_alerts", label: "Alertas clínicas" },
      ],
    };
  },
  computed: {
    professional() {
      const prof =
        this.patient.professional || this.patient.assigned_professional;
      if (prof) return prof.full_name || prof.name || "Profesional";
      const firstAppt = (this.appointments || [])[0];
      return firstAppt && firstAppt.professional
        ? firstAppt.professional.full_name || firstAppt.professional.name
        : "Sin asignar";
    },
    currentTreatment() {
      const t =
        this.patient.current_treatment ||
        (this.treatments && this.treatments.find((x) => x.status === "active"));
      return t
        ? t.name || t.treatment_name || "Tratamiento activo"
        : "Sin tratamiento activo";
    },
    nextAppointment() {
      const upcoming = (this.appointments || []).find(
        (a) => a.status === "scheduled" || a.status === "pending",
      );
      return upcoming
        ? this.formatDateTime(upcoming.scheduled_at)
        : "Sin cita programada";
    },
    visitCount() {
      return (this.appointments || []).length;
    },
    rawBalance() {
      return (
        Number(
          this.patient.pending_balance ?? this.patient.saldo_pendiente ?? 0,
        ) || 0
      );
    },
    pendingBalance() {
      return `$ ${this.rawBalance.toLocaleString("es-CO", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`;
    },
    summaryCards() {
      return [
        {
          key: "professional",
          label: "Profesional asignado",
          value: this.professional || "Sin asignar",
          icon: "people",
          tone: "brand",
        },
        {
          key: "treatment",
          label: "Tratamiento actual",
          value: this.currentTreatment,
          icon: "treatment",
          tone: "info",
        },
        {
          key: "nextAppointment",
          label: "Próxima cita",
          value: this.nextAppointment,
          icon: "clock",
          tone: "brand",
        },
        {
          key: "createdAt",
          label: "Fecha de ingreso",
          value: this.patient.created_at
            ? this.formatDate(this.patient.created_at)
            : "-",
          icon: "calendar",
          tone: "neutral",
        },
        {
          key: "visits",
          label: "Visitas registradas",
          value: `${this.visitCount} ${
            this.visitCount === 1 ? "cita" : "citas"
          }`,
          icon: "activity",
          tone: "neutral",
        },
        {
          key: "balance",
          label: "Saldo pendiente",
          value: this.pendingBalance,
          hint: this.rawBalance > 0 ? "Pendiente por recaudar" : "Al día",
          icon: "globe",
          tone: this.rawBalance > 0 ? "warning" : "success",
        },
      ];
    },
  },
  methods: {
    emptyMedicalValue(key) {
      return key === "clinical_alerts" ? "Sin alertas registradas" : "Sin información registrada";
    },
    formatDate(value) {
      if (!value) return "-";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(
        date,
      );
    },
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
  },
};
</script>

<style scoped>
.patient-detail-summary {
  min-width: 0;
  max-width: 100%;
}

.patient-detail-summary__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.patient-medical-record {
  margin-top: 16px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.patient-medical-record h3 {
  margin: 0 0 12px;
  font-size: 0.95rem;
}

.patient-medical-record dl {
  display: grid;
  gap: 12px;
  margin: 0;
}

.patient-medical-record dl div {
  display: grid;
  grid-template-columns: minmax(10rem, 0.6fr) 1.4fr;
  gap: 12px;
}

.patient-medical-record dt {
  color: var(--color-text-secondary);
  font-size: 0.82rem;
  font-weight: 600;
}

.patient-medical-record dd {
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.patient-detail-summary__card {
  min-width: 0;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: var(--shadow-sm);
  transition: transform 0.15s ease, box-shadow 0.15s ease,
    border-color 0.15s ease;
}

.patient-detail-summary__card.summary {
  grid-column: 1 / -1;
}

.patient-detail-summary__card.summary .patient-detail-summary__value {
  font-size: 0.92rem;
  font-weight: 500;
  line-height: 1.55;
  white-space: pre-wrap;
}

.patient-detail-summary__card:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
  border-color: var(--color-brand-300);
}

.patient-detail-summary__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.patient-detail-summary__label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
}

.patient-detail-summary__icon {
  width: 30px;
  height: 30px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  flex: 0 0 auto;
}

.tone-brand .patient-detail-summary__icon {
  background: var(--color-secondary);
  color: var(--color-primary);
}

.tone-info .patient-detail-summary__icon {
  background: var(--color-info-soft);
  color: var(--color-info);
}

.tone-success .patient-detail-summary__icon {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.tone-warning .patient-detail-summary__icon {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.patient-detail-summary__value {
  font-size: 1.02rem;
  color: var(--color-text-primary);
  font-weight: 700;
  line-height: 1.3;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.tone-warning .patient-detail-summary__value {
  color: var(--color-warning);
}

.tone-success .patient-detail-summary__value {
  color: var(--color-success);
}

.patient-detail-summary__hint {
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

@media (max-width: 760px) {
  .patient-detail-summary__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .patient-detail-summary__grid {
    grid-template-columns: 1fr;
  }

  .patient-medical-record dl div {
    grid-template-columns: 1fr;
    gap: 4px;
  }
}
</style>
