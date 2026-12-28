<template>
  <main class="patients-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">LUMII</p>
        <h1>Pacientes</h1>
      </div>
      <button class="primary" type="button" @click="$refs.crudTable.openCreate"><LumiiIcon name="plus" label="Nuevo paciente" /> Nuevo paciente</button>
    </div>

    <LumiiDefaultViewTable
      ref="crudTable"
      :columns="patientColumns"
      :items="patients"
      :loading="loading"
      title="Paciente"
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
      <template #full_name="{ item: {first_name, last_name} }">
        {{ first_name }} {{ last_name }}
      </template>
      <template #identification_number="{ item: {identification_number, identification_type} }">
        {{ identification_type }} - {{ identification_number }}
      </template>
      <template #status="{ item }">
        <LumiiBadge :variant="item.status ? 'success' : 'neutral'">{{ item.status ? "Activo" : "Inactivo" }}</LumiiBadge>
      </template>
      <template #additional-actions-prev="{ item }">
        <LumiiIcon name="view" label="Ver detalle" size="14" class="lumii-table__action-icon" @click="openDetail(item)" />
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
import { showErrorToast } from "api/errors.js";
import { getUser, isPlatformSuperadmin } from "@/store/auth/main.js";
import LumiiBadge from "@/components/LumiiBadge.vue";
import LumiiDefaultViewTable from "@/components/tables/LumiiDefaultViewTable.vue";
import PatientDetailModal from "@/views/ortho/components/PatientDetailModal.vue";
import PatientStatusModal from "@/views/ortho/components/PatientStatusModal.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  components: { LumiiBadge, LumiiDefaultViewTable, PatientDetailModal, PatientStatusModal, LumiiIcon },
  data() {
    return {
      patients: [],
      loading: false,
      error: "",
      detailOpen: false,
      detailPatientId: null,
      statusOpen: false,
      statusTarget: null,
    };
  },
  computed: {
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
        { key: "search", label: "Buscar", type: "text", placeholder: "Nombre, identificación o teléfono" },
        { key: "status", label: "Estado", type: "select", placeholder: "Todos", options: [
          { label: "Todos", value: "" },
          { label: "Activo", value: true },
          { label: "Inactivo", value: false },
        ], optionLabel: "label", optionValue: "value" },
      ];
    },
    patientFormFields() {
      return [
        { key: "first_name", label: "Nombre", type: "text", required: true, placeholder: "Nombres" },
        { key: "last_name", label: "Apellido", type: "text", required: true, placeholder: "Apellidos" },
        { key: "identification_type", label: "Tipo identificación", type: "select", placeholder: "CC", options: [
          { label: "CC", value: "CC" },
          { label: "CE", value: "CE" },
          { label: "TI", value: "TI" },
          { label: "Pasaporte", value: "PA" },
        ], optionLabel: "label", optionValue: "value" },
        { key: "identification_number", label: "Número identificación", type: "text", required: true, placeholder: "Número" },
        { key: "phone", label: "Teléfono", type: "text", placeholder: "Teléfono" },
        { key: "email", label: "Email", type: "text", placeholder: "correo@ejemplo.com" },
        { key: "birth_date", label: "Fecha de nacimiento", type: "date", placeholder: "" },
        { key: "address", label: "Dirección", type: "text", placeholder: "Dirección" },
        { key: "administrative_notes", label: "Notas administrativas", type: "textarea", placeholder: "Notas" },
      ];
    },
    canDeletePatient() {
      const user = getUser();
      if (!user) return false;
      if (isPlatformSuperadmin()) return true;
      const roles = (user.user?.roles || []).map((r) => (typeof r === "string" ? r : r?.name || ""));
      return roles.includes("owner") || roles.includes("admin");
    },
  },
  created() {
    this.loadPatients({});
  },
  methods: {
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
      return ({ planned: "Planificado", active: "Activo", paused: "Pausado", completed: "Finalizado", cancelled: "Cancelado" })[status] || status;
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
.patients-page { width: 100%; max-width: 1440px; box-sizing: border-box; padding: clamp(1rem, 2vw, 1.75rem); color: var(--color-text); margin: 0 auto; }
.page-heading { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.25rem; }
.eyebrow { margin:0; color:var(--color-text-muted); text-transform:uppercase; font-size:.75rem; letter-spacing:.12em; }
h1,h2 { margin:.25rem 0 1rem; }
.patient-table { border:1px solid var(--color-border); border-radius:var(--radius-md); overflow:hidden; background:var(--color-surface); }
.patient-row { display:grid; grid-template-columns:minmax(180px,1.4fr) minmax(120px,1fr) minmax(140px,1fr) 90px auto; gap:.65rem; align-items:center; padding:.65rem .85rem; border-top:1px solid var(--color-border); }
.patient-row:not(.patient-head):nth-child(odd) { background:var(--color-background); }
.patient-head { border-top:0; background:var(--color-background); color:var(--color-text-muted); font-size:.78rem; font-weight:700; text-transform:uppercase; letter-spacing:.04em; }
.patient-name { text-align:left; background:transparent; color:var(--color-primary); padding:.25rem; }
.actions { display:flex; gap:.5rem; }
.actions button,.confirm-actions button { padding:.55rem .7rem; }
.status { font-weight:700; }
.status.active { color:var(--color-success); }.status.inactive { color:var(--color-danger-soft); }
.danger { background:var(--color-danger-soft) !important; color:var(--color-text-primary) !important; }
.primary { background:var(--color-primary); color:white; }
.state { padding:1.25rem; text-align:center; background:var(--color-surface); border-radius:10px; }
.confirm-actions { display:flex; justify-content:flex-end; gap:.75rem; }
.patient-treatment-summary { margin-top:1.25rem; padding:1rem; background:var(--color-surface-secondary); border-radius:10px; }
.summary-heading { display:flex; justify-content:space-between; align-items:center; gap:.75rem; }
.summary-heading h3,.patient-treatment-summary h3 { margin:.4rem 0; }
.patient-treatment-card { display:flex; justify-content:space-between; gap:.75rem; padding:.55rem 0; border-top:1px solid var(--color-border); }
.patient-treatment-summary li { margin:.4rem 0; }
.warning { color:var(--color-warning); font-weight:700; }
.muted { color:var(--color-text-muted); }
@media (max-width: 760px) {
  .patients-page { padding:1rem; }
  .page-heading { align-items:flex-end; }
  .filters { grid-template-columns:1fr; }
  .patient-head { display:none; }
  .patient-row { grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:.4rem .75rem; padding:.85rem; }
  .patient-name { grid-column:1/-1; font-weight:700; }
  .patient-row > span::before { content:attr(data-label); display:block; color:var(--color-text-muted); font-size:.72rem; }
  .patient-row .actions { grid-column:1/-1; }
  .patient-row .actions button { flex:1; }
}
</style>
