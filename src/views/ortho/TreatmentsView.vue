<template>
  <main class="treatments-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">LUMII Ortho</p>
        <h1>Tratamientos</h1>
      </div>
      <button class="primary" type="button" @click="openCreate">Nuevo tratamiento</button>
    </header>

    <section class="filters" aria-label="Filtros de tratamientos">
      <label>Buscar
        <input v-model="search" type="search" placeholder="Tratamiento o paciente" @input="scheduleLoad" />
      </label>
      <label>Estado
        <select v-model="status" aria-label="Filtrar por estado" @change="loadTreatments">
          <option value="">Todos los estados</option>
          <option v-for="item in statuses" :key="item.value" :value="item.value">{{ item.label }}</option>
        </select>
      </label>
    </section>

    <p v-if="feedback" class="feedback" role="status">{{ feedback }}</p>
    <StateMessage v-if="loading" kind="loading" message="Cargando tratamientos..." />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <StateMessage v-else-if="treatments.length === 0" kind="empty" message="No hay tratamientos para los filtros seleccionados." />

    <section v-else class="treatment-list" aria-label="Listado de tratamientos">
      <article v-for="treatment in treatments" :key="treatment.id" class="treatment-card">
        <div class="treatment-main">
          <router-link class="treatment-title" :to="`/ortho/treatments/${treatment.id}`">{{ treatment.name }}</router-link>
          <p>{{ treatment.patient?.name || "Paciente" }} · {{ treatment.professional?.name || "Sin profesional" }}</p>
          <p>Inicio: {{ formatDate(treatment.start_date) }}<span v-if="treatment.estimated_end_date"> · Fin estimado: {{ formatDate(treatment.estimated_end_date) }}</span></p>
          <p v-if="treatment.next_control">Próximo control: {{ formatDateTime(treatment.next_control.scheduled_at) }}</p>
          <p v-else-if="treatment.alerts?.without_upcoming_control" class="warning">Sin próximo control</p>
        </div>
        <div class="treatment-meta">
          <span class="status-pill" :class="`status-${treatment.status}`">{{ statusLabel(treatment.status) }}</span>
          <span v-if="treatment.alerts?.overdue_control" class="warning">Control vencido</span>
          <button type="button" @click="$router.push(`/ortho/treatments/${treatment.id}`)">Ver detalle</button>
        </div>
      </article>
    </section>

    <nav v-if="pagination.last_page > 1" class="pagination" aria-label="Paginación de tratamientos">
      <button type="button" :disabled="pagination.current_page <= 1" @click="changePage(pagination.current_page - 1)">Anterior</button>
      <span>Página {{ pagination.current_page }} de {{ pagination.last_page }}</span>
      <button type="button" :disabled="pagination.current_page >= pagination.last_page" @click="changePage(pagination.current_page + 1)">Siguiente</button>
    </nav>

    <MainModal :showModal="formOpen" :defaultButton="false" @close-modal="closeForm">
      <div class="treatment-modal">
        <h2>Nuevo tratamiento</h2>
        <form class="treatment-form" @submit.prevent="saveTreatment">
          <label>Paciente
            <select v-model="form.patient_id" required aria-label="Paciente">
              <option value="" disabled>Selecciona un paciente</option>
              <option v-for="patient in patients" :key="patient.id" :value="String(patient.id)">{{ patientName(patient) }}</option>
            </select>
          </label>
          <label>Profesional responsable
            <select v-model="form.professional_id" required aria-label="Profesional responsable">
              <option value="" disabled>Selecciona un profesional</option>
              <option v-for="professional in professionals" :key="professional.id" :value="String(professional.id)">{{ professional.name }}</option>
            </select>
          </label>
          <label>Nombre o tipo de tratamiento<input v-model.trim="form.name" required maxlength="150" /></label>
          <label>Descripción administrativa<textarea v-model.trim="form.description" maxlength="10000"></textarea></label>
          <div class="form-grid">
            <label>Fecha de inicio<MainDatePicker v-model="form.start_date" name="start_date" required /></label>
            <label>Fecha estimada de finalización<MainDatePicker v-model="form.estimated_end_date" name="estimated_end_date" /></label>
            <label>Costo administrativo<input v-model="form.cost" type="number" min="0" step="0.01" /></label>
          </div>
          <label>Notas administrativas<textarea v-model.trim="form.notes" maxlength="10000"></textarea></label>
          <p v-if="optionsError" class="state error" role="alert">{{ optionsError }}</p>
          <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
          <div class="form-actions">
            <button type="button" @click="closeForm">Cancelar</button>
            <button class="primary" type="submit" :disabled="saving || !optionsReady">{{ saving ? "Guardando..." : "Crear tratamiento" }}</button>
          </div>
        </form>
      </div>
    </MainModal>
  </main>
</template>

<script>
import patientApi from "api/patient/index.js";
import professionalApi from "api/professional/index.js";
import treatmentApi from "api/treatment/index.js";
import MainModal from "@/components/MainModal.vue";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";

const responseList = (response) => {
  const data = response?.data?.data || response?.data || [];
  return Array.isArray(data) ? data : data.data || [];
};
const responseItem = (response) => response?.data?.data || response?.data || {};
const emptyForm = () => ({
  patient_id: "",
  professional_id: "",
  name: "",
  description: "",
  start_date: new Date().toLocaleDateString("en-CA", { timeZone: "America/Bogota" }),
  estimated_end_date: null,
  cost: "",
  notes: "",
});

export default {
  components: { MainModal, StateMessage, MainDatePicker },
  data() {
    return {
      treatments: [],
      patients: [],
      professionals: [],
      search: "",
      status: "",
      page: 1,
      pagination: { current_page: 1, last_page: 1, total: 0 },
      statuses: [
        { value: "planned", label: "Planificado" },
        { value: "active", label: "Activo" },
        { value: "paused", label: "Pausado" },
        { value: "completed", label: "Finalizado" },
        { value: "cancelled", label: "Cancelado" },
      ],
      loading: false,
      saving: false,
      error: "",
      formOpen: false,
      formError: "",
      optionsError: "",
      feedback: "",
      searchTimer: null,
      form: emptyForm(),
    };
  },
  computed: {
    optionsReady() {
      return this.patients.length > 0 && this.professionals.length > 0 && !this.optionsError;
    },
  },
  created() {
    this.loadTreatments();
    this.loadOptions();
  },
  beforeUnmount() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    async loadOptions() {
      this.optionsError = "";
      try {
        const [patients, professionals] = await Promise.all([
          patientApi.getPatients({ status: "true", per_page: 100 }),
          professionalApi.getProfessionals({ status: "true", per_page: 100 }),
        ]);
        this.patients = responseList(patients);
        this.professionals = responseList(professionals);
      } catch (error) {
        this.optionsError = this.errorMessage(error, "No fue posible cargar pacientes y profesionales.");
        showErrorToast(error, "No fue posible cargar pacientes y profesionales.");
      }
    },
    scheduleLoad() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => {
        this.page = 1;
        this.loadTreatments();
      }, 250);
    },
    async loadTreatments() {
      this.loading = true;
      this.error = "";
      try {
        const response = await treatmentApi.getTreatments({
          search: this.search,
          status: this.status,
          page: this.page,
          per_page: 20,
        });
        const payload = response?.data?.data || {};
        this.treatments = Array.isArray(payload) ? payload : payload.data || [];
        this.pagination = {
          current_page: payload.current_page || 1,
          last_page: payload.last_page || 1,
          total: payload.total || this.treatments.length,
        };
      } catch (error) {
        this.treatments = [];
        this.error = this.errorMessage(error, "No fue posible cargar los tratamientos.");
        showErrorToast(error, "No fue posible cargar los tratamientos.");
      } finally {
        this.loading = false;
      }
    },
    changePage(page) {
      this.page = page;
      this.loadTreatments();
    },
    openCreate() {
      this.form = emptyForm();
      this.formError = "";
      this.formOpen = true;
    },
    closeForm() {
      this.formOpen = false;
    },
    async saveTreatment() {
      this.saving = true;
      this.formError = "";
      this.feedback = "";
      const payload = { ...this.form };
      payload.patient_id = Number(payload.patient_id);
      payload.professional_id = Number(payload.professional_id);
      if (!payload.estimated_end_date) payload.estimated_end_date = null;
      if (payload.cost === "") delete payload.cost;
      if (payload.start_date instanceof Date) payload.start_date = payload.start_date.toISOString().slice(0, 10);
      if (payload.estimated_end_date instanceof Date) payload.estimated_end_date = payload.estimated_end_date.toISOString().slice(0, 10);
      try {
        const response = await treatmentApi.createTreatment(payload);
        const treatment = responseItem(response);
        this.formOpen = false;
        this.$router.push(`/ortho/treatments/${treatment.id}`);
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible crear el tratamiento.");
        showErrorToast(error, "No fue posible crear el tratamiento.");
      } finally {
        this.saving = false;
      }
    },
    patientName(patient) {
      return patient.full_name || `${patient.first_name || ""} ${patient.last_name || ""}`.trim();
    },
    statusLabel(status) {
      return this.statuses.find((item) => item.value === status)?.label || status;
    },
    formatDate(value) {
      if (!value) return "Sin fecha";
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "America/Bogota" }).format(new Date(`${value}T12:00:00`));
    },
    formatDateTime(value) {
      if (!value) return "Sin fecha";
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Bogota",
      }).format(new Date(value));
    },
    errorMessage(error, fallback) {
      const data = error.response?.data;
      return data?.errors ? Object.values(data.errors).flat().join(" ") : data?.message || fallback;
    },
  },
};
</script>

<style scoped>
.treatments-page { width:100%; max-width:1440px; box-sizing:border-box; padding:clamp(1rem,2vw,1.75rem); color:var(--color-text); margin:0 auto; }
.page-heading { display:flex; justify-content:space-between; align-items:center; gap:1rem; margin-bottom:1.25rem; }
.eyebrow { margin:0; color:var(--color-text-muted); text-transform:uppercase; font-size:.75rem; letter-spacing:.12em; }
h1,h2 { margin:.25rem 0 1rem; }
.filters { display:grid; grid-template-columns:minmax(240px,1fr) 240px; gap:.75rem; margin-bottom:1rem; }
.filters label,.treatment-form label { display:grid; gap:.35rem; }
.filters input,.filters select { width:100%; box-sizing:border-box; }
.treatment-list { display:grid; gap:0; border-top:1px solid var(--color-border); }
.treatment-card { display:grid; grid-template-columns:minmax(0,1fr) minmax(160px,auto); justify-content:space-between; align-items:center; gap:1rem; padding:1rem .35rem; background:transparent; border:0; border-bottom:1px solid var(--color-border); border-radius:0; }
.treatment-main p { margin:.35rem 0; }
.treatment-title { color:var(--color-ink); font-size:1.02rem; font-weight:700; }
.treatment-meta { display:flex; flex-direction:column; align-items:flex-end; gap:.55rem; }
.status-pill { padding:.28rem .6rem; border-radius:999px; background:var(--color-background); font-weight:700; }
.status-active { color:var(--color-success); }.status-planned { color:var(--color-info); }.status-paused,.warning { color:var(--color-warning); }.status-completed { color:var(--color-brand-500); }.status-cancelled { color:var(--color-danger); }
.warning { font-weight:700; }
.state,.feedback { padding:1rem; text-align:center; background:var(--color-surface); border-radius:10px; }
.feedback { text-align:left; background:var(--color-success-soft); color:var(--color-success); }
.error { color:var(--color-error); }
.pagination,.form-actions { display:flex; justify-content:space-between; align-items:center; gap:.75rem; margin-top:1rem; }
.pagination button,.form-actions button { padding:.55rem .8rem; }
.primary { background:var(--color-primary); color:white; }
.treatment-form { display:grid; gap:1rem; min-width:min(720px,82vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.form-grid label:last-child:nth-child(odd) { grid-column:1 / -1; }
.treatment-form textarea { min-height:80px; resize:vertical; }
.form-actions { justify-content:flex-end; }
@media (max-width:760px) {
  .treatments-page { padding:1rem; }
  .page-heading { align-items:flex-end; }
  .filters,.form-grid { grid-template-columns:1fr; }
  .treatment-card { grid-template-columns:1fr; align-items:flex-start; }
  .treatment-meta { align-items:flex-start; }
  .treatment-form { min-width:0; }
  .pagination { font-size:.9rem; }
}
</style>
