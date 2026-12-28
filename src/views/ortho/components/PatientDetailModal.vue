<template>
  <MainModal :show-modal="show" :default-button="true" @close-modal="$emit('close')">
    <div class="patient-detail" v-if="detail.patient && !loading">
      <div class="patient-detail__header">
        <div class="patient-detail__avatar">
          <LumiiIcon name="people" size="48" label="Paciente" />
        </div>
        <div class="patient-detail__info">
          <h2>{{ detail.patient.full_name || (detail.patient.first_name + ' ' + detail.patient.last_name) }}</h2>
          <p class="patient-detail__meta">
            <strong>Identificación:</strong> {{ detail.patient.identification_type }} {{ detail.patient.identification_number }}
          </p>
          <p class="patient-detail__meta">
            <strong>Contacto:</strong> {{ detail.patient.phone || '-' }} · {{ detail.patient.email || '-' }}
          </p>
          <p class="patient-detail__meta">
            <strong>Fecha de nacimiento:</strong> {{ detail.patient.birth_date || '-' }}
          </p>
          <div class="patient-detail__badges">
            <LumiiBadge :variant="detail.patient.status ? 'success' : 'neutral'">{{ detail.patient.status ? 'Activo' : 'Inactivo' }}</LumiiBadge>
          </div>
        </div>
      </div>

      <div class="patient-detail__tabs">
        <div class="patient-detail__tab-list">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            :class="['patient-detail__tab-btn', { active: activeTab === tab.key }]"
            @click="activeTab = tab.key"
          >
            <LumiiIcon :name="tab.icon" size="14" :label="tab.label" />
            {{ tab.label }}
          </button>
        </div>

        <div class="patient-detail__tab-panel">
          <component
            :is="tabComponent"
            :patient="detail.patient"
            :appointments="appointments"
            :treatments="treatments"
            :payments="payments"
          />
        </div>
      </div>
    </div>
    <p v-else-if="loading" class="patient-detail__loading">Cargando detalle del paciente...</p>
    <p v-else-if="error" class="patient-detail__error">{{ error }}</p>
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
  { key: "ai", label: "Resumen inteligente", icon: "activity" },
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
  },
  watch: {
    show(val) {
      if (val && this.patientId) this.loadDetail();
    },
    patientId(val) {
      if (val && this.show) this.loadDetail();
    },
  },
  created() {
    if (this.show && this.patientId) this.loadDetail();
  },
  methods: {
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
.patient-detail__header {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--color-border);
}
.patient-detail__avatar {
  width: 64px;
  height: 64px;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  background: var(--color-surface-secondary);
  border-radius: 12px;
}
.patient-detail__info h2 {
  margin: 0 0 6px 0;
  font-size: 1.25rem;
}
.patient-detail__meta {
  margin: 2px 0;
  font-size: 0.9rem;
  color: var(--color-text-secondary);
}
.patient-detail__badges {
  margin-top: 8px;
  display: flex;
  gap: 8px;
}
.patient-detail__tabs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.patient-detail__tab-list {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 16px;
}
.patient-detail__tab-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 0.9rem;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
}
.patient-detail__tab-btn.active {
  color: var(--color-primary);
  border-bottom-color: var(--color-primary);
  font-weight: 600;
}
.patient-detail__tab-panel {
  min-height: 300px;
}
.patient-detail__loading,
.patient-detail__error {
  text-align: center;
  padding: 32px;
  color: var(--color-text-secondary);
}
.patient-detail__error {
  color: var(--color-danger);
}
</style>
