<template>
  <main class="resource-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">LUMII Ortho</p>
        <h1>Profesionales</h1>
      </div>
      <button class="primary" type="button" @click="openCreate"><LumiiIcon name="plus" label="Nuevo profesional" /> Nuevo profesional</button>
    </header>

    <section class="filters" aria-label="Filtros de profesionales">
      <input v-model="search" type="search" placeholder="Buscar nombre, documento, correo o especialidad" @input="scheduleLoad" />
      <MainDropdown v-model="status" :options="statusOptions" placeholder="Todos los estados" aria-label="Filtrar por estado" @change="loadProfessionals" />
    </section>

    <p v-if="feedback" class="feedback" role="status">{{ feedback }}</p>
    <p v-if="optionsError" class="state error" role="alert">{{ optionsError }}</p>
    <StateMessage v-if="loading" kind="loading" message="Cargando profesionales..." />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <StateMessage v-else-if="professionals.length === 0" kind="empty" message="No hay profesionales para los filtros seleccionados." />

    <section v-else class="resource-list" aria-label="Listado de profesionales">
      <article v-for="professional in professionals" :key="professional.id" class="resource-card">
        <div class="resource-main">
          <button class="resource-title" type="button" @click="openDetail(professional)">
            {{ professional.name }}
          </button>
          <p>{{ professional.specialty || "Sin especialidad registrada" }}</p>
          <p>{{ professional.email || "Sin correo" }} · {{ professional.phone || "Sin teléfono" }}</p>
          <p>Servicios: {{ serviceNames(professional.services) }}</p>
          <p :class="professional.status ? 'status active' : 'status inactive'">
            {{ professional.status ? "Activo" : "Inactivo" }}
          </p>
        </div>
        <div class="actions">
          <button type="button" @click="openEdit(professional)"><LumiiIcon name="edit" /> Editar</button>
          <button type="button" class="danger" @click="confirmStatus(professional)">
            <LumiiIcon :name="professional.status ? 'close' : 'success'" :label="professional.status ? 'Desactivar' : 'Activar'" />
            {{ professional.status ? "Desactivar" : "Activar" }}
          </button>
        </div>
      </article>
    </section>

    <MainModal :showModal="formOpen" :defaultButton="false" @close-modal="closeForm">
      <h2>{{ editing ? "Editar profesional" : "Nuevo profesional" }}</h2>
      <form class="resource-form" @submit.prevent="saveProfessional">
        <div class="form-grid">
          <label>Nombre completo<input v-model.trim="form.name" name="name" required maxlength="150" /></label>
          <label>Documento<input v-model.trim="form.identification_number" name="identification_number" maxlength="50" /></label>
          <label>Correo electrónico<input v-model.trim="form.email" name="email" type="email" maxlength="255" /></label>
          <label>Teléfono<input v-model.trim="form.phone" name="phone" maxlength="30" /></label>
          <label>Especialidad<input v-model.trim="form.specialty" name="specialty" maxlength="100" /></label>
        </div>
        <label>Perfil o descripción<textarea v-model.trim="form.profile" name="profile" maxlength="5000"></textarea></label>
        <label>Servicios que puede prestar
          <MainDropdown v-model="form.service_ids" :options="serviceOptions" multiple show-clear placeholder="Selecciona servicios" />
        </label>

        <fieldset class="availability">
          <legend>Horarios de disponibilidad</legend>
          <p v-if="form.availability.length === 0" class="muted">No hay horarios agregados.</p>
          <div v-for="(slot, index) in form.availability" :key="index" class="availability-row">
            <label>Día
              <select v-model.number="slot.day_of_week" :aria-label="`Día del horario ${index + 1}`">
                <option v-for="day in days" :key="day.value" :value="day.value">{{ day.label }}</option>
              </select>
            </label>
            <label>Desde<input v-model="slot.start_time" type="time" :aria-label="`Inicio del horario ${index + 1}`" required /></label>
            <label>Hasta<input v-model="slot.end_time" type="time" :aria-label="`Fin del horario ${index + 1}`" required /></label>
            <button type="button" class="danger" :aria-label="`Quitar horario ${index + 1}`" @click="removeAvailability(index)"><LumiiIcon name="delete" /> Quitar</button>
          </div>
          <button type="button" @click="addAvailability"><LumiiIcon name="plus" label="Agregar horario" /> Agregar horario</button>
        </fieldset>

        <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
        <div class="form-actions">
          <button type="button" @click="closeForm"><LumiiIcon name="close" /> Cancelar</button>
          <button class="primary" type="submit" :disabled="saving"><LumiiIcon name="success" /> {{ saving ? "Guardando..." : "Guardar profesional" }}</button>
        </div>
      </form>
    </MainModal>

    <MainModal :showModal="detailOpen" :defaultButton="false" @close-modal="detailOpen = false">
      <h2>{{ detail.name || "Profesional" }}</h2>
      <p v-if="detailLoading" class="state">Cargando detalle...</p>
      <p v-else-if="detailError" class="state error" role="alert">{{ detailError }}</p>
      <template v-else-if="detail.id">
        <p><strong>Especialidad:</strong> {{ detail.specialty || "No registrada" }}</p>
        <p><strong>Documento:</strong> {{ detail.identification_number || "No registrado" }}</p>
        <p><strong>Contacto:</strong> {{ detail.phone || "Sin teléfono" }} · {{ detail.email || "Sin correo" }}</p>
        <p><strong>Perfil:</strong> {{ detail.profile || "Sin descripción" }}</p>
        <p><strong>Servicios:</strong> {{ serviceNames(detail.services) }}</p>
        <p><strong>Horarios:</strong> {{ formatAvailability(detail.availabilities) }}</p>
        <button type="button" @click="detailOpen = false">Cerrar</button>
      </template>
    </MainModal>

    <MainModal :showModal="statusOpen" :defaultButton="false" @close-modal="statusOpen = false">
      <h2>{{ statusTarget?.status ? "Desactivar profesional" : "Activar profesional" }}</h2>
      <p>El cambio de estado no elimina el historial administrativo.</p>
      <div class="confirm-actions">
        <button type="button" @click="statusOpen = false">Cancelar</button>
        <button type="button" class="danger" :disabled="saving" @click="changeStatus">Confirmar</button>
      </div>
    </MainModal>
  </main>
</template>

<script>
import professionalApi from "api/professional/index.js";
import serviceApi from "api/service/index.js";
import MainModal from "@/components/MainModal.vue";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import MainDropdown from "@/components/MainDropdown.vue";

const emptyForm = () => ({
  name: "",
  identification_number: "",
  email: "",
  phone: "",
  specialty: "",
  profile: "",
  service_ids: [],
  availability: [],
});

const days = [
  { value: 1, label: "Lunes" },
  { value: 2, label: "Martes" },
  { value: 3, label: "Miércoles" },
  { value: 4, label: "Jueves" },
  { value: 5, label: "Viernes" },
  { value: 6, label: "Sábado" },
  { value: 7, label: "Domingo" },
];

export default {
  components: { MainModal, StateMessage, MainDropdown },
  data() {
    return {
      days,
      professionals: [],
      services: [],
      search: "",
      status: "",
      loading: false,
      saving: false,
      error: "",
      optionsError: "",
      formError: "",
      feedback: "",
      formOpen: false,
      detailOpen: false,
      detailLoading: false,
      detailError: "",
      statusOpen: false,
      editing: null,
      statusTarget: null,
      form: emptyForm(),
      detail: {},
      searchTimer: null,
      statusOptions: [
        { label: "Todos los estados", value: "" },
        { label: "Activos", value: "true" },
        { label: "Inactivos", value: "false" },
      ],
    };
  },
  computed: {
    serviceOptions() {
      return this.services.map((service) => ({ label: `${service.name} · ${service.duration_minutes} min`, value: Number(service.id) }));
    },
  },
  created() {
    this.loadProfessionals();
    this.loadServices();
  },
  beforeUnmount() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    async loadServices() {
      try {
        const response = await serviceApi.getServices({ per_page: 100 });
        this.services = response.data?.data || [];
        this.optionsError = "";
      } catch (error) {
        this.services = [];
        this.optionsError = error.userMessage || error.response?.data?.message || "No fue posible cargar el catálogo de servicios.";
        showErrorToast(error, "No fue posible cargar el catálogo de servicios.");
      }
    },
    scheduleLoad() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.loadProfessionals(), 250);
    },
    async loadProfessionals() {
      this.loading = true;
      this.error = "";
      try {
        const response = await professionalApi.getProfessionals({
          search: this.search,
          status: this.status,
          per_page: 100,
        });
        this.professionals = response.data?.data || [];
      } catch (error) {
        this.error = error.userMessage || error.response?.data?.message || "No fue posible cargar los profesionales.";
        showErrorToast(error, "No fue posible cargar los profesionales.");
      } finally {
        this.loading = false;
      }
    },
    openCreate() {
      this.editing = null;
      this.form = emptyForm();
      this.formError = "";
      this.formOpen = true;
    },
    openEdit(professional) {
      this.editing = professional.id;
      this.form = {
        name: professional.name || "",
        identification_number: professional.identification_number || "",
        email: professional.email || "",
        phone: professional.phone || "",
        specialty: professional.specialty || "",
        profile: professional.profile || "",
        service_ids: (professional.services || []).map((service) => Number(service.id)),
        availability: (professional.availabilities || []).map((slot) => ({
          day_of_week: Number(slot.day_of_week),
          start_time: String(slot.start_time).slice(0, 5),
          end_time: String(slot.end_time).slice(0, 5),
        })),
      };
      this.formError = "";
      this.formOpen = true;
    },
    closeForm() {
      this.formOpen = false;
    },
    addAvailability() {
      this.form.availability.push({ day_of_week: 1, start_time: "09:00", end_time: "17:00" });
    },
    removeAvailability(index) {
      this.form.availability.splice(index, 1);
    },
    serviceNames(items) {
      return items?.length ? items.map((item) => item.name).join(", ") : "Ninguno";
    },
    formatAvailability(items) {
      return items?.length
        ? items.map((slot) => `${days[Number(slot.day_of_week) - 1]?.label}: ${String(slot.start_time).slice(0, 5)}–${String(slot.end_time).slice(0, 5)}`).join(", ")
        : "Sin horarios registrados";
    },
    async saveProfessional() {
      this.saving = true;
      this.formError = "";
      this.feedback = "";
      const payload = {
        ...this.form,
        service_ids: this.form.service_ids.map(Number),
        availability: this.form.availability.map((slot) => ({
          ...slot,
          day_of_week: Number(slot.day_of_week),
        })),
      };
      try {
        if (this.editing) {
          await professionalApi.updateProfessional(this.editing, payload);
          this.feedback = "Profesional actualizado.";
        } else {
          await professionalApi.createProfessional(payload);
          this.feedback = "Profesional creado.";
        }
        this.formOpen = false;
        await this.loadProfessionals();
      } catch (error) {
        const errors = error.response?.data?.errors;
        this.formError = errors
          ? Object.values(errors).flat().join(" ")
          : error.userMessage || error.response?.data?.message || "No fue posible guardar el profesional.";
        showErrorToast(error, "No fue posible guardar el profesional.");
      } finally {
        this.saving = false;
      }
    },
    async openDetail(professional) {
      this.detailOpen = true;
      this.detailLoading = true;
      this.detailError = "";
      this.detail = {};
      try {
        const response = await professionalApi.getProfessional(professional.id);
        this.detail = response.data;
      } catch (error) {
        this.detailError = showErrorToast(error, "No fue posible cargar el detalle.");
      } finally {
        this.detailLoading = false;
      }
    },
    confirmStatus(professional) {
      this.statusTarget = professional;
      this.statusOpen = true;
    },
    async changeStatus() {
      this.saving = true;
      this.error = "";
      try {
        await professionalApi.changeProfessionalStatus(this.statusTarget.id, !this.statusTarget.status);
        this.statusOpen = false;
        this.feedback = "Estado del profesional actualizado.";
        await this.loadProfessionals();
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cambiar el estado.");
        this.statusOpen = false;
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style scoped>
.resource-page { width: 100%; max-width: 1440px; box-sizing: border-box; padding: clamp(1rem,2vw,1.75rem); color: var(--color-text); margin:0 auto; }
.page-heading { display:flex; justify-content:space-between; align-items:center; gap:1rem; margin-bottom:1.25rem; }
.eyebrow { margin:0; color:var(--color-text-muted); text-transform:uppercase; font-size:.75rem; letter-spacing:.12em; }
h1,h2 { margin:.25rem 0 1rem; }
.filters { display:grid; grid-template-columns:minmax(240px,1fr) 200px; gap:.75rem; margin-bottom:1rem; }
.filters input,.filters select { width:100%; box-sizing:border-box; }
.resource-list { display:grid; gap:0; border-top:1px solid var(--color-border); }
.resource-card { display:grid; grid-template-columns:minmax(0,1fr) auto; justify-content:space-between; align-items:center; gap:1rem; padding:.9rem .35rem; background:transparent; border:0; border-bottom:1px solid var(--color-border); border-radius:0; }
.resource-main p { margin:.3rem 0; }
.resource-title { padding:.2rem 0; color:var(--color-ink); background:transparent; font-size:1rem; font-weight:700; text-align:left; }
.actions,.confirm-actions { display:flex; gap:.5rem; flex-wrap:wrap; }
.form-actions { display:flex; justify-content:flex-end; gap:.75rem; }
.actions button,.confirm-actions button,.availability button,.form-actions button { padding:.55rem .7rem; }
.status { font-weight:700; }.active { color:var(--color-success); }.inactive { color:var(--color-danger-soft); }
.danger { background:var(--color-danger-soft) !important; color:var(--color-text-primary) !important; }
.primary { background:var(--color-primary); color:white; }
.state,.feedback { padding:1rem; text-align:center; background:var(--color-surface); border-radius:10px; }
.feedback { text-align:left; background:var(--color-success-soft); color:var(--color-success); }
.error { color:var(--color-danger-soft); }
.muted { color:var(--color-text-muted); }
.resource-form { display:grid; gap:1rem; min-width:min(760px,82vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.resource-form label { display:grid; gap:.35rem; }
.resource-form textarea { min-height:90px; resize:vertical; }
.resource-form select[multiple] { min-height:7rem; }
.availability { display:grid; gap:.75rem; border:1px solid var(--color-border); border-radius:10px; padding:1rem; }
.availability-row { display:grid; grid-template-columns:1.2fr 1fr 1fr auto; gap:.6rem; align-items:end; }
.availability-row label { display:grid; gap:.35rem; }
@media (max-width:760px) {
  .resource-page { padding:1rem; }
  .page-heading { align-items:flex-end; }
  .filters,.form-grid { grid-template-columns:1fr; }
  .resource-card { grid-template-columns:1fr; align-items:flex-start; }
  .resource-form { min-width:0; }
  .availability-row { grid-template-columns:1fr 1fr; }
}
</style>
