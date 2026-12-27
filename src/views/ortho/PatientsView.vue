<template>
  <main class="patients-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">LUMII Ortho</p>
        <h1>Pacientes</h1>
      </div>
      <button class="primary" type="button" @click="openCreate"><LumiiIcon name="plus" label="Nuevo paciente" /> Nuevo paciente</button>
    </div>

    <section class="filters" aria-label="Filtros de pacientes">
      <input v-model="search" type="search" placeholder="Buscar por nombre, identificación o teléfono" @input="loadPatients" />
      <select v-model="status" @change="loadPatients">
        <option value="">Todos</option>
        <option value="true">Activos</option>
        <option value="false">Inactivos</option>
      </select>
    </section>

    <StateMessage v-if="loading" kind="loading" message="Cargando pacientes..." />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <StateMessage v-else-if="patients.length === 0" kind="empty" message="No hay pacientes para los filtros seleccionados." />

    <div v-else class="patient-table">
      <div class="patient-row patient-head">
        <span>Paciente</span><span>Identificación</span><span>Contacto</span><span>Estado</span><span></span>
      </div>
      <div v-for="patient in patients" :key="patient.id" class="patient-row">
        <button class="patient-name" data-label="Paciente" type="button" @click="openDetail(patient)">
          {{ patient.full_name || `${patient.first_name} ${patient.last_name}` }}
        </button>
        <span data-label="Identificación">{{ patient.identification_type }} {{ patient.identification_number }}</span>
        <span data-label="Contacto">{{ patient.phone || patient.email || "-" }}</span>
        <LumiiBadge data-label="Estado" :variant="patient.status ? 'success' : 'neutral'">{{ patient.status ? "Activo" : "Inactivo" }}</LumiiBadge>
        <div class="actions">
          <button type="button" @click="openEdit(patient)"><LumiiIcon name="edit" /> Editar</button>
          <button type="button" class="danger" @click="confirmStatus(patient)">
            <LumiiIcon :name="patient.status ? 'close' : 'success'" :label="patient.status ? 'Desactivar' : 'Activar'" />
            {{ patient.status ? "Desactivar" : "Activar" }}
          </button>
        </div>
      </div>
    </div>

    <MainModal :showModal="formOpen" :defaultButton="false" @close-modal="closeForm">
      <h2>{{ editing ? "Editar paciente" : "Nuevo paciente" }}</h2>
      <form class="patient-form" @submit.prevent="savePatient">
        <div class="form-grid">
          <label>Nombre<input v-model="form.first_name" required maxlength="100" /></label>
          <label>Apellido<input v-model="form.last_name" required maxlength="100" /></label>
          <label>Tipo identificación
            <select v-model="form.identification_type">
              <option value="CC">CC</option><option value="CE">CE</option><option value="TI">TI</option><option value="PA">Pasaporte</option>
            </select>
          </label>
          <label>Número identificación<input v-model="form.identification_number" required maxlength="50" /></label>
          <label>Teléfono<input v-model="form.phone" maxlength="30" /></label>
          <label>Email<input v-model="form.email" type="email" maxlength="255" /></label>
          <label>Fecha de nacimiento<MainDatePicker v-model="form.birth_date" name="birth_date" /></label>
          <label>Dirección<input v-model="form.address" maxlength="255" /></label>
        </div>
        <label>Notas administrativas<textarea v-model="form.administrative_notes" maxlength="5000"></textarea></label>
        <p v-if="formError" class="state error">{{ formError }}</p>
        <button class="primary" type="submit" :disabled="saving"><LumiiIcon name="success" /> {{ saving ? "Guardando..." : "Guardar" }}</button>
      </form>
    </MainModal>

    <MainModal :showModal="detailOpen" :defaultButton="true" @close-modal="detailOpen = false">
      <h2>{{ detail.patient ? `${detail.patient.first_name} ${detail.patient.last_name}` : "Paciente" }}</h2>
      <template v-if="detail.patient">
        <p><strong>Identificación:</strong> {{ detail.patient.identification_type }} {{ detail.patient.identification_number }}</p>
        <p><strong>Contacto:</strong> {{ detail.patient.phone || "-" }} · {{ detail.patient.email || "-" }}</p>
        <p><strong>Saldo pendiente:</strong> ${{ Number(detail.pending_balance || 0).toLocaleString("es-CO") }}</p>
        <p><strong>Citas registradas:</strong> {{ detail.appointments?.length || 0 }}</p>
        <section class="patient-treatment-summary" aria-label="Resumen de tratamientos">
          <div class="summary-heading">
            <h3>Tratamientos activos</h3>
            <router-link to="/ortho/treatments">Ver tratamientos</router-link>
          </div>
          <p v-if="!detail.active_treatments?.length" class="muted">No hay tratamientos activos.</p>
          <article v-for="treatment in detail.active_treatments" :key="treatment.id" class="patient-treatment-card">
            <router-link :to="`/ortho/treatments/${treatment.id}`">{{ treatment.name }}</router-link>
            <span>Próximo control: {{ treatment.next_control ? formatDateTime(treatment.next_control.scheduled_at) : "Sin programar" }}</span>
          </article>
          <p v-if="detail.paused_treatments?.length" class="warning">Hay {{ detail.paused_treatments.length }} tratamiento(s) pausado(s).</p>
          <p v-if="detail.treatments_without_upcoming_control?.length" class="warning">Hay tratamientos sin próximo control.</p>
          <h3>Próximos controles</h3>
          <ul v-if="detail.upcoming_controls?.length">
            <li v-for="control in detail.upcoming_controls" :key="control.id">
              {{ formatDateTime(control.scheduled_at) }} · {{ control.treatment?.name }}
              <router-link :to="`/ortho/treatments/${control.treatment_id}`">Abrir</router-link>
            </li>
          </ul>
          <p v-else class="muted">No hay controles próximos.</p>
          <h3>Controles vencidos</h3>
          <ul v-if="detail.overdue_controls?.length">
            <li v-for="control in detail.overdue_controls" :key="control.id">
              {{ formatDateTime(control.scheduled_at) }} · {{ control.treatment?.name }}
              <router-link :to="`/ortho/treatments/${control.treatment_id}`">Abrir</router-link>
            </li>
          </ul>
          <p v-else class="muted">No hay controles vencidos.</p>
          <details v-if="detail.treatments?.length">
            <summary>Historial administrativo de tratamientos</summary>
            <ul>
              <li v-for="treatment in detail.treatments" :key="`history-${treatment.id}`">
                <router-link :to="`/ortho/treatments/${treatment.id}`">{{ treatment.name }}</router-link>
                · {{ treatmentStatusLabel(treatment.status) }}
                <span v-if="treatment.events?.length"> · {{ treatment.events.length }} cambio(s)</span>
              </li>
            </ul>
          </details>
        </section>
      </template>
      <p v-else class="state">Cargando detalle...</p>
    </MainModal>

    <MainModal :showModal="statusOpen" :defaultButton="false" @close-modal="statusOpen = false">
      <h2>{{ statusTarget?.status ? "Desactivar paciente" : "Activar paciente" }}</h2>
      <p>El paciente conserva su historial administrativo.</p>
      <div class="confirm-actions">
        <button type="button" @click="statusOpen = false">Cancelar</button>
        <button type="button" class="danger" @click="changeStatus">Confirmar</button>
      </div>
    </MainModal>
  </main>
</template>

<script>
import patientApi from "api/patient/index.js";
import MainModal from "@/components/MainModal.vue";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import LumiiBadge from "@/components/LumiiBadge.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";

const emptyForm = () => ({
  first_name: "",
  last_name: "",
  identification_type: "CC",
  identification_number: "",
  phone: "",
  email: "",
  address: "",
  birth_date: null,
  administrative_notes: "",
});

export default {
  components: { MainModal, StateMessage, LumiiBadge, MainDatePicker },
  data() {
    return {
      patients: [],
      search: "",
      status: "",
      loading: false,
      saving: false,
      error: "",
      formError: "",
      formOpen: false,
      detailOpen: false,
      statusOpen: false,
      editing: null,
      statusTarget: null,
      form: emptyForm(),
      detail: {},
      searchTimer: null,
    };
  },
  created() {
    this.search = String(this.$route.query.q || "");
    this.loadPatients();
  },
  watch: {
    "$route.query.q"(query) { this.search = String(query || ""); this.loadPatients(); },
  },
  methods: {
    async loadPatients() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(async () => {
        this.loading = true;
        this.error = "";
        try {
          const response = await patientApi.getPatients({
            search: this.search,
            status: this.status,
            per_page: 25,
          });
          this.patients = response.data?.data || [];
        } catch (error) {
          this.error = showErrorToast(error, "No fue posible cargar los pacientes.");
        } finally {
          this.loading = false;
        }
      }, 250);
    },
    openCreate() {
      this.editing = null;
      this.form = emptyForm();
      this.formError = "";
      this.formOpen = true;
    },
    openEdit(patient) {
      this.editing = patient.id;
      this.form = {
        first_name: patient.first_name,
        last_name: patient.last_name,
        identification_type: patient.identification_type,
        identification_number: patient.identification_number,
        phone: patient.phone || "",
        email: patient.email || "",
        address: patient.address || "",
        birth_date: patient.birth_date ? String(patient.birth_date).slice(0, 10) : null,
        administrative_notes: patient.administrative_notes || "",
      };
      this.formError = "";
      this.formOpen = true;
    },
    closeForm() {
      this.formOpen = false;
    },
    async savePatient() {
      this.saving = true;
      this.formError = "";
      try {
        const payload = { ...this.form };
        if (payload.birth_date instanceof Date) payload.birth_date = payload.birth_date.toISOString().slice(0, 10);
        if (this.editing) {
          await patientApi.updatePatient(this.editing, payload);
        } else {
          await patientApi.createPatient(payload);
        }
        this.formOpen = false;
        await this.loadPatients();
      } catch (error) {
        const errors = error.response?.data?.errors;
        this.formError = errors
          ? Object.values(errors).flat().join(" ")
          : error.userMessage || error.response?.data?.message || "No fue posible guardar el paciente.";
        showErrorToast(error, "No fue posible guardar el paciente.");
      } finally {
        this.saving = false;
      }
    },
    async openDetail(patient) {
      this.detailOpen = true;
      this.detail = {};
      try {
        const response = await patientApi.getPatient(patient.id);
        this.detail = response.data || {};
      } catch (error) {
        this.detail = {};
        this.detailOpen = false;
        this.error = showErrorToast(error, "No fue posible cargar el detalle.");
      }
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
        await this.loadPatients();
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
.filters { display:grid; grid-template-columns:minmax(240px, 1fr) 180px; gap:.75rem; margin-bottom:1rem; }
.filters input,.filters select { width:100%; box-sizing:border-box; }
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
.error { color:var(--color-danger-soft); }
.patient-form { display:grid; gap:1rem; min-width:min(720px,80vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.patient-form label { display:grid; gap:.35rem; }
.patient-form textarea { min-height:90px; resize:vertical; }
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
  .patient-form { min-width:0; }
  .form-grid { grid-template-columns:1fr; }
}
</style>
