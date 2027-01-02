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
          <section
            v-if="activeTab === 'summary' && detail.patient.medical_record_editable"
            class="medical-history-editor"
          >
            <header>
              <div>
                <h3>Historial médico</h3>
                <p>Datos opcionales que se presentan durante la atención clínica.</p>
              </div>
              <button
                v-if="!medicalEditOpen"
                type="button"
                @click="beginMedicalEdit"
              >
                Editar historial
              </button>
            </header>
            <form v-if="medicalEditOpen" class="medical-history-form" @submit.prevent="saveMedicalHistory">
              <label v-for="field in medicalFields" :key="field.key">
                <span>{{ field.label }}</span>
                <textarea v-model="medicalForm[field.key]" maxlength="5000" rows="3"></textarea>
              </label>
              <p v-if="medicalError" class="medical-history-error" role="alert">{{ medicalError }}</p>
              <div class="medical-history-actions">
                <button type="button" :disabled="medicalSaving" @click="cancelMedicalEdit">Cancelar</button>
                <button type="submit" :disabled="medicalSaving">
                  {{ medicalSaving ? "Guardando..." : "Guardar historial" }}
                </button>
              </div>
            </form>
          </section>
          <section
            v-if="activeTab === 'summary' && detail.patient.medical_record_accessible"
            class="representatives-editor"
          >
            <header>
              <div>
                <h3>Representantes</h3>
                <p>Opcionales. Registrar un representante no implica que esté autorizado para firmar.</p>
              </div>
              <button
                v-if="detail.patient.medical_record_editable && !representativeFormOpen"
                type="button"
                @click="beginRepresentativeCreate"
              >
                Agregar representante
              </button>
            </header>
            <p v-if="representativeError" class="medical-history-error" role="alert">
              {{ representativeError }}
            </p>
            <p v-if="!representativeError && representatives.length === 0" class="representative-empty">
              No hay representantes registrados. El paciente puede no tener representante.
            </p>
            <ul v-else class="representative-list">
              <li v-for="representative in representatives" :key="representative.id">
                <div>
                  <strong>{{ representative.full_name }}</strong>
                  <span>{{ representative.relationship }}</span>
                  <small v-if="representative.kinship">Parentesco: {{ representative.kinship }}</small>
                  <small>
                    {{ representative.identification_type }} · {{ representative.identification_number }}
                    <span v-if="representative.phone"> · {{ representative.phone }}</span>
                    <span v-if="representative.email"> · {{ representative.email }}</span>
                  </small>
                  <small>
                    {{ representative.status ? "Activo" : "Inactivo" }} ·
                    {{ representative.authorized_to_sign
                      ? `Autorización verificada ${formatRepresentativeDate(representative.authorization_verified_at)}`
                      : "Sin verificación de autorización para firmar" }}
                  </small>
                  <small v-if="representative.authorization_verified_by">
                    Verificó: {{ representative.authorization_verified_by }}
                  </small>
                </div>
                <div v-if="detail.patient.medical_record_editable" class="representative-actions">
                  <button type="button" @click="beginRepresentativeEdit(representative)">Editar</button>
                  <button
                    type="button"
                    @click="changeRepresentativeStatus(representative)"
                  >
                    {{ representative.status ? "Desactivar" : "Reactivar" }}
                  </button>
                </div>
              </li>
            </ul>
            <form
              v-if="representativeFormOpen"
              class="medical-history-form representative-form"
              @submit.prevent="saveRepresentative"
            >
              <label>
                <span>Nombre completo</span>
                <input v-model.trim="representativeForm.full_name" required maxlength="180">
              </label>
              <label>
                <span>Tipo de identificación</span>
                <input v-model.trim="representativeForm.identification_type" required maxlength="30">
              </label>
              <label>
                <span>Número de identificación</span>
                <input v-model.trim="representativeForm.identification_number" required maxlength="60">
              </label>
              <label>
                <span>Relación con el paciente</span>
                <input v-model.trim="representativeForm.relationship" required maxlength="100">
              </label>
              <label>
                <span>Parentesco (si aplica)</span>
                <input v-model.trim="representativeForm.kinship" maxlength="100">
              </label>
              <label>
                <span>Teléfono</span>
                <input v-model.trim="representativeForm.phone" maxlength="30">
              </label>
              <label>
                <span>Correo de contacto</span>
                <input v-model.trim="representativeForm.email" type="email" maxlength="255">
              </label>
              <label class="representative-authorization">
                <input v-model="representativeForm.authorized_to_sign" type="checkbox">
                Confirmo que la clínica verificó la autorización de esta persona para firmar.
              </label>
              <p class="representative-disclaimer">
                Esta marca registra una verificación interna; no acredita identidad ni constituye una firma electrónica.
                Si cambia la identidad, relación o parentesco, se requerirá verificar de nuevo.
              </p>
              <p v-if="representativeFormError" class="medical-history-error" role="alert">
                {{ representativeFormError }}
              </p>
              <div class="medical-history-actions">
                <button type="button" :disabled="representativeSaving" @click="cancelRepresentativeEdit">
                  Cancelar
                </button>
                <button type="submit" :disabled="representativeSaving">
                  {{ representativeSaving ? "Guardando..." : "Guardar representante" }}
                </button>
              </div>
            </form>
          </section>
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
import { getErrorMessage } from "api/errors.js";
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
      medicalEditOpen: false,
      medicalSaving: false,
      medicalError: "",
      medicalForm: {},
      representatives: [],
      representativeError: "",
      representativeFormError: "",
      representativeFormOpen: false,
      representativeSaving: false,
      editingRepresentativeId: null,
      representativeForm: {
        full_name: "",
        identification_type: "",
        identification_number: "",
        relationship: "",
        kinship: "",
        phone: "",
        email: "",
        authorized_to_sign: false,
      },
    };
  },
  computed: {
    tabs() {
      return TABS;
    },
    medicalFields() {
      return [
        { key: "allergies", label: "Alergias" },
        { key: "medical_history", label: "Antecedentes médicos" },
        { key: "current_medications", label: "Medicamentos actuales" },
        { key: "relevant_conditions", label: "Enfermedades relevantes" },
        { key: "clinical_alerts", label: "Alertas clínicas" },
      ];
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
        const data = response?.data?.data || response?.data || response;
        this.detail = data;
        this.appointments = data.appointments || [];
        this.treatments = data.treatments || [];
        this.payments = data.payments || [];
        this.medicalForm = Object.fromEntries(
          this.medicalFields.map((field) => [field.key, this.detail.patient?.[field.key] || ""])
        );
        this.medicalEditOpen = false;
        this.medicalError = "";
        this.representativeFormOpen = false;
        if (this.detail.patient?.medical_record_accessible) {
          await this.loadRepresentatives();
        } else {
          this.representatives = [];
          this.representativeError = "";
        }
      } catch (error) {
        this.error = "No fue posible cargar el detalle del paciente.";
        console.error(error);
      } finally {
        this.loading = false;
      }
    },
    beginMedicalEdit() {
      this.medicalError = "";
      this.medicalEditOpen = true;
    },
    cancelMedicalEdit() {
      this.medicalForm = Object.fromEntries(
        this.medicalFields.map((field) => [field.key, this.detail.patient?.[field.key] || ""])
      );
      this.medicalError = "";
      this.medicalEditOpen = false;
    },
    async saveMedicalHistory() {
      if (this.medicalSaving) return;
      this.medicalSaving = true;
      this.medicalError = "";
      try {
        const response = await patientApi.updatePatient(this.patientId, this.medicalForm);
        const patient = response?.data?.data || response?.data || response;
        this.detail.patient = { ...this.detail.patient, ...patient };
        this.medicalForm = Object.fromEntries(
          this.medicalFields.map((field) => [field.key, this.detail.patient[field.key] || ""])
        );
        this.medicalEditOpen = false;
      } catch (error) {
        this.medicalError = getErrorMessage(error);
      } finally {
        this.medicalSaving = false;
      }
    },
    async loadRepresentatives() {
      this.representativeError = "";
      try {
        const response = await patientApi.getPatientRepresentatives(this.patientId);
        const data = response?.data?.data || response?.data || response;
        this.representatives = Array.isArray(data) ? data : [];
      } catch (error) {
        this.representatives = [];
        this.representativeError = getErrorMessage(error);
      }
    },
    beginRepresentativeCreate() {
      this.editingRepresentativeId = null;
      this.representativeForm = {
        full_name: "",
        identification_type: "",
        identification_number: "",
        relationship: "",
        kinship: "",
        phone: "",
        email: "",
        authorized_to_sign: false,
      };
      this.representativeFormError = "";
      this.representativeFormOpen = true;
    },
    beginRepresentativeEdit(representative) {
      this.editingRepresentativeId = representative.id;
      this.representativeForm = {
        full_name: representative.full_name || "",
        identification_type: representative.identification_type || "",
        identification_number: representative.identification_number || "",
        relationship: representative.relationship || "",
        kinship: representative.kinship || "",
        phone: representative.phone || "",
        email: representative.email || "",
        authorized_to_sign: Boolean(representative.authorized_to_sign),
      };
      this.representativeFormError = "";
      this.representativeFormOpen = true;
    },
    cancelRepresentativeEdit() {
      this.representativeFormError = "";
      this.representativeFormOpen = false;
    },
    async saveRepresentative() {
      if (this.representativeSaving) return;
      this.representativeSaving = true;
      this.representativeFormError = "";
      const payload = {
        ...this.representativeForm,
        full_name: this.representativeForm.full_name.trim(),
        identification_type: this.representativeForm.identification_type.trim(),
        identification_number: this.representativeForm.identification_number.trim(),
        relationship: this.representativeForm.relationship.trim(),
        kinship: this.representativeForm.kinship.trim() || null,
        phone: this.representativeForm.phone.trim() || null,
        email: this.representativeForm.email.trim() || null,
      };
      try {
        if (this.editingRepresentativeId) {
          await patientApi.updatePatientRepresentative(
            this.patientId,
            this.editingRepresentativeId,
            payload
          );
        } else {
          await patientApi.createPatientRepresentative(this.patientId, payload);
        }
        this.representativeFormOpen = false;
        await this.loadRepresentatives();
      } catch (error) {
        this.representativeFormError = getErrorMessage(error);
      } finally {
        this.representativeSaving = false;
      }
    },
    async changeRepresentativeStatus(representative) {
      const nextStatus = !representative.status;
      const message = nextStatus
        ? "¿Reactivar este representante? La autorización para firmar deberá verificarse nuevamente."
        : "¿Desactivar este representante y retirar su autorización para firmar?";
      if (!window.confirm(message)) return;
      try {
        await patientApi.changePatientRepresentativeStatus(
          this.patientId,
          representative.id,
          nextStatus
        );
        await this.loadRepresentatives();
      } catch (error) {
        this.representativeError = getErrorMessage(error);
      }
    },
    formatRepresentativeDate(value) {
      if (!value) return "";
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value));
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

.medical-history-editor {
  margin-top: 20px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.medical-history-editor > header,
.medical-history-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.medical-history-editor h3 {
  margin: 0 0 4px;
  color: var(--color-text-primary);
  font-size: 0.95rem;
}

.medical-history-editor header p {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.82rem;
}

.medical-history-editor button {
  min-height: 36px;
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-primary);
  font-weight: 600;
}

.medical-history-form {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.medical-history-form label {
  display: grid;
  gap: 6px;
}

.medical-history-form label span {
  color: var(--color-text-secondary);
  font-size: 0.82rem;
  font-weight: 600;
}

.medical-history-form textarea {
  width: 100%;
  min-height: 5rem;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-primary);
  resize: vertical;
}

.medical-history-actions {
  justify-content: flex-end;
}

.medical-history-actions button[type="submit"] {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: #fff;
}

.medical-history-error {
  margin: 0;
  color: var(--color-danger, #a52828);
}

.representatives-editor {
  display: grid;
  gap: 12px;
  margin-top: 16px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
}

.representatives-editor > header,
.representative-list li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.representatives-editor h3 {
  margin: 0 0 4px;
  color: var(--color-text-primary);
  font-size: 0.95rem;
}

.representatives-editor header p,
.representative-empty,
.representative-disclaimer {
  margin: 0;
  color: var(--color-text-secondary);
  font-size: 0.82rem;
}

.representatives-editor button {
  min-height: 36px;
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-primary);
  font-weight: 600;
}

.representative-list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.representative-list li {
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}

.representative-list li > div:first-child {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.representative-list small,
.representative-list li > div:first-child > span {
  color: var(--color-text-secondary);
  overflow-wrap: anywhere;
}

.representative-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.representative-form {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.representative-form .representative-authorization,
.representative-form .representative-disclaimer,
.representative-form .medical-history-error,
.representative-form .medical-history-actions {
  grid-column: 1 / -1;
}

.representative-form .representative-authorization {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  color: var(--color-text-primary);
  font-size: 0.88rem;
}

.representative-form .representative-authorization input {
  flex: 0 0 auto;
  margin-top: 3px;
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
  .representative-form {
    grid-template-columns: minmax(0, 1fr);
  }
  .representative-list li {
    flex-direction: column;
  }
  .skeleton-grid {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
