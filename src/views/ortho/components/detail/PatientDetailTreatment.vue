
<template>
  <div class="patient-detail-treatment">
    <!-- Empty state -->
    <div
      v-if="!treatment"
      class="patient-detail-treatment__empty"
    >
      <div class="empty-icon">
        <LumiiIcon name="treatment" :size="24" label="Sin tratamiento" />
      </div>

      <strong>Sin tratamiento asignado</strong>
      <span>
        Este paciente aún no tiene un plan de tratamiento registrado.
      </span>
    </div>

    <div v-else class="patient-detail-treatment__stack">
      <!-- Treatment card -->
      <div class="patient-detail-treatment__card">
        <!-- Treatment header -->
        <div class="patient-detail-treatment__header">
          <div class="patient-detail-treatment__title">
            <span class="patient-detail-treatment__icon">
              <LumiiIcon name="treatment" :size="18" label="Tratamiento" />
            </span>

            <div class="patient-detail-treatment__heading">
              <span class="patient-detail-treatment__eyebrow">
                Plan de tratamiento
              </span>
              <h3>{{ treatmentDetails.name || "Tratamiento" }}</h3>
            </div>
          </div>

          <LumiiBadge :variant="statusVariant(treatmentDetails.status)">
            {{ statusLabel(treatmentDetails.status) }}
          </LumiiBadge>
        </div>

        <!-- Clinical description -->
        <div class="patient-detail-treatment__desc">
          <span class="meta-label">Descripción clínica</span>
          <p>
            {{
              treatmentDetails.description ||
              treatmentDetails.notes ||
              "Sin descripción disponible."
            }}
          </p>
        </div>

        <!-- Treatment metadata -->
        <div class="patient-detail-treatment__meta-grid">
          <div class="meta-item">
            <span class="meta-label">Fecha de inicio</span>
            <strong class="meta-value">
              {{
                formatDate(
                  treatmentDetails.start_date ||
                  treatmentDetails.created_at
                )
              }}
            </strong>
          </div>

          <div class="meta-item">
            <span class="meta-label">Estado actual</span>
            <strong class="meta-value">
              {{ statusLabel(treatmentDetails.status) }}
            </strong>
          </div>
        </div>

        <!-- Clinical follow-up: belongs to this treatment -->
        <section class="patient-detail-treatment__follow-up">
          <div class="follow-up-header">
            <div class="follow-up-heading">
              <span class="follow-up-heading__icon">
                <LumiiIcon name="calendar" :size="18" />
              </span>

              <div>
                <span class="patient-detail-treatment__eyebrow">
                  Seguimiento clínico
                </span>
                <h4>Próximo control</h4>
              </div>
            </div>

            <LumiiBadge
              v-if="nextAppointment"
              :variant="
                appointmentStatusVariant(
                  nextAppointment.appointment?.status
                )
              "
            >
              {{
                appointmentStatusLabel(
                  nextAppointment.appointment?.status
                )
              }}
            </LumiiBadge>
          </div>

          <div
            v-if="nextAppointment"
            class="follow-up-content"
          >
            <!-- Date and time -->
            <div class="follow-up-info">
              <span class="follow-up-info__icon">
                <LumiiIcon name="calendar-days" :size="19" />
              </span>

              <div>
                <span class="meta-label">Fecha y hora</span>
                <strong>
                  {{ formatDate(appointmentDate) }}
                </strong>

                <span class="follow-up-info__secondary">
                  <template v-if="appointmentDate && appointmentEnd">
                    {{ formatTime(appointmentDate) }}
                    – {{ formatTime(appointmentEnd) }}
                  </template>

                  <template v-else-if="appointmentDate">
                    {{ formatTime(appointmentDate) }}
                  </template>

                  <template v-else>
                    Horario por definir
                  </template>
                </span>
              </div>
            </div>

            <!-- Duration -->
            <div
              v-if="appointmentDate && appointmentEnd"
              class="follow-up-info"
            >
              <span class="follow-up-info__icon">
                <LumiiIcon name="clock" :size="19" />
              </span>

              <div>
                <span class="meta-label">Duración</span>
                <strong>{{ appointmentDuration }}</strong>
                <span class="follow-up-info__secondary">
                  Tiempo programado
                </span>
              </div>
            </div>
          </div>

          <!-- Appointment notes -->
          <div
            v-if="nextAppointment && appointmentNotes"
            class="follow-up-notes"
          >
            <span class="meta-label">Notas del control</span>
            <p>{{ appointmentNotes }}</p>
          </div>

          <!-- No appointment -->
          <div
            v-if="!nextAppointment"
            class="follow-up-empty"
          >
            <span class="follow-up-empty__icon">
              <LumiiIcon name="calendar-clock" :size="20" />
            </span>

            <div>
              <strong>Sin próximo control programado</strong>
              <span>
                Todavía no hay una cita de seguimiento asociada a este
                tratamiento.
              </span>
            </div>
          </div>
        </section>
      </div>

      <!-- Other treatments -->
      <div
        v-if="otherTreatments.length"
        class="patient-detail-treatment__history"
      >
        <div class="history-header">
          <div>
            <span class="patient-detail-treatment__eyebrow">
              Historial clínico
            </span>
            <h4>Otros tratamientos</h4>
          </div>

          <span class="history-count">
            {{ otherTreatments.length }}
          </span>
        </div>

        <div class="history-list">
          <div
            v-for="item in otherTreatments"
            :key="item.id"
            class="history-item"
          >
            <div class="history-item__content">
              <span class="history-item__icon">
                <LumiiIcon name="clipboard-list" :size="17" />
              </span>

              <div>
                <strong>
                  {{ item.name || "Tratamiento" }}
                </strong>

                <small>
                  {{
                    formatDate(item.start_date || item.created_at)
                  }}
                </small>
              </div>
            </div>

            <LumiiBadge :variant="statusVariant(item.status)">
              {{ statusLabel(item.status) }}
            </LumiiBadge>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import LumiiBadge from "@/components/LumiiBadge.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientDetailTreatment",

  components: {
    LumiiBadge,
    LumiiIcon,
  },

  props: {
    patient: {
      type: Object,
      default: () => ({}),
    },

    treatments: {
      type: Array,
      default: () => [],
    },
  },

  computed: {
    treatment() {
      return (
        this.patient.current_treatment ||
        this.patient.active_treatment ||
        this.treatments.find((item) => item.status === "active") ||
        this.treatments[0] ||
        null
      );
    },

    treatmentDetails() {
      return this.treatment;
    },

    nextAppointment() {
      return this.treatment?.next_control || null;
    },

    appointmentDate() {
      return (
        this.nextAppointment?.appointment?.starts_at ||
        this.nextAppointment?.scheduled_at ||
        null
      );
    },

    appointmentEnd() {
      return this.nextAppointment?.appointment?.ends_at || null;
    },

    appointmentNotes() {
      return this.nextAppointment?.notes || "";
    },

    appointmentDuration() {
      if (!this.appointmentDate || !this.appointmentEnd) {
        return "-";
      }

      const start = new Date(this.appointmentDate);
      const end = new Date(this.appointmentEnd);

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
      ) {
        return "-";
      }

      const minutes = Math.round((end - start) / 60000);

      if (minutes <= 0) return "-";

      const hours = Math.floor(minutes / 60);
      const remaining = minutes % 60;

      if (!hours) return `${minutes} min`;

      return remaining
        ? `${hours} h ${remaining} min`
        : `${hours} h`;
    },

    otherTreatments() {
      if (!this.treatment) return [];

      return this.treatments.filter(
        (item) => item.id !== this.treatment.id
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

      return map[status] || status || "Sin estado";
    },

    statusVariant(status) {
      const map = {
        planned: "info",
        active: "success",
        paused: "warning",
        completed: "neutral",
        cancelled: "danger",
      };

      return map[status] || "neutral";
    },

    appointmentStatusLabel(status) {
      const map = {
        confirmed: "Confirmado",
        scheduled: "Programado",
        pending: "Pendiente",
        completed: "Completado",
        cancelled: "Cancelado",
        rescheduled: "Reprogramado",
        no_show: "No asistió",
      };

      return map[status] || status || "Sin estado";
    },

    appointmentStatusVariant(status) {
      const map = {
        scheduled: "info",
        pending: "warning",
        confirmed: "success",
        completed: "neutral",
        cancelled: "danger",
        rescheduled: "warning",
        no_show: "danger",
      };

      return map[status] || "neutral";
    },

    formatDate(value) {
      if (!value) return "-";

      // Preserve date-only values without timezone conversion.
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [year, month, day] = value.split("-");
        const date = new Date(
          Number(year),
          Number(month) - 1,
          Number(day)
        );

        return new Intl.DateTimeFormat("es-CO", {
          dateStyle: "medium",
        }).format(date);
      }

      const date = new Date(value);

      if (Number.isNaN(date.getTime())) return value;

      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeZone: "America/Bogota",
      }).format(date);
    },

    formatTime(value) {
      if (!value) return "-";

      const date = new Date(value);

      if (Number.isNaN(date.getTime())) return "-";

      return new Intl.DateTimeFormat("es-CO", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "America/Bogota",
      }).format(date);
    },
  },
};
</script>

<style scoped>
.patient-detail-treatment__stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Main treatment card */
.patient-detail-treatment__card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  box-shadow: var(--shadow-sm);
}

.patient-detail-treatment__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border);
}

.patient-detail-treatment__title {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.patient-detail-treatment__heading {
  min-width: 0;
}

.patient-detail-treatment__icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--color-secondary);
  color: var(--color-primary);
  flex: 0 0 auto;
}

.patient-detail-treatment__eyebrow {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--color-primary);
  margin-bottom: 4px;
}

.patient-detail-treatment__header h3 {
  margin: 0;
  font-size: 1.08rem;
  color: var(--color-text-primary);
  overflow-wrap: anywhere;
}

/* Clinical description */
.patient-detail-treatment__desc {
  background: var(--color-surface-secondary);
  border-radius: var(--radius-md);
  padding: 13px 14px;
}

.patient-detail-treatment__desc p {
  margin: 5px 0 0;
  font-size: 0.88rem;
  color: var(--color-text-primary);
  line-height: 1.55;
  white-space: pre-line;
}

.meta-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
}

/* Treatment metadata */
.patient-detail-treatment__meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.meta-item {
  padding: 12px 13px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.meta-value {
  font-size: 0.9rem;
  color: var(--color-text-primary);
}

/* Clinical follow-up inside treatment */
.patient-detail-treatment__follow-up {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 17px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-secondary);
}

.follow-up-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.follow-up-heading {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.follow-up-heading__icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: var(--color-surface);
  color: var(--color-primary);
  border: 1px solid var(--color-border);
  flex: 0 0 auto;
}

.follow-up-heading h4 {
  margin: 0;
  font-size: 0.96rem;
  color: var(--color-text-primary);
}

.follow-up-content {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.follow-up-info {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  padding: 13px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  min-width: 0;
}

.follow-up-info__icon {
  color: var(--color-primary);
  flex: 0 0 auto;
  margin-top: 2px;
}

.follow-up-info > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.follow-up-info strong {
  font-size: 0.9rem;
  color: var(--color-text-primary);
}

.follow-up-info__secondary {
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.follow-up-notes {
  padding: 12px 14px;
  border-left: 3px solid var(--color-primary);
  background: var(--color-surface);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
}

.follow-up-notes p {
  margin: 5px 0 0;
  font-size: 0.85rem;
  line-height: 1.5;
  color: var(--color-text-primary);
  white-space: pre-line;
}

/* No upcoming control */
.follow-up-empty {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.follow-up-empty__icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--color-surface-secondary);
  color: var(--color-text-muted);
  flex: 0 0 auto;
}

.follow-up-empty > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.follow-up-empty strong {
  font-size: 0.85rem;
  color: var(--color-text-primary);
}

.follow-up-empty span:not(.follow-up-empty__icon) {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  line-height: 1.4;
}

/* Other treatments */
.patient-detail-treatment__history {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-header h4 {
  margin: 0;
  font-size: 0.95rem;
  color: var(--color-text-primary);
}

.history-count {
  min-width: 26px;
  height: 26px;
  padding: 0 7px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.76rem;
  font-weight: 700;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 13px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.history-item__content {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.history-item__icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  flex: 0 0 auto;
}

.history-item__content > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.history-item strong {
  font-size: 0.86rem;
  color: var(--color-text-primary);
  overflow-wrap: anywhere;
}

.history-item small {
  color: var(--color-text-muted);
  font-size: 0.74rem;
}

/* Empty state */
.patient-detail-treatment__empty {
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

.patient-detail-treatment__empty strong {
  color: var(--color-text-primary);
  font-size: 0.92rem;
}

.patient-detail-treatment__empty span {
  font-size: 0.82rem;
  max-width: 320px;
  line-height: 1.5;
}

/* Responsive */
@media (max-width: 640px) {
  .patient-detail-treatment__card {
    padding: 14px;
  }

  .patient-detail-treatment__header {
    align-items: flex-start;
  }

  .patient-detail-treatment__meta-grid,
  .follow-up-content {
    grid-template-columns: 1fr;
  }

  .follow-up-header {
    align-items: flex-start;
  }

  .patient-detail-treatment__follow-up {
    padding: 13px;
  }

  .history-item {
    align-items: flex-start;
  }
}
</style>
