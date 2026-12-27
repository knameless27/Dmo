<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · CLÍNICAS</p>
        <h1>Gestión de clínicas</h1>
        <p class="muted">Crea, consulta, configura y supervisa el ciclo de vida e infraestructura de cada clínica.</p>
      </div>
      <RouterLink class="btn-primary" to="/master/businesses/new"><LumiiIcon name="plus" label="Crear clínica" /> Crear clínica</RouterLink>
    </header>

    <div class="filters">
      <input v-model.trim="search" type="search" placeholder="Buscar por nombre, razón social, slug o correo…" @keyup.enter="load(1)" />
      <MainDropdown v-model="lifecycleStatus" placeholder="Todos los estados" :options="lifecycleStatusOptions" @change="load(1)" />
      <button type="button" class="btn-secondary" @click="load(1)"><LumiiIcon name="filter" /> Filtrar</button>
    </div>

    <StateMessage v-if="loading" kind="loading" message="Cargando clínicas…" />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <div v-else-if="!items.length" class="panel empty">No se encontraron clínicas con los filtros seleccionados.</div>

    <div v-else class="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Clínica</th>
            <th>Slug / DB</th>
            <th>Plan</th>
            <th>Estado</th>
            <th>Usuarios</th>
            <th>Dominios</th>
            <th>Creada</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="biz in items" :key="biz.id">
            <td>
              <strong>{{ biz.commercial_name || biz.name }}</strong>
              <small class="cell-sub">{{ biz.legal_name || biz.email }}</small>
            </td>
            <td>
              <code>{{ biz.slug }}</code>
              <small class="cell-sub">{{ biz.infrastructure?.database_name || 'Sin DB registrada' }}</small>
            </td>
            <td>{{ biz.plan || 'standard' }}</td>
            <td><span class="status-pill" :class="statusClass(biz.lifecycle_status)">{{ statusLabel(biz.lifecycle_status) }}</span></td>
            <td>{{ biz.users_count ?? 0 }}</td>
            <td>{{ biz.verified_domains_count ?? 0 }}</td>
            <td>{{ formatDate(biz.created_at) }}</td>
            <td><RouterLink :to="`/master/businesses/${biz.id}`" class="link-btn">Administrar →</RouterLink></td>
          </tr>
        </tbody>
      </table>
      <div v-if="pagination.last_page > 1" class="pager">
        <button type="button" :disabled="pagination.current_page <= 1" @click="load(pagination.current_page - 1)"><LumiiIcon name="back" /> Anterior</button>
        <span>Página {{ pagination.current_page }} de {{ pagination.last_page }}</span>
        <button type="button" :disabled="pagination.current_page >= pagination.last_page" @click="load(pagination.current_page + 1)">Siguiente <LumiiIcon name="next" /></button>
      </div>
    </div>
  </section>
</template>

<script>
import masterApi from "api/master/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import MainDropdown from "@/components/MainDropdown.vue";

const LIFECYCLE_OPTIONS = [
  { label: "Todos los estados", value: "" },
  { label: "Activa", value: "active" },
  { label: "Provisionando", value: "provisioning" },
  { label: "Suspendida", value: "suspended" },
  { label: "Fallo de provisionamiento", value: "provision_failed" },
  { label: "Dada de baja", value: "decommissioned" },
];

export default {
  name: "MasterBusinessesView",
  components: { StateMessage, MainDropdown },
  data() {
    return {
      loading: true,
      error: "",
      search: "",
      lifecycleStatus: "",
      items: [],
      pagination: { current_page: 1, last_page: 1 },
      lifecycleStatusOptions: LIFECYCLE_OPTIONS,
    };
  },
  async created() {
    await this.load(1);
  },
  methods: {
    async load(page = 1) {
      this.loading = true;
      this.error = "";
      try {
        const res = await masterApi.listBusinesses({
          page,
          search: this.search || undefined,
          lifecycle_status: this.lifecycleStatus || undefined,
        });
        const paginated = res.data || {};
        this.items = paginated.data || [];
        this.pagination = {
          current_page: paginated.current_page || 1,
          last_page: paginated.last_page || 1,
        };
      } catch (err) {
        this.error = showErrorToast(err, "No fue posible cargar las clínicas.");
      } finally {
        this.loading = false;
      }
    },
    statusLabel(status) {
      return ({ active: "Activa", suspended: "Suspendida", provisioning: "Provisionando", provision_failed: "Error provisionamiento", decommissioned: "Decommissioned" })[status] || status;
    },
    statusClass(status) {
      if (status === "active") return "ok";
      if (status === "provision_failed") return "fail";
      return "warn";
    },
    formatDate(value) {
      return value ? new Date(value).toLocaleDateString() : "—";
    },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.25rem; }
.page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.7rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.9rem; }
.filters { display: flex; flex-wrap: wrap; gap: 0.65rem; }
.filters input { flex: 1 1 260px; min-height: 40px; padding: 0 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.btn-primary, .btn-secondary { display: inline-flex; align-items: center; min-height: 40px; padding: 0 1rem; border-radius: var(--radius-sm); font-weight: 650; font-size: 0.86rem; text-decoration: none; cursor: pointer; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-secondary { background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.1rem; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
th, td { text-align: left; padding: 0.7rem 0.55rem; border-bottom: 1px solid var(--color-border); vertical-align: top; }
.cell-sub { display: block; color: var(--color-text-muted); font-size: 0.75rem; margin-top: 0.15rem; }
.link-btn { color: var(--color-primary); font-weight: 650; text-decoration: none; white-space: nowrap; }
.status-pill { display: inline-block; padding: 0.15rem 0.55rem; border-radius: 999px; font-size: 0.72rem; font-weight: 650; }
.status-pill.ok { background: #dff5f1; color: #0f5f57; }
.status-pill.warn { background: #fdf3dc; color: #8a5a00; }
.status-pill.fail { background: #fbe5e3; color: #9c2b23; }
.pager { display: flex; justify-content: space-between; align-items: center; padding-top: 0.9rem; font-size: 0.84rem; }
.pager button { min-height: 36px; padding: 0 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.empty { color: var(--color-text-muted); }
</style>
