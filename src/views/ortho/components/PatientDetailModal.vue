<template>
  <MainModal
    :show-modal="show"
    :default-button="false"
    :show-close-button="true"
    modal-width="min(60rem, calc(100vw - 2rem))"
    modal-class="patient-detail-modal"
    @close-modal="$emit('close')"
  >
    <!-- Skeleton loading -->
    <div v-if="loading" class="patient-detail-skeleton" aria-busy="true" aria-label="Cargando detalle del paciente">
      <div class="skeleton-hero">
        <div class="skeleton-avatar shimmer"></div>
        <div class="skeleton-lines">
          <div class="skeleton-line skeleton-line--lg shimmer"></div>
          <div class="skeleton-line skeleton-line--md shimmer"></div>
          <div class="skeleton-pills">
            <div class="skeleton-pill shimmer"></div>
            <div class="skeleton-pill shimmer"></div>
            <div class="skeleton-pill shimmer"></div>
          </div>
        </div>
      </div>
      <div class="skeleton-tabs">
        <div v-for="n in 5" :key="n" class="skeleton-tab shimmer"></div>
      </div>
      <div class="skeleton-grid">
        <div v-for="n in 6" :key="n" class="skeleton-card shimmer"></div>
      </div>
    </div>

    <!-- Error state -->
    <div v-else-if="error" class="patient-detail__state patient-detail__state--error">
      <div class="patient-detail__state-icon">
        <LumiiIcon name="warning" :size="26" label="Error" />
      </div>
      <h3>No pudimos cargar el paciente</h3>
      <p>{{ error }}</p>
      <button type="button" class="patient-detail__retry-btn" @click="loadDetail">
        Reintentar
      </button>
    </div>

    <!-- Patient Detail -->
    <div v-else-if="detail.patient" class="patient-detail">
      <!-- Hero Header -->
      <header class="patient-detail__hero">
        <div class="patient-detail__hero-main">
          <div class="patient-detail__avatar" :aria-label="patientName">
            <span>{{ patientInitials }}</span>
            <span
              class="patient-detail__status-dot"
              :class="detail.patient.status ? 'is-active' : 'is-inactive'"
              :title="detail.patient.status ? 'Paciente activo' : 'Paciente inactivo'"
            ></span>
          </div>

          <div class="patient-detail__identity">
            <div class="patient-detail__title-row">
              <h2>{{ patientName }}</h2>
              <LumiiBadge :variant="detail.patient.status ? 'success' : 'neutral'">
                {{ detail.patient.status ? "Activo" : "Inactivo" }}
              </LumiiBadge>
              <span v-if="patientAge" class="patient-detail__age-pill">
                {{ patientAge }} años
              </span>
            </div>

            <div class="patient-detail__chips">
              <span v-if="identificationText" class="patient-detail__chip">
                <LumiiIcon name="procedure" :size="13" label="Identificación" />
                <span>{{ identificationText }}</span>
              </span>
              <span class="patient-detail__chip">
                <LumiiIcon name="phone" :size="13" label="Teléfono" />
                <span>{{ detail.patient.phone || "Sin teléfono" }}</span>
              </span>
              <span v-if="detail.patient.email" class="patient-detail__chip">
                <LumiiIcon name="email" :size="13" label="Correo" />
                <span>{{ detail.patient.email }}</span>
              </span>
              <span v-if="detail.patient.birth_date" class="patient-detail__chip">
                <LumiiIcon name="calendar" :size="13" label="Fecha de nacimiento" />
                <span>{{ formattedBirthDate }}</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      <!-- Tabs Navigation -->
      <div class="patient-detail__tabs">
        <div class="patient-detail__tab-bar" role="tablist" aria-label="Secciones del paciente">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            role="tab"
            :aria-selected="activeTab === tab.key"
            :class="['patient-detail__tab-btn', { active: activeTab === tab.key }]"
            @click="activeTab = tab.key"
          >
            <LumiiIcon :name="tab.icon" :size="15" :label="tab.label" />
            <span>{{ tab.label }}</span>
            <span v-if="tabCount(tab.key) !== null" class="patient-detail__tab-count">
              {{ tabCount(tab.key) }}
            </span>
          </button>
        </div>

        <!-- Tab Content -->
        <div class="patient-detail__tab-panel" role="tabpanel">
          <component
            :is="tabComponent"
            :patient="detail.patient"
            :appointments="appointments"
            :treatments="treatments"
            :payments="payments"
          />
        </div>
      </div>

      <!-- Subtle Footer -->
      <footer class="patient-detail__footer">
        <span class="patient-detail__footer-id">
          ID paciente #{{ detail.patient.id || patientId }}
        </span>
        <button type="button" class="patient-detail__close-btn" @click="$emit('close')">
          Cerrar
        </button>
      </footer>
    </div>
  </MainModal>
</template>

<script>
import patientApi from "api/patient/index.js";
import MainModal from "@/components/MainModal.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";
import LumiiBadge from "@/components/LumiiBadge.vue";
import PatientDetailSummary from "@/views/ortho/components/detail/PatientDetailSummary.vue";
import PatientDetailAppointments from "@/views/ortho/components/detail/PatientDetailAppointments.vue";
import PatientDetailTreatment from "@/views/ortho/components/detail/PatientDetailTreatment.vue";
import PatientDetailTracking from "@/views/ortho/components/detail/PatientDetailTracking.vue";
import PatientDetailFinances from "@/views/ortho/components/detail/PatientDetailFinances.vue";
import PatientDetailAi from "@/views/ortho/components/detail/PatientDetailAi.vue";

const TABS = [
  { key: "summary", label: "Resumen", icon: "people" },
  { key: "appointments", label: "Citas", icon: "calendar" },
  { key: "treatment", label: "Tratamiento", icon: "treatment" },
  { key: "tracking", label: "Seguimiento", icon: "list" },
  { key: "finances", label: "Finanzas", icon: "globe" },
  { key: "ai", label: "Resumen IA", icon: "activity" },
];

export default {
  name: "PatientDetailModal",
  components: {
    MainModal,
    LumiiIcon,
    LumiiBadge,
    PatientDetailSummary,
    PatientDetailAppointments,
    PatientDetailTreatment,
    PatientDetailTracking,
    PatientDetailFinances,
    PatientDetailAi,
  },
  props: {
    show: { type: Boolean, default: false },
    patientId: { type: [String, Number], default: null },
  },
  emits: ["close"],
  data() {
    return {
      detail: {},
      loading: true,
      error: "",
      activeTab: "summary",
      appointments: [],
      treatments: [],
      payments: [],
    };
  },
  computed: {
    tabs() {
      return TABS;
    },
    tabComponent() {
      const map = {
        summary: "PatientDetailSummary",
        appointments: "PatientDetailAppointments",
        treatment: "PatientDetailTreatment",
        tracking: "PatientDetailTracking",
        finances: "PatientDetailFinances",
        ai: "PatientDetailAi",
      };
      return map[this.activeTab] || "PatientDetailSummary";
    },
    patientName() {
      const p = this.detail.patient || {};
      const full = p.full_name || `${p.first_name || ""} ${p.last_name || ""}`.trim();
      return full || "Paciente";
    },
    patientInitials() {
      const parts = this.patientName.split(/\s+/).filter(Boolean);
      if (parts.length === 0) return "P";
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    },
    identificationText() {
      const p = this.detail.patient || {};
      const parts = [p.identification_type, p.identification_number].filter(Boolean);
      return parts.join(" ");
    },
    formattedBirthDate() {
      const raw = this.detail.patient?.birth_date;
      if (!raw) return "-";
      const date = new Date(raw);
      if (Number.isNaN(date.getTime())) return raw;
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(date);
    },
    patientAge() {
      const raw = this.detail.patient?.birth_date;
      if (!raw) return null;
      const birth = new Date(raw);
      if (Number.isNaN(birth.getTime())) return null;
      const today = new Date();
      let age = today.getFullYear() - birth.getFullYear();
      const m = today.getMonth() - birth.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age -= 1;
      return age >= 0 && age < 130 ? age : null;
    },
  },
  watch: {
    show(val) {
      if (val && this.patientId) {
        this.activeTab = "summary";
        this.loadDetail();
      }
    },
    patientId(val) {
      if (val && this.show) {
        this.activeTab = "summary";
        this.loadDetail();
      }
    },
  },
  created() {
    if (this.show && this.patientId) this.loadDetail();
  },
  methods: {
    tabCount(key) {
      if (key === "appointments") return this.appointments.length;
      if (key === "finances") return this.payments.length;
      if (key === "treatment") return this.treatments.length;
      return null;
    },
    async loadDetail() {
      this.loading = true;
      this.error = "";
      try {
        const response = await patientApi.getPatient(this.patientId);
        const data = response.data || response;
        this.detail = data;
        this.appointments = data.appointments || [];
        this.treatments = data.treatments || [];
        this.payments = data.payments || [];
      } catch (error) {
        this.error = "No fue posible cargar el detalle del paciente.";
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
:deep(.patient-detail-modal ._layout-text) {
  padding: 0;
}

.patient-detail {
  display: flex;
  flex-direction: column;
  min-width: 0;
  max-width: 100%;
  overflow-x: hidden;
}

/* Hero Header */
.patient-detail__hero {
  position: relative;
  padding: 24px 52px 20px 24px;
  background: linear-gradient(135deg, var(--color-secondary) 0%, var(--color-surface) 75%);
  border-bottom: 1px solid var(--color-border);
}

.patient-detail__hero-main {
  display: flex;
  align-items: center;
  gap: 18px;
}

.patient-detail__avatar {
  position: relative;
  width: 64px;
  height: 64px;
  flex: 0 0 auto;
  border-radius: 18px;
  background: linear-gradient(135deg, var(--color-brand-700), var(--color-brand-500));
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  box-shadow: 0 8px 20px rgba(40, 125, 121, 0.22);
}

.patient-detail__status-dot {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 2.5px solid var(--color-surface);
  background: var(--color-text-muted);
}

.patient-detail__status-dot.is-active {
  background: var(--color-success);
}

.patient-detail__identity {
  min-width: 0;
  flex: 1;
}

.patient-detail__title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 10px;
  margin-bottom: 10px;
}

.patient-detail__title-row h2 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--color-text-primary);
  line-height: 1.2;
}

.patient-detail__age-pill {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 11px;
  font-weight: 600;
}

.patient-detail__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.patient-detail__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 0.78rem;
  font-weight: 500;
  max-width: 100%;
}

.patient-detail__chip span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Tabs */
.patient-detail__tabs {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.patient-detail__tab-bar {
  display: flex;
  gap: 6px;
  padding: 12px 24px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  overflow-x: auto;
  scrollbar-width: none;
}

.patient-detail__tab-bar::-webkit-scrollbar {
  display: none;
}

.patient-detail__tab-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 7px 13px;
  border: 1px solid transparent;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 0.84rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}

.patient-detail__tab-btn:hover {
  background: var(--color-surface-secondary);
  color: var(--color-text-primary);
}

.patient-detail__tab-btn.active {
  background: var(--color-secondary);
  color: var(--color-primary);
  border-color: rgba(40, 125, 121, 0.2);
}

.patient-detail__tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: var(--radius-full);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.72rem;
  font-weight: 700;
}

.patient-detail__tab-btn.active .patient-detail__tab-count {
  background: var(--color-primary);
  color: #ffffff;
}

.patient-detail__tab-panel {
  padding: 20px 24px 24px;
  min-height: 310px;
  min-width: 0;
}

/* Footer */
.patient-detail__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 24px;
  border-top: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
}

.patient-detail__footer-id {
  font-size: 0.76rem;
  color: var(--color-text-muted);
  font-weight: 600;
}

.patient-detail__close-btn {
  min-height: 34px;
  padding: 6px 16px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-primary);
  border: 1px solid var(--color-border);
  font-size: 0.82rem;
  font-weight: 600;
}

.patient-detail__close-btn:hover {
  background: var(--color-surface-secondary);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

/* Error State */
.patient-detail__state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
  gap: 8px;
}

.patient-detail__state-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--color-danger-soft);
  color: var(--color-danger);
  margin-bottom: 4px;
}

.patient-detail__state h3 {
  margin: 0;
  font-size: 1.05rem;
  color: var(--color-text-primary);
}

.patient-detail__state p {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-text-secondary);
}

.patient-detail__retry-btn {
  margin-top: 10px;
  min-height: 36px;
  padding: 8px 18px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 600;
}

/* Skeleton Loader */
.patient-detail-skeleton {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.skeleton-hero {
  display: flex;
  align-items: center;
  gap: 16px;
}

.skeleton-avatar {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  flex: 0 0 auto;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.skeleton-line {
  height: 14px;
  border-radius: 8px;
}

.skeleton-line--lg {
  width: 48%;
  height: 20px;
}

.skeleton-line--md {
  width: 32%;
}

.skeleton-pills {
  display: flex;
  gap: 8px;
}

.skeleton-pill {
  width: 96px;
  height: 24px;
  border-radius: 999px;
}

.skeleton-tabs {
  display: flex;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--color-border);
}

.skeleton-tab {
  width: 92px;
  height: 32px;
  border-radius: 999px;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.skeleton-card {
  height: 86px;
  border-radius: 12px;
}

.shimmer {
  background: linear-gradient(
    90deg,
    var(--color-surface-secondary) 25%,
    var(--color-border) 50%,
    var(--color-surface-secondary) 75%
  );
  background-size: 200% 100%;
  animation: lumii-shimmer 1.4s infinite linear;
}

@keyframes lumii-shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

@media (max-width: 720px) {
  .patient-detail__hero {
    padding: 20px 44px 16px 16px;
  }
  .patient-detail__hero-main {
    align-items: flex-start;
  }
  .patient-detail__avatar {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    font-size: 1.1rem;
  }
  .patient-detail__tab-bar {
    padding: 10px 16px;
  }
  .patient-detail__tab-panel {
    padding: 16px;
  }
  .patient-detail__footer {
    padding: 12px 16px;
  }
  .skeleton-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
