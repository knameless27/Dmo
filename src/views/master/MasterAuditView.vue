<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · AUDITORÍA</p>
        <h1>Registro de auditoría administrativa</h1>
        <p class="muted">Eventos firmados (HMAC-SHA256) almacenados en lumii_master sin contraseñas ni secretos.</p>
      </div>
    </header>

    <div class="filters">
      <input v-model.trim="filters.action" placeholder="Filtrar por acción (ej. business.status_changed)" @keyup.enter="load(1)" />
      <input v-model.trim="filters.actor_email" placeholder="Correo del actor…" @keyup.enter="load(1)" />
      <MainDropdown v-model="filters.scope" placeholder="Todos los ámbitos" :options="scopeOptions" @change="load(1)" />
      <MainDropdown v-model="filters.result" placeholder="Todos los resultados" :options="resultOptions" @change="load(1)" />
      <button type="button" class="btn-secondary" @click="load(1)"><LumiiIcon name="filter" /> Filtrar</button>
    </div>

    <StateMessage v-if="loading" kind="loading" message="Cargando eventos de auditoría…" />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <div v-else-if="!events.length" class="panel empty">No se encontraron eventos de auditoría.</div>

    <div v-else class="panel table-wrap">
      <table>
        <thead><tr><th>Fecha</th><th>Ámbito</th><th>Acción</th><th>Actor</th><th>Clínica</th><th>Resultado</th><th>IP</th></tr></thead>
        <tbody>
          <tr v-for="ev in events" :key="ev.id">
            <td>{{ formatDate(ev.created_at) }}</td>
            <td><code>{{ ev.scope }}</code></td>
            <td><code>{{ ev.action }}</code></td>
            <td>{{ ev.actor_email || 'Sistema' }}</td>
            <td>{{ ev.business?.name || (ev.tenant_id ? `#${ev.tenant_id}` : '—') }}</td>
            <td><span class="status-pill" :class="ev.result === 'granted' ? 'ok' : 'fail'">{{ ev.result }}</span></td>
            <td><code>{{ ev.ip || '—' }}</code></td>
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

export default {
  name: "MasterAuditView",
  components: { StateMessage, MainDropdown },
  data() {
    return {
      loading: true,
      error: "",
      events: [],
      filters: { action: "", actor_email: "", scope: "", result: "" },
      pagination: { current_page: 1, last_page: 1 },
      scopeOptions: [
        { label: "Todos los ámbitos", value: "" },
        { label: "platform", value: "platform" },
        { label: "auth", value: "auth" },
        { label: "tenant", value: "tenant" },
      ],
      resultOptions: [
        { label: "Todos los resultados", value: "" },
        { label: "granted", value: "granted" },
        { label: "denied", value: "denied" },
        { label: "error", value: "error" },
      ],
    };
  },
  async created() {
    await this.load(1);
  },
  methods: {
    async load(page = 1) {
      this.loading = true; this.error = "";
      try {
        const res = await masterApi.listAudit({
          page,
          action: this.filters.action || undefined,
          actor_email: this.filters.actor_email || undefined,
          scope: this.filters.scope || undefined,
          result: this.filters.result || undefined,
        });
        const paginated = res.data || {};
        this.events = paginated.data || [];
        this.pagination = { current_page: paginated.current_page || 1, last_page: paginated.last_page || 1 };
      } catch (err) {
        this.error = showErrorToast(err, "No fue posible cargar la auditoría.");
      } finally {
        this.loading = false;
      }
    },
    formatDate(v) { return v ? new Date(v).toLocaleString() : "—"; },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.15rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.65rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
.filters { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.filters input { flex: 1 1 200px; min-height: 40px; padding: 0 0.7rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.btn-secondary { min-height: 40px; padding: 0 0.9rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); font-weight: 600; cursor: pointer; }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.1rem; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
th, td { text-align: left; padding: 0.65rem 0.5rem; border-bottom: 1px solid var(--color-border); }
.status-pill { display: inline-block; padding: 0.12rem 0.5rem; border-radius: 999px; font-size: 0.72rem; font-weight: 650; }
.status-pill.ok { background: #dff5f1; color: #0f5f57; }
.status-pill.fail { background: #fbe5e3; color: #9c2b23; }
.pager { display: flex; justify-content: space-between; align-items: center; padding-top: 0.85rem; font-size: 0.84rem; }
.pager button { min-height: 36px; padding: 0 0.8rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.empty { color: var(--color-text-muted); }
</style>
