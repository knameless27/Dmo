<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · INVITACIONES</p>
        <h1>Invitaciones globales</h1>
        <p class="muted">Consulta estados de invitaciones y emite invitaciones seguras (incluyendo business_owner).</p>
      </div>
      <button type="button" class="btn-primary" @click="showForm = !showForm"><LumiiIcon :name="showForm ? 'close' : 'plus'" :label="showForm ? 'Cerrar formulario' : 'Nueva invitación'" /> {{ showForm ? 'Cerrar' : 'Nueva invitación' }}</button>
    </header>

    <StateMessage v-if="error" kind="error" :message="error" />
    <StateMessage v-if="success" kind="success" :message="success" />

    <form v-if="showForm" class="panel form-grid" @submit.prevent="sendInvite">
      <div class="fields">
        <label>Clínica *
          <MainDropdown v-model="form.business_id" placeholder="Selecciona una clínica" :options="businessOptions" required />
        </label>
        <label>Correo invitado *<input v-model.trim="form.email" type="email" required /></label>
        <label>Rol *
          <MainDropdown v-model="form.role" :options="roleOptions" />
        </label>
      </div>
      <div class="actions"><button type="submit" class="btn-primary"><LumiiIcon name="email" /> Enviar invitación</button></div>
    </form>

    <div class="filters">
      <MainDropdown v-model="statusFilter" placeholder="Todos los estados" :options="statusFilterOptions" @change="load" />
    </div>

    <StateMessage v-if="loading" kind="loading" message="Cargando invitaciones…" />
    <div v-else-if="!items.length" class="panel empty">No hay invitaciones registradas.</div>
    <div v-else class="panel table-wrap">
      <table>
        <thead><tr><th>Correo</th><th>Clínica</th><th>Rol</th><th>Estado</th><th>Expira</th><th>Invitada por</th><th></th></tr></thead>
        <tbody>
          <tr v-for="inv in items" :key="inv.id">
            <td><strong>{{ inv.email }}</strong></td>
            <td>{{ inv.business_name || inv.business_id }}</td>
            <td><code>{{ inv.role }}</code></td>
            <td><span class="status-pill" :class="inv.status === 'accepted' ? 'ok' : inv.status === 'pending' ? 'warn' : 'fail'">{{ inv.status }}</span></td>
            <td>{{ formatDate(inv.expires_at) }}</td>
            <td>{{ inv.invited_by || inv.invited_by_email || '—' }}</td>
            <td><button v-if="inv.status === 'pending'" type="button" class="btn-danger" @click="revoke(inv)"><LumiiIcon name="close" /> Revocar</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script>
import masterApi from "api/master/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import MainDropdown from "@/components/MainDropdown.vue";

const ROLE_OPTIONS = [
  { label: "business_owner", value: "business_owner" },
  { label: "business_admin", value: "business_admin" },
  { label: "professional", value: "professional" },
  { label: "receptionist", value: "receptionist" },
];

const STATUS_FILTER_OPTIONS = [
  { label: "Todos los estados", value: "" },
  { label: "Pendientes", value: "pending" },
  { label: "Aceptadas", value: "accepted" },
  { label: "Expiradas", value: "expired" },
  { label: "Revocadas", value: "revoked" },
];

export default {
  name: "MasterInvitationsView",
  components: { StateMessage, MainDropdown },
  data() {
    return {
      loading: true,
      error: "",
      success: "",
      showForm: false,
      statusFilter: "",
      items: [],
      businesses: [],
      form: { business_id: "", email: "", role: "business_owner" },
      roleOptions: ROLE_OPTIONS,
      statusFilterOptions: STATUS_FILTER_OPTIONS,
    };
  },
  async created() {
    await Promise.all([this.load(), this.loadBusinesses()]);
  },
  methods: {
    async loadBusinesses() {
      try {
        const res = await masterApi.listBusinesses({ per_page: 100 });
        this.businesses = res.data?.data || [];
      } catch (err) {
        showErrorToast(err);
        this.businesses = [];
      }
    },
    async load() {
      this.loading = true; this.error = "";
      try {
        const res = await masterApi.listInvitations({ status: this.statusFilter || undefined });
        this.items = res.data?.data || [];
      } catch (err) {
        this.error = showErrorToast(err, "No fue posible cargar las invitaciones.");
      } finally {
        this.loading = false;
      }
    },
    async sendInvite() {
      this.error = ""; this.success = "";
      try {
        await masterApi.createInvitation({ ...this.form, business_id: Number(this.form.business_id) });
        this.form = { business_id: "", email: "", role: "business_owner" };
        this.showForm = false;
        this.success = "Invitación creada y enviada por correo.";
        await this.load();
      } catch (err) {
        this.error = showErrorToast(err, "No se pudo emitir la invitación.");
      }
    },
    async revoke(inv) {
      try {
        await masterApi.revokeInvitation(inv.id);
        inv.status = "revoked";
        this.success = "Invitación revocada.";
      } catch (err) {
        this.error = showErrorToast(err, "Error revocando la invitación.");
      }
    },
    formatDate(v) { return v ? new Date(v).toLocaleDateString() : "—"; },
  },
  computed: {
    businessOptions() {
      return this.businesses.map((b) => ({ label: `${b.commercial_name || b.name} (${b.slug})`, value: b.id }));
    },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.15rem; }
.page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.65rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.15rem; }
.form-grid { display: grid; gap: 0.9rem; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.85rem; }
label { display: grid; gap: 0.3rem; font-size: 0.8rem; font-weight: 600; }
input { min-height: 38px; padding: 0.4rem 0.65rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.actions { display: flex; justify-content: flex-end; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
th, td { text-align: left; padding: 0.65rem 0.5rem; border-bottom: 1px solid var(--color-border); }
.btn-primary, .btn-danger { min-height: 36px; padding: 0 0.85rem; border-radius: var(--radius-sm); font-weight: 650; font-size: 0.82rem; cursor: pointer; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-danger { background: #fbe5e3; color: #9c2b23; border: 1px solid #f0b8b3; }
.status-pill { display: inline-block; padding: 0.12rem 0.5rem; border-radius: 999px; font-size: 0.72rem; font-weight: 650; }
.status-pill.ok { background: #dff5f1; color: #0f5f57; }
.status-pill.warn { background: #fdf3dc; color: #8a5a00; }
.status-pill.fail { background: #fbe5e3; color: #9c2b23; }
.empty { color: var(--color-text-muted); }
</style>
