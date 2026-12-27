<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · RESUMEN</p>
        <h1>Dashboard maestro</h1>
        <p class="muted">Métricas reales de infraestructura, clínicas e identidades globales en lumii_master.</p>
      </div>
      <div class="head-actions">
        <RouterLink class="btn-primary" to="/master/businesses/new">+ Nueva clínica</RouterLink>
      </div>
    </header>

    <StateMessage v-if="loading" kind="loading" message="Cargando estado global de la plataforma…" />
    <StateMessage v-else-if="error" kind="error" :message="error" />

    <template v-else>
      <div class="kpi-grid">
        <article class="kpi-card"><span>Clínicas totales</span><strong>{{ metrics.businesses_total }}</strong><small>{{ metrics.businesses_provisioning }} en provisionamiento</small></article>
        <article class="kpi-card"><span>Clínicas activas</span><strong>{{ metrics.businesses_active }}</strong><small>{{ metrics.businesses_suspended }} suspendidas</small></article>
        <article class="kpi-card"><span>Usuarios globales</span><strong>{{ metrics.users_total }}</strong><small>{{ metrics.users_active }} activos</small></article>
        <article class="kpi-card"><span>Membresías</span><strong>{{ metrics.memberships_total }}</strong><small>{{ metrics.memberships_active }} activas vigentes</small></article>
        <article class="kpi-card"><span>Bases provisionadas</span><strong>{{ metrics.databases_provisioned }}</strong><small>{{ metrics.invitations_pending }} invitaciones pendientes</small></article>
        <article class="kpi-card" :class="{ 'is-alert': metrics.provisioning_errors > 0 }"><span>Errores de provisionamiento</span><strong>{{ metrics.provisioning_errors }}</strong><small>Estado provision_failed</small></article>
      </div>

      <div class="panels-grid">
        <section class="panel">
          <h2>Estado de infraestructura</h2>
          <dl class="kv-list">
            <div><dt>Conexión central</dt><dd>{{ infrastructure.master_connection }} ({{ infrastructure.master_driver }})</dd></div>
            <div><dt>Estado</dt><dd><span class="status-pill" :class="infrastructure.master_status === 'ok' ? 'ok' : 'fail'">{{ infrastructure.master_status }}</span></dd></div>
            <div><dt>Latencia</dt><dd>{{ infrastructure.master_latency_ms !== null ? `${infrastructure.master_latency_ms} ms` : 'N/D' }}</dd></div>
            <div><dt>Verificado</dt><dd>{{ formatDate(infrastructure.checked_at) }}</dd></div>
          </dl>
        </section>

        <section class="panel">
          <h2>Fallos de provisionamiento</h2>
          <p v-if="!recentFailures.length" class="empty">Sin errores de provisionamiento registrados.</p>
          <ul v-else class="simple-list">
            <li v-for="item in recentFailures" :key="item.id">
              <RouterLink :to="`/master/businesses/${item.id}`"><strong>{{ item.name }}</strong> ({{ item.slug }})</RouterLink>
              <small>{{ item.provision_error || 'Error sin detalle' }}</small>
            </li>
          </ul>
        </section>
      </div>

      <section class="panel">
        <div class="panel-head">
          <h2>Actividad administrativa reciente</h2>
          <RouterLink to="/master/audit">Ver auditoría completa <LumiiIcon name="next" /></RouterLink>
        </div>
        <p v-if="!recentActivity.length" class="empty">No hay eventos de auditoría registrados todavía.</p>
        <div v-else class="table-wrap">
          <table>
            <thead><tr><th>Fecha</th><th>Acción</th><th>Actor</th><th>Ámbito</th><th>Resultado</th></tr></thead>
            <tbody>
              <tr v-for="ev in recentActivity" :key="ev.id">
                <td>{{ formatDate(ev.created_at) }}</td>
                <td><code>{{ ev.action }}</code></td>
                <td>{{ ev.actor_email || 'Sistema' }}</td>
                <td>{{ ev.scope }}</td>
                <td><span class="status-pill" :class="ev.result === 'granted' ? 'ok' : 'fail'">{{ ev.result }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </section>
</template>

<script>
import masterApi from "api/master/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";

export default {
  name: "MasterDashboardView",
  components: { StateMessage },
  data() {
    return { loading: true, error: "", metrics: {}, infrastructure: {}, recentFailures: [], recentActivity: [] };
  },
  async created() {
    await this.load();
  },
  methods: {
    async load() {
      this.loading = true;
      this.error = "";
      try {
        const res = await masterApi.getDashboard();
        const data = res.data || {};
        this.metrics = data.metrics || {};
        this.infrastructure = data.infrastructure || {};
        this.recentFailures = data.recent_failures || [];
        this.recentActivity = data.recent_activity || [];
      } catch (err) {
        if (!["mfa_enrollment_required", "mfa_verification_required"].includes(err.errorCode)) {
          this.error = showErrorToast(err, "No fue posible cargar el dashboard maestro.");
        }
      } finally {
        this.loading = false;
      }
    },
    formatDate(value) {
      if (!value) return "—";
      try {
        return new Date(value).toLocaleString();
      } catch {
        return value;
      }
    },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.25rem; }
.page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.7rem; }
h2 { margin: 0 0 0.85rem; font-size: 1.05rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.9rem; }
.btn-primary { display: inline-flex; align-items: center; min-height: 40px; padding: 0 1rem; border-radius: var(--radius-sm); background: var(--color-primary); color: #fff; text-decoration: none; font-weight: 650; font-size: 0.88rem; }
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 0.9rem; }
.kpi-card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.1rem; display: grid; gap: 0.3rem; }
.kpi-card.is-alert { border-color: var(--color-error, #c0392b); }
.kpi-card span { font-size: 0.78rem; color: var(--color-text-muted); }
.kpi-card strong { font-size: 1.9rem; line-height: 1.1; }
.kpi-card small { font-size: 0.75rem; color: var(--color-text-muted); }
.panels-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.25rem; }
.panel-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.85rem; }
.panel-head h2 { margin: 0; }
.kv-list { display: grid; gap: 0.6rem; margin: 0; }
.kv-list div { display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-border); padding-bottom: 0.45rem; font-size: 0.88rem; }
.kv-list dt { color: var(--color-text-muted); }
.kv-list dd { margin: 0; font-weight: 600; }
.simple-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.6rem; }
.simple-list li { display: grid; gap: 0.15rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--color-border); font-size: 0.86rem; }
.simple-list small { color: var(--color-error, #c0392b); }
.empty { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
th, td { text-align: left; padding: 0.65rem 0.5rem; border-bottom: 1px solid var(--color-border); }
.status-pill { display: inline-block; padding: 0.15rem 0.55rem; border-radius: 999px; font-size: 0.72rem; font-weight: 650; }
.status-pill.ok { background: #dff5f1; color: #0f5f57; }
.status-pill.fail { background: #fbe5e3; color: #9c2b23; }
</style>
