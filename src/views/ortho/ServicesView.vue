<template>
  <main class="resource-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">LUMII Ortho</p>
        <h1>Servicios</h1>
      </div>
      <button class="primary" type="button" @click="openCreate"><LumiiIcon name="plus" label="Nuevo servicio" /> Nuevo servicio</button>
    </header>

    <section class="filters" aria-label="Filtros de servicios">
      <input v-model="search" type="search" placeholder="Buscar servicio o descripción" @input="scheduleLoad" />
      <MainDropdown v-model="status" :options="statusOptions" placeholder="Todos los estados" @change="loadServices" />
    </section>

    <p v-if="feedback" class="feedback" role="status">{{ feedback }}</p>
    <p v-if="optionsError" class="state error" role="alert">{{ optionsError }}</p>
    <StateMessage v-if="loading" kind="loading" message="Cargando servicios..." />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <StateMessage v-else-if="services.length === 0" kind="empty" message="No hay servicios para los filtros seleccionados." />

    <section v-else class="resource-list" aria-label="Listado de servicios">
      <article v-for="service in services" :key="service.id" class="resource-card">
        <div class="resource-main">
          <button class="resource-title" type="button" @click="openDetail(service)">{{ service.name }}</button>
          <p>{{ service.duration_minutes }} minutos · {{ formatPrice(service.price) }}</p>
          <p>Profesionales: {{ professionalNames(service.professionals) }}</p>
          <p :class="service.status ? 'status active' : 'status inactive'">
            {{ service.status ? "Activo" : "Inactivo" }}
          </p>
        </div>
        <div class="actions">
          <button type="button" @click="openEdit(service)"><LumiiIcon name="edit" /> Editar</button>
          <button type="button" class="danger" @click="confirmStatus(service)">
            <LumiiIcon :name="service.status ? 'close' : 'success'" :label="service.status ? 'Desactivar' : 'Activar'" />
            {{ service.status ? "Desactivar" : "Activar" }}
          </button>
        </div>
      </article>
    </section>

    <MainModal :showModal="formOpen" :defaultButton="false" @close-modal="closeForm">
      <h2>{{ editing ? "Editar servicio" : "Nuevo servicio" }}</h2>
      <form class="resource-form" @submit.prevent="saveService">
        <div class="form-grid">
          <label>Nombre<input v-model.trim="form.name" name="name" required maxlength="150" /></label>
          <label>Duración en minutos<input v-model.number="form.duration_minutes" name="duration_minutes" type="number" min="5" max="1440" step="1" required /></label>
          <label>Precio administrativo<input v-model="form.price" name="price" type="number" min="0" max="9999999999.99" step="0.01" required /></label>
        </div>
        <label>Descripción<textarea v-model.trim="form.description" name="description" maxlength="5000"></textarea></label>
        <label>Profesionales que prestan el servicio
          <MainDropdown v-model="form.professional_ids" :options="professionalOptions" multiple show-clear placeholder="Selecciona profesionales" />
        </label>
        <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
        <div class="form-actions">
          <button type="button" @click="closeForm"><LumiiIcon name="close" /> Cancelar</button>
          <button class="primary" type="submit" :disabled="saving"><LumiiIcon name="success" /> {{ saving ? "Guardando..." : "Guardar servicio" }}</button>
        </div>
      </form>
    </MainModal>

    <MainModal :showModal="detailOpen" :defaultButton="false" @close-modal="detailOpen = false">
      <h2>{{ detail.name || "Servicio" }}</h2>
      <p v-if="detailLoading" class="state">Cargando detalle...</p>
      <p v-else-if="detailError" class="state error" role="alert">{{ detailError }}</p>
      <template v-else-if="detail.id">
        <p><strong>Descripción:</strong> {{ detail.description || "Sin descripción" }}</p>
        <p><strong>Duración:</strong> {{ detail.duration_minutes }} minutos</p>
        <p><strong>Precio administrativo:</strong> {{ formatPrice(detail.price) }}</p>
        <p><strong>Profesionales:</strong> {{ professionalNames(detail.professionals) }}</p>
        <button type="button" @click="detailOpen = false">Cerrar</button>
      </template>
    </MainModal>

    <MainModal :showModal="statusOpen" :defaultButton="false" @close-modal="statusOpen = false">
      <h2>{{ statusTarget?.status ? "Desactivar servicio" : "Activar servicio" }}</h2>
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
  description: "",
  duration_minutes: 30,
  price: "0.00",
  professional_ids: [],
});

const STATUS_OPTIONS = [
  { label: "Todos los estados", value: "" },
  { label: "Activos", value: "true" },
  { label: "Inactivos", value: "false" },
];

export default {
  components: { MainModal, StateMessage, MainDropdown },
  data() {
    return {
      services: [],
      professionals: [],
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
      statusOptions: STATUS_OPTIONS,
    };
  },
  computed: {
    professionalOptions() {
      return this.professionals.map((p) => ({ label: p.name, value: Number(p.id) }));
    },
  },
  created() {
    this.loadServices();
    this.loadProfessionals();
  },
  beforeUnmount() {
    clearTimeout(this.searchTimer);
  },
  methods: {
    async loadProfessionals() {
      try {
        const response = await professionalApi.getProfessionals({ per_page: 100 });
        this.professionals = response.data?.data || [];
        this.optionsError = "";
      } catch (error) {
        this.professionals = [];
        this.optionsError = error.userMessage || error.response?.data?.message || "No fue posible cargar el catálogo de profesionales.";
        showErrorToast(error, "No fue posible cargar el catálogo de profesionales.");
      }
    },
    scheduleLoad() {
      clearTimeout(this.searchTimer);
      this.searchTimer = setTimeout(() => this.loadServices(), 250);
    },
    async loadServices() {
      this.loading = true;
      this.error = "";
      try {
        const response = await serviceApi.getServices({
          search: this.search,
          status: this.status,
          per_page: 100,
        });
        this.services = response.data?.data || [];
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cargar los servicios.");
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
    openEdit(service) {
      this.editing = service.id;
      this.form = {
        name: service.name || "",
        description: service.description || "",
        duration_minutes: Number(service.duration_minutes),
        price: String(service.price),
        professional_ids: (service.professionals || []).map((professional) => Number(professional.id)),
      };
      this.formError = "";
      this.formOpen = true;
    },
    closeForm() {
      this.formOpen = false;
    },
    professionalNames(items) {
      return items?.length ? items.map((item) => item.name).join(", ") : "Sin profesionales asociados";
    },
    formatPrice(value) {
      return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        minimumFractionDigits: 2,
      }).format(Number(value || 0));
    },
    async saveService() {
      this.saving = true;
      this.formError = "";
      this.feedback = "";
      const payload = {
        ...this.form,
        duration_minutes: Number(this.form.duration_minutes),
        professional_ids: this.form.professional_ids.map(Number),
      };
      try {
        if (this.editing) {
          await serviceApi.updateService(this.editing, payload);
          this.feedback = "Servicio actualizado.";
        } else {
          await serviceApi.createService(payload);
          this.feedback = "Servicio creado.";
        }
        this.formOpen = false;
        await this.loadServices();
      } catch (error) {
        const errors = error.response?.data?.errors;
        this.formError = errors
          ? Object.values(errors).flat().join(" ")
          : error.userMessage || error.response?.data?.message || "No fue posible guardar el servicio.";
        showErrorToast(error, "No fue posible guardar el servicio.");
      } finally {
        this.saving = false;
      }
    },
    async openDetail(service) {
      this.detailOpen = true;
      this.detailLoading = true;
      this.detailError = "";
      this.detail = {};
      try {
        const response = await serviceApi.getService(service.id);
        this.detail = response.data;
      } catch (error) {
        this.detailError = showErrorToast(error, "No fue posible cargar el detalle.");
      } finally {
        this.detailLoading = false;
      }
    },
    confirmStatus(service) {
      this.statusTarget = service;
      this.statusOpen = true;
    },
    async changeStatus() {
      this.saving = true;
      this.error = "";
      try {
        await serviceApi.changeServiceStatus(this.statusTarget.id, !this.statusTarget.status);
        this.statusOpen = false;
        this.feedback = "Estado del servicio actualizado.";
        await this.loadServices();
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
.filters input { width:100%; box-sizing:border-box; }
.resource-list { display:grid; gap:0; border-top:1px solid var(--color-border); }
.resource-card { display:grid; grid-template-columns:minmax(0,1fr) auto; justify-content:space-between; align-items:center; gap:1rem; padding:.9rem .35rem; background:transparent; border:0; border-bottom:1px solid var(--color-border); border-radius:0; }
.resource-main p { margin:.3rem 0; }
.resource-title { padding:.2rem 0; color:var(--color-ink); background:transparent; font-size:1rem; font-weight:700; text-align:left; }
.actions,.confirm-actions { display:flex; gap:.5rem; flex-wrap:wrap; }
.form-actions { display:flex; justify-content:flex-end; gap:.75rem; }
.actions button,.confirm-actions button,.form-actions button { padding:.55rem .7rem; }
.status { font-weight:700; }.active { color:var(--color-success); }.inactive { color:var(--color-danger-soft); }
.danger { background:var(--color-danger-soft) !important; color:var(--color-text-primary) !important; }
.primary { background:var(--color-primary); color:white; }
.state,.feedback { padding:1rem; text-align:center; background:var(--color-surface); border-radius:10px; }
.feedback { text-align:left; background:var(--color-success-soft); color:var(--color-success); }
.error { color:var(--color-danger-soft); }
.resource-form { display:grid; gap:1rem; min-width:min(720px,82vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.resource-form label { display:grid; gap:.35rem; }
.resource-form textarea { min-height:90px; resize:vertical; }
@media (max-width:760px) {
  .resource-page { padding:1rem; }
  .page-heading { align-items:flex-end; }
  .filters,.form-grid { grid-template-columns:1fr; }
  .resource-card { grid-template-columns:1fr; align-items:flex-start; }
  .resource-form { min-width:0; }
}
</style>
