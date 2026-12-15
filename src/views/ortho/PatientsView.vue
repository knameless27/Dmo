<template>
  <main class="patients-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">DMO Ortho</p>
        <h1>Pacientes</h1>
      </div>
      <button class="primary" type="button" @click="openCreate">Nuevo paciente</button>
    </div>

    <section class="filters" aria-label="Filtros de pacientes">
      <input v-model="search" type="search" placeholder="Buscar por nombre, identificación o teléfono" @input="loadPatients" />
      <select v-model="status" @change="loadPatients">
        <option value="">Todos</option>
        <option value="true">Activos</option>
        <option value="false">Inactivos</option>
      </select>
    </section>

    <p v-if="loading" class="state">Cargando pacientes...</p>
    <p v-else-if="error" class="state error">{{ error }}</p>
    <p v-else-if="patients.length === 0" class="state">No hay pacientes para los filtros seleccionados.</p>

    <div v-else class="patient-table">
      <div class="patient-row patient-head">
        <span>Paciente</span><span>Identificación</span><span>Contacto</span><span>Estado</span><span></span>
      </div>
      <div v-for="patient in patients" :key="patient.id" class="patient-row">
        <button class="patient-name" type="button" @click="openDetail(patient)">
          {{ patient.full_name || `${patient.first_name} ${patient.last_name}` }}
        </button>
        <span>{{ patient.identification_type }} {{ patient.identification_number }}</span>
        <span>{{ patient.phone || patient.email || "-" }}</span>
        <span :class="patient.status ? 'status active' : 'status inactive'">
          {{ patient.status ? "Activo" : "Inactivo" }}
        </span>
        <div class="actions">
          <button type="button" @click="openEdit(patient)">Editar</button>
          <button type="button" class="danger" @click="confirmStatus(patient)">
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
          <label>Fecha de nacimiento<input v-model="form.birth_date" type="date" /></label>
          <label>Dirección<input v-model="form.address" maxlength="255" /></label>
        </div>
        <label>Notas administrativas<textarea v-model="form.administrative_notes" maxlength="5000"></textarea></label>
        <p v-if="formError" class="state error">{{ formError }}</p>
        <button class="primary" type="submit" :disabled="saving">{{ saving ? "Guardando..." : "Guardar" }}</button>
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

const emptyForm = () => ({
  first_name: "",
  last_name: "",
  identification_type: "CC",
  identification_number: "",
  phone: "",
  email: "",
  address: "",
  birth_date: "",
  administrative_notes: "",
});

export default {
  components: { MainModal },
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
    this.loadPatients();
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
          this.error = error.response?.data?.message || "No fue posible cargar los pacientes.";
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
        birth_date: patient.birth_date ? String(patient.birth_date).slice(0, 10) : "",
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
        if (this.editing) {
          await patientApi.updatePatient(this.editing, this.form);
        } else {
          await patientApi.createPatient(this.form);
        }
        this.formOpen = false;
        await this.loadPatients();
      } catch (error) {
        const errors = error.response?.data?.errors;
        this.formError = errors
          ? Object.values(errors).flat().join(" ")
          : error.response?.data?.message || "No fue posible guardar el paciente.";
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
        this.error = error.response?.data?.message || "No fue posible cargar el detalle.";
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
        this.error = error.response?.data?.message || "No fue posible cambiar el estado.";
        this.statusOpen = false;
      }
    },
  },
};
</script>
<style scoped>
.patients-page { width: 100%; box-sizing: border-box; padding: 2rem; color: #f7f6f9; }
.page-heading { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.25rem; }
.eyebrow { margin:0; color:#c2c0d6; text-transform:uppercase; font-size:.75rem; letter-spacing:.12em; }
h1,h2 { margin:.25rem 0 1rem; }
.filters { display:grid; grid-template-columns:minmax(240px, 1fr) 180px; gap:.75rem; margin-bottom:1rem; }
.filters input,.filters select { width:100%; box-sizing:border-box; }
.patient-table { border:1px solid #464a66; border-radius:12px; overflow:hidden; }
.patient-row { display:grid; grid-template-columns:minmax(180px,1.4fr) 150px minmax(160px,1fr) 90px 170px; gap:.75rem; align-items:center; padding:.85rem 1rem; border-top:1px solid #464a66; }
.patient-head { border-top:0; background:#464a66; font-size:.85rem; font-weight:700; }
.patient-name { text-align:left; background:transparent; color:#e4e3f4; padding:0; }
.actions { display:flex; gap:.5rem; }
.actions button,.confirm-actions button { padding:.55rem .7rem; }
.status { font-weight:700; }
.status.active { color:#28c76f; }.status.inactive { color:#fa69ac; }
.danger { background:#fa69ac !important; color:#303348 !important; }
.primary { background:#7367f0; color:white; }
.state { padding:1.25rem; text-align:center; background:#464a66; border-radius:10px; }
.error { color:#ffc1df; }
.patient-form { display:grid; gap:1rem; min-width:min(720px,80vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.patient-form label { display:grid; gap:.35rem; }
.patient-form textarea { min-height:90px; resize:vertical; }
.confirm-actions { display:flex; justify-content:flex-end; gap:.75rem; }
.patient-treatment-summary { margin-top:1.25rem; padding:1rem; background:#393c53; border-radius:10px; }
.summary-heading { display:flex; justify-content:space-between; align-items:center; gap:.75rem; }
.summary-heading h3,.patient-treatment-summary h3 { margin:.4rem 0; }
.patient-treatment-card { display:flex; justify-content:space-between; gap:.75rem; padding:.55rem 0; border-top:1px solid #5b607e; }
.patient-treatment-summary li { margin:.4rem 0; }
.warning { color:#ffd27a; font-weight:700; }
.muted { color:#c2c0d6; }
@media (max-width: 760px) {
  .patients-page { padding:1rem; }
  .page-heading { align-items:flex-end; }
  .filters { grid-template-columns:1fr; }
  .patient-head { display:none; }
  .patient-row { grid-template-columns:1fr; }
  .patient-form { min-width:0; }
  .form-grid { grid-template-columns:1fr; }
}
</style>
