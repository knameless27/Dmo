<template>
  <main class="patients-page">
    <p v-if="medicalPermissionError" class="medical-permission-notice" role="status">
      No se pudo confirmar el permiso para editar historial médico; los campos clínicos se mantienen ocultos.
    </p>
    <LumiiDefaultViewTable
      ref="crudTable"
      eyebrow="LUMII · Gestión clínica"
      page-title="Pacientes"
      subtitle="Consulta expedientes, gestiona contactos y revisa el historial clínico de tus pacientes."
      title="Paciente"
      table-title="Directorio de pacientes"
      create-label="Nuevo paciente"
      :stats="patientStats"
      :columns="patientColumns"
      :items="patients"
      :loading="loading"
      :filter-fields="patientFilterFields"
      :form-fields="patientFormFields"
      :create-function="createPatient"
      :edit-function="updatePatient"
      :delete-function="deletePatient"
      :can-create="true"
      :can-edit="true"
      :can-delete="canDeletePatient"
      empty-text="No hay pacientes para los filtros seleccionados."
      @load="loadPatients"
      @refresh="loadPatients"
    >
      <template #full_name="{ item }">
        <button type="button" class="patient-cell-btn" @click="openDetail(item)">
          <span class="patient-avatar">{{ getInitials(item) }}</span>
          <span class="patient-cell-text">
            <strong>{{ getFullName(item) }}</strong>
            <small v-if="item.address">{{ item.address }}</small>
          </span>
        </button>
      </template>

      <template #identification_number="{ item: { identification_number, identification_type } }">
        <span v-if="identification_number" class="patient-id-pill">
          <span v-if="identification_type" class="patient-id-type">{{ identification_type }}</span>
          <span>{{ identification_number }}</span>
        </span>
        <span v-else class="muted">-</span>
      </template>

      <template #phone="{ item }">
        <span>{{ item.phone || "-" }}</span>
      </template>

      <template #birth_date="{ item }">
        <span>{{ formatDate(item.birth_date) }}</span>
      </template>

      <template #email="{ item }">
        <span class="patient-email">{{ item.email || "-" }}</span>
      </template>

      <template #status="{ item }">
        <LumiiBadge :variant="item.status ? 'success' : 'neutral'">
          {{ item.status ? "Activo" : "Inactivo" }}
        </LumiiBadge>
      </template>

      <template #additional-actions-prev="{ item }">
      <LumiiIcon name="view" :size="15" label="Ver detalle" class="lumii-table__action-icon" @click="openDetail(item)" />
      </template>
    </LumiiDefaultViewTable>

    <PatientDetailModal
      :show="detailOpen"
      :patient-id="detailPatientId"
      @close="detailOpen = false"
    />
    <PatientStatusModal
      :show="statusOpen"
      :target="statusTarget"
      @close="statusOpen = false"
      @confirm="changeStatus"
    />
  </main>
</template>

<script>
import patientApi from "api/patient/index.js";
import businessApi from "api/business/index.js";
import { getActiveBusinessId } from "auth_store/main.js";
import { showErrorToast } from "api/errors.js";
import { getUser, isPlatformSuperadmin } from "@/store/auth/main.js";
import LumiiBadge from "@/components/LumiiBadge.vue";
import LumiiDefaultViewTable from "@/components/tables/LumiiDefaultViewTable.vue";
import PatientDetailModal from "@/views/ortho/components/PatientDetailModal.vue";
import PatientStatusModal from "@/views/ortho/components/PatientStatusModal.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  components: {
    LumiiBadge,
    LumiiDefaultViewTable,
    PatientDetailModal,
    PatientStatusModal,
    LumiiIcon,
  },
  data() {
    return {
      patients: [],
      loading: false,
      error: "",
      detailOpen: false,
      detailPatientId: null,
      statusOpen: false,
      statusTarget: null,
      medicalFieldsAccessible: false,
      medicalPermissionError: "",
    };
  },
  computed: {
    activeCount() {
      return this.patients.filter((p) => Boolean(p.status)).length;
    },
    inactiveCount() {
      return this.patients.filter((p) => !p.status).length;
    },
    patientStats() {
      return [
        { key: "total", label: "En lista", value: this.patients.length, icon: "patients", tone: "brand" },
        { key: "active", label: "Activos", value: this.activeCount, icon: "success", tone: "success" },
        { key: "inactive", label: "Inactivos", value: this.inactiveCount, icon: "clock", tone: "neutral" },
      ];
    },
    patientColumns() {
      return [
        { field: "full_name", header: "Paciente", sortable: true },
        { field: "identification_number", header: "Identificación", sortable: true },
        { field: "phone", header: "Contacto" },
        { field: "birth_date", header: "F. Nacimiento" },
        { field: "email", header: "Correo" },
        { field: "status", header: "Estado" },
      ];
    },
    patientFilterFields() {
      return [
        {
          key: "search",
          label: "Buscar",
          type: "text",
          placeholder: "Nombre, identificación o teléfono",
        },
        {
          key: "status",
          label: "Estado",
          type: "select",
          placeholder: "Todos",
          options: [
            { label: "Todos", value: "" },
            { label: "Activo", value: true },
            { label: "Inactivo", value: false },
          ],
          optionLabel: "label",
          optionValue: "value",
        },
      ];
    },
    patientFormFields() {
      const fields = [
        { key: "first_name", label: "Nombre", type: "text", required: true, placeholder: "Nombres" },
        { key: "last_name", label: "Apellido", type: "text", required: true, placeholder: "Apellidos" },
        {
          key: "identification_type",
          label: "Tipo identificación",
          type: "select",
          placeholder: "CC",
          options: [
            { label: "CC", value: "CC" },
            { label: "CE", value: "CE" },
            { label: "TI", value: "TI" },
            { label: "Pasaporte", value: "PA" },
          ],
          optionLabel: "label",
          optionValue: "value",
        },
        {
          key: "identification_number",
          label: "Número identificación",
          type: "text",
          required: true,
          placeholder: "Número",
        },
        { key: "phone", label: "Teléfono", type: "text", placeholder: "Teléfono" },
        { key: "email", label: "Email", type: "text", placeholder: "correo@ejemplo.com" },
        { key: "birth_date", label: "Fecha de nacimiento", type: "date", placeholder: "" },
        { key: "address", label: "Dirección", type: "text", placeholder: "Dirección" },
      ];
      if (this.medicalFieldsAccessible) {
        fields.push(
          { key: "allergies", label: "Alergias", type: "textarea", placeholder: "Alergias conocidas o No registra" },
          { key: "medical_history", label: "Antecedentes médicos", type: "textarea", placeholder: "Antecedentes relevantes" },
          { key: "current_medications", label: "Medicamentos actuales", type: "textarea", placeholder: "Medicamentos actuales" },
          { key: "relevant_conditions", label: "Enfermedades relevantes", type: "textarea", placeholder: "Enfermedades relevantes" },
          { key: "clinical_alerts", label: "Alertas clínicas", type: "textarea", placeholder: "Alertas importantes para la atención" },
        );
      }
      fields.push({
        key: "administrative_notes",
        label: "Notas administrativas",
        type: "textarea",
        placeholder: "Observaciones administrativas relevantes",
      });
      return fields;
    },
    canDeletePatient() {
      const user = getUser();
      if (!user) return false;
      if (isPlatformSuperadmin()) return true;
      const roles = (user.user?.roles || []).map((r) => (typeof r === "string" ? r : r?.name || ""));
      return roles.includes("owner") || roles.includes("admin");
    },
  },
  watch: {
    "$route.query.patient_id": {
      immediate: true,
      handler(patientId) {
        if (patientId) {
          this.detailPatientId = patientId;
          this.detailOpen = true;
        }
      },
    },
  },
  created() {
    this.loadPatients({});
    this.loadMedicalCapabilities();
  },
  methods: {
    async loadMedicalCapabilities() {
      try {
        const businessesResponse = await businessApi.list();
        const businesses = businessesResponse?.data?.data || businessesResponse?.data || [];
        const activeBusiness = businesses.find(
          (business) => String(business.id) === String(getActiveBusinessId())
        );
        if (!activeBusiness?.id) throw new Error("No se encontró la clínica activa.");
        const capabilitiesResponse = await businessApi.capabilities(activeBusiness.id);
        const role = activeBusiness?.pivot?.role || activeBusiness?.role;
        const capabilities = capabilitiesResponse?.data?.data || capabilitiesResponse?.data || {};
        this.medicalFieldsAccessible = Boolean(
          role && capabilities[role]?.includes("patients.medical.manage")
        );
      } catch {
        this.medicalPermissionError = "No fue posible consultar los permisos del historial médico.";
      }
    },
    getFullName(item) {
      return `${item.first_name || ""} ${item.last_name || ""}`.trim() || "Paciente";
    },
    getInitials(item) {
      const first = (item.first_name || "").trim()[0] || "";
      const last = (item.last_name || "").trim()[0] || "";
      return (first + last).toUpperCase() || "P";
    },
    formatDate(value) {
      if (!value) return "-";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(date);
    },
    async loadPatients(filters) {
      this.loading = true;
      this.error = "";
      try {
        const response = await patientApi.getPatients({ ...filters, per_page: 25 });
        this.patients = response.data?.data || [];
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cargar los pacientes.");
        this.patients = [];
      } finally {
        this.loading = false;
      }
    },
    async createPatient(values) {
      try {
        await patientApi.createPatient(values);
        this.error = "";
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible crear el paciente.");
        throw error;
      }
    },
    async updatePatient(item, values) {
      try {
        await patientApi.updatePatient(item.id, values);
        this.error = "";
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible actualizar el paciente.");
        throw error;
      }
    },
    async deletePatient(item) {
      try {
        await patientApi.deletePatient(item.id);
        this.error = "";
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible eliminar el paciente.");
        throw error;
      }
    },
    onRefresh() {
      this.loadPatients({});
    },
    openDetail(patient) {
      this.detailPatientId = patient.id;
      this.detailOpen = true;
    },
    treatmentStatusLabel(status) {
      return (
        {
          planned: "Planificado",
          active: "Activo",
          paused: "Pausado",
          completed: "Finalizado",
          cancelled: "Cancelado",
        }[status] || status
      );
    },
    formatDateTime(value) {
      if (!value) return "Sin fecha";
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Bogota",
      }).format(new Date(value));
    },
    confirmStatus(patient) {
      this.statusTarget = patient;
      this.statusOpen = true;
    },
    async changeStatus() {
      try {
        await patientApi.changePatientStatus(this.statusTarget.id, !this.statusTarget.status);
        this.statusOpen = false;
        await this.loadPatients({});
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cambiar el estado.");
        this.statusOpen = false;
      }
    },
  },
};
</script>

<style scoped>
.medical-permission-notice {
  margin: 0 auto;
  padding: 0.75rem 1rem;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}
</style>

<style scoped>
.patient-cell-btn {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  padding: 2px 4px;
  min-height: 0;
  border: none;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.patient-cell-btn:hover {
  background: transparent;
}

.patient-cell-btn:hover strong {
  color: var(--color-primary);
}

.patient-avatar {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--color-brand-700), var(--color-brand-500));
  color: #ffffff;
  font-size: 0.78rem;
  font-weight: 700;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}

.patient-cell-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.patient-cell-text strong {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text-primary);
  transition: color 0.15s ease;
}

.patient-cell-text small {
  font-size: 0.75rem;
  color: var(--color-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 220px;
}

.patient-id-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 9px;
  border-radius: var(--radius-full);
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-primary);
  white-space: nowrap;
}

.patient-id-type {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--color-primary);
}

.patient-email {
  color: var(--color-text-secondary);
  font-size: 0.84rem;
}

.muted {
  color: var(--color-text-muted);
}
</style>
