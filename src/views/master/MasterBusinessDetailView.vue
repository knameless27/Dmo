<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · DETALLE DE CLÍNICA</p>
        <h1>{{ business?.commercial_name || business?.name || 'Clínica' }}</h1>
        <p v-if="business" class="muted">
          <code>{{ business.slug }}</code> · Plan {{ business.plan }} ·
          <span class="status-pill" :class="statusClass(business.lifecycle_status)">{{ business.lifecycle_status }}</span>
        </p>
      </div>
      <div class="head-actions" v-if="business">
        <button v-if="business.lifecycle_status === 'active'" type="button" class="btn-danger" @click="requestStatusChange('suspended')"><LumiiIcon name="close" /> Suspender clínica</button>
        <button v-else-if="business.lifecycle_status === 'suspended'" type="button" class="btn-primary" @click="requestStatusChange('active')"><LumiiIcon name="success" /> Reactivar clínica</button>
        <button v-else-if="business.lifecycle_status === 'provision_failed'" type="button" class="btn-primary" @click="requestRetryProvision"><LumiiIcon name="activity" /> Reintentar provisionamiento</button>
        <RouterLink class="btn-secondary" to="/master/businesses"><LumiiIcon name="back" /> Listado</RouterLink>
      </div>
    </header>

    <StateMessage v-if="loading" kind="loading" message="Cargando clínica…" />
    <StateMessage v-if="error" kind="error" :message="error" />
    <StateMessage v-if="success" kind="success" :message="success" />

    <template v-if="!loading && business">
      <nav class="tabs">
        <button v-for="t in tabs" :key="t.id" type="button" :class="{ active: tab === t.id }" @click="tab = t.id">{{ t.label }}</button>
      </nav>

      <!-- General / Configuración -->
      <form v-if="tab === 'general'" class="panel form-grid" @submit.prevent="saveGeneral">
        <div class="fields">
          <label>Nombre *<input v-model.trim="form.name" required /></label>
          <label>Nombre comercial<input v-model.trim="form.commercial_name" /></label>
          <label>Razón social<input v-model.trim="form.legal_name" /></label>
          <label>Slug *<input v-model.trim="form.slug" required pattern="[a-zA-Z0-9-]+" /></label>
          <label>NIT / ID legal<input v-model.trim="form.identification_number" /></label>
          <label>Plan<input v-model.trim="form.plan" /></label>
          <label>País (ISO-2) *<input v-model.trim="form.country" required maxlength="2" /></label>
          <label>Departamento<input v-model.trim="form.department" /></label>
          <label>Ciudad<input v-model.trim="form.city" /></label>
          <label>Dirección<input v-model.trim="form.address" /></label>
          <label>Teléfono<input v-model.trim="form.phone" /></label>
          <label>Correo administrativo *<input v-model.trim="form.email" type="email" required /></label>
          <label>Zona horaria *<input v-model.trim="form.timezone" required /></label>
          <label>Moneda *<select v-model="form.currency"><option v-for="c in ['COP','MXN','PEN','CLP','ARS','USD']" :key="c">{{ c }}</option></select></label>
        </div>
        <div class="actions"><button type="submit" class="btn-primary" :disabled="saving"><LumiiIcon name="success" /> {{ saving ? 'Guardando…' : 'Guardar cambios' }}</button></div>
      </form>

      <!-- Dominios -->
      <div v-if="tab === 'domains'" class="panel stack">
        <h2>Dominios verificados</h2>
        <form class="inline-form" @submit.prevent="addDomain">
          <input v-model.trim="newDomain.domain" placeholder="clinica.ejemplo.com" required />
          <input v-model.trim="newDomain.subdomain" placeholder="Subdominio (opcional)" />
          <label class="checkbox-row"><input v-model="newDomain.is_verified" type="checkbox" /> Verificado</label>
          <button type="submit" class="btn-primary">Agregar dominio</button>
        </form>
        <p v-if="!domains.length" class="empty">Sin dominios configurados para esta clínica.</p>
        <table v-else>
          <thead><tr><th>Dominio</th><th>Subdominio</th><th>Verificado</th><th>Estado</th><th></th></tr></thead>
          <tbody>
            <tr v-for="d in domains" :key="d.id">
              <td><code>{{ d.domain }}</code></td>
              <td>{{ d.subdomain || '—' }}</td>
              <td>{{ d.is_verified ? 'Sí' : 'Pendiente' }}</td>
              <td>{{ d.status }}</td>
              <td class="row-actions">
                <button type="button" class="btn-secondary" @click="toggleVerifyDomain(d)">{{ d.is_verified ? 'Desverificar' : 'Verificar' }}</button>
                <button type="button" class="btn-danger" @click="removeDomain(d)">Eliminar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Infraestructura -->
      <div v-if="tab === 'infra'" class="panel stack">
        <h2>Infraestructura y estado de provisionamiento</h2>
        <p class="muted">Por seguridad, las contraseñas runtime de PostgreSQL nunca se envían al frontend.</p>
        <dl class="kv-list">
          <div><dt>Estado del ciclo de vida</dt><dd>{{ business.lifecycle_status }}</dd></div>
          <div><dt>Fecha de provisionamiento</dt><dd>{{ formatDate(business.provisioned_at) }}</dd></div>
          <div><dt>Error de provisionamiento</dt><dd>{{ business.provision_error || 'Ninguno' }}</dd></div>
          <div><dt>Base de datos</dt><dd><code>{{ business.infrastructure?.database_name || 'No registrada' }}</code></dd></div>
          <div><dt>Host / Puerto</dt><dd>{{ business.infrastructure ? `${business.infrastructure.host}:${business.infrastructure.port}` : '—' }}</dd></div>
          <div><dt>Usuario runtime</dt><dd><code>{{ business.infrastructure?.username || '—' }}</code></dd></div>
          <div><dt>SSL mode</dt><dd>{{ business.infrastructure?.sslmode || '—' }}</dd></div>
          <div><dt>Última conexión</dt><dd>{{ formatDate(business.infrastructure?.last_connected_at) }}</dd></div>
        </dl>
      </div>

      <!-- Membresías -->
      <div v-if="tab === 'members'" class="panel stack">
        <div class="section-head">
          <h2>Usuarios y membresías de la clínica</h2>
          <div class="head-actions">
            <button type="button" :class="memberMode === 'create' ? 'btn-primary' : 'btn-secondary'" @click="memberMode = memberMode === 'create' ? '' : 'create'">+ Crear usuario para esta clínica</button>
            <button type="button" :class="memberMode === 'assign' ? 'btn-primary' : 'btn-secondary'" @click="memberMode = memberMode === 'assign' ? '' : 'assign'">Asignar existente</button>
          </div>
        </div>

        <form v-if="memberMode === 'create'" class="sub-panel form-grid" @submit.prevent="createMember">
          <h3>Nuevo usuario en {{ business.commercial_name || business.name }}</h3>
          <div class="fields">
            <label>Nombres *<input v-model.trim="newUserMember.name" required maxlength="150" /></label>
            <label>Apellidos *<input v-model.trim="newUserMember.lastname" required maxlength="150" /></label>
            <label>Correo electrónico *<input v-model.trim="newUserMember.email" type="email" required maxlength="255" /></label>
            <label>Contraseña inicial (mín. 8, opcional)<input v-model="newUserMember.password" type="password" minlength="8" autocomplete="new-password" placeholder="Vacío = aleatoria segura" /></label>
            <label>Teléfono<input v-model.trim="newUserMember.telephone" maxlength="30" /></label>
            <label>Identificación<input v-model.trim="newUserMember.identification" maxlength="50" /></label>
            <label>Dirección<input v-model.trim="newUserMember.address" maxlength="255" /></label>
            <label>Rol en clínica *
              <select v-model="newUserMember.role">
                <option value="business_owner">business_owner</option>
                <option value="business_admin">business_admin</option>
                <option value="professional">professional</option>
                <option value="receptionist">receptionist</option>
              </select>
            </label>
            <label>Estado membresía
              <select v-model="newUserMember.status">
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </label>
          </div>
          <div class="actions">
            <button type="button" class="btn-secondary" @click="memberMode = ''">Cancelar</button>
            <button type="submit" class="btn-primary" :disabled="savingMember">{{ savingMember ? 'Creando…' : 'Crear y asignar usuario' }}</button>
          </div>
        </form>

        <form v-if="memberMode === 'assign'" class="sub-panel inline-form" @submit.prevent="assignMember">
          <input v-model.trim="newMember.email" type="email" placeholder="Correo de usuario existente" required />
          <select v-model="newMember.role">
            <option value="business_owner">business_owner</option>
            <option value="business_admin">business_admin</option>
            <option value="professional">professional</option>
            <option value="receptionist">receptionist</option>
          </select>
          <select v-model="newMember.status">
            <option value="active">active</option>
            <option value="inactive">inactive</option>
          </select>
          <button type="submit" class="btn-primary" :disabled="savingMember">Asignar usuario</button>
        </form>

        <p v-if="!members.length" class="empty">Sin miembros asignados todavía.</p>
        <div v-else class="table-wrap">
          <table>
            <thead><tr><th>Usuario</th><th>Contacto</th><th>Rol en clínica</th><th>Estado</th><th>Acciones</th></tr></thead>
            <tbody>
              <tr v-for="m in members" :key="m.id">
                <td>
                  <strong>{{ m.name }}</strong>
                  <small class="cell-sub">{{ m.email }}</small>
                </td>
                <td>
                  <small class="cell-sub">{{ m.telephone || '—' }}</small>
                  <small class="cell-sub">{{ m.identification || '' }}</small>
                </td>
                <td>
                  <select :value="m.role" @change="updateMemberRole(m, $event.target.value)">
                    <option value="business_owner">business_owner</option>
                    <option value="business_admin">business_admin</option>
                    <option value="professional">professional</option>
                    <option value="receptionist">receptionist</option>
                  </select>
                </td>
                <td>
                  <span class="status-pill" :class="m.status === 'active' ? 'ok' : 'warn'">{{ m.status }}</span>
                  <small v-if="!m.user_status" class="cell-sub">cuenta global inactiva</small>
                </td>
                <td class="row-actions">
                  <button type="button" class="btn-secondary" @click="openEditMember(m)">Editar</button>
                  <button type="button" class="btn-secondary" @click="toggleMemberStatus(m)">{{ m.status === 'active' ? 'Desactivar' : 'Activar' }}</button>
                  <button type="button" class="btn-danger" @click="revokeMember(m)">Revocar</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <div v-if="editingMember" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-member-title">
      <div class="modal-card">
        <header class="section-head">
          <div>
            <p class="eyebrow">EDITAR USUARIO DE CLÍNICA</p>
            <h2 id="edit-member-title">{{ editingMember.name }}</h2>
          </div>
          <button type="button" class="btn-secondary" @click="editingMember = null">Cerrar</button>
        </header>
        <StateMessage v-if="modalError" kind="error" :message="modalError" />
        <form class="form-grid" @submit.prevent="saveEditMember">
          <div class="fields">
            <label>Nombres *<input v-model.trim="editMemberForm.name" required maxlength="150" /></label>
            <label>Apellidos *<input v-model.trim="editMemberForm.lastname" required maxlength="150" /></label>
            <label>Correo electrónico *<input v-model.trim="editMemberForm.email" type="email" required maxlength="255" /></label>
            <label>Teléfono<input v-model.trim="editMemberForm.telephone" maxlength="30" /></label>
            <label>Identificación<input v-model.trim="editMemberForm.identification" maxlength="50" /></label>
            <label>Dirección<input v-model.trim="editMemberForm.address" maxlength="255" /></label>
            <label>Nueva contraseña (opcional)<input v-model="editMemberForm.password" type="password" minlength="8" autocomplete="new-password" placeholder="Dejar vacío para conservar" /></label>
            <label>Rol en esta clínica *
              <select v-model="editMemberForm.role">
                <option value="business_owner">business_owner</option>
                <option value="business_admin">business_admin</option>
                <option value="professional">professional</option>
                <option value="receptionist">receptionist</option>
              </select>
            </label>
            <label>Estado en esta clínica *
              <select v-model="editMemberForm.status">
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </label>
            <label>Expiración de membresía (opcional)
              <MainDatePicker v-model="editMemberForm.expires_at" name="expires_at" show-time />
            </label>
          </div>
          <div class="actions">
            <button type="button" class="btn-secondary" @click="editingMember = null">Cancelar</button>
            <button type="submit" class="btn-primary" :disabled="savingMember">{{ savingMember ? 'Guardando…' : 'Guardar cambios' }}</button>
          </div>
        </form>
      </div>
    </div>

    <ReauthModal :open="reauthOpen" @confirmed="onReauthConfirmed" @cancel="reauthOpen = false; pendingAction = null" />
  </section>
</template>

<script>
import masterApi from "api/master/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import ReauthModal from "@/components/master/ReauthModal.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";

export default {
  name: "MasterBusinessDetailView",
  components: { StateMessage, ReauthModal, MainDatePicker },
  data() {
    return {
      loading: true,
      saving: false,
      error: "",
      success: "",
      tab: "general",
      tabs: [
        { id: "general", label: "General y configuración" },
        { id: "domains", label: "Dominios" },
        { id: "infra", label: "Infraestructura" },
        { id: "members", label: "Membresías" },
      ],
      business: null,
      form: {},
      domains: [],
      members: [],
      memberMode: "",
      savingMember: false,
      newDomain: { domain: "", subdomain: "", is_verified: false },
      newMember: { email: "", role: "professional", status: "active" },
      newUserMember: { name: "", lastname: "", email: "", password: "", telephone: "", identification: "", address: "", role: "professional", status: "active" },
      editingMember: null,
      editMemberForm: {},
      modalError: "",
      reauthOpen: false,
      pendingAction: null,
    };
  },
  async created() {
    await this.load();
  },
  methods: {
    id() { return this.$route.params.id; },
    async load() {
      this.loading = true;
      this.error = "";
      try {
        const [bizRes, domRes, memRes] = await Promise.all([
          masterApi.getBusiness(this.id()),
          masterApi.listDomains(this.id()),
          masterApi.listMemberships(this.id()),
        ]);
        this.business = bizRes.data;
        this.form = { ...this.business };
        this.domains = domRes.data || [];
        this.members = memRes.data || [];
      } catch (err) {
        this.error = showErrorToast(err, "No fue posible cargar la clínica.");
      } finally {
        this.loading = false;
      }
    },
    async saveGeneral() {
      this.saving = true; this.error = ""; this.success = "";
      try {
        const payload = { ...this.form };
        if (payload.expires_at instanceof Date) payload.expires_at = payload.expires_at.toISOString().slice(0, 16);
        const res = await masterApi.updateBusiness(this.id(), payload);
        this.business = res.data;
        this.form = { ...this.business };
        this.success = "Configuración guardada correctamente.";
      } catch (err) {
        this.error = showErrorToast(err, "Error guardando la configuración.");
      } finally {
        this.saving = false;
      }
    },
    async executeWithReauth(fn) {
      try {
        await fn();
      } catch (err) {
        if (err.response?.status === 423 || err.errorCode === "reauth_required") {
          this.pendingAction = fn;
          this.reauthOpen = true;
          return;
        }
        this.error = showErrorToast(err, "Operación fallida.");
      }
    },
    async onReauthConfirmed() {
      this.reauthOpen = false;
      const fn = this.pendingAction;
      this.pendingAction = null;
      if (fn) await this.executeWithReauth(fn);
    },
    requestStatusChange(status) {
      this.error = ""; this.success = "";
      this.executeWithReauth(async () => {
        const res = await masterApi.updateBusinessStatus(this.id(), { lifecycle_status: status });
        this.business = res.data;
        this.success = `Estado actualizado a ${status}.`;
      });
    },
    requestRetryProvision() {
      this.error = ""; this.success = "";
      this.executeWithReauth(async () => {
        const res = await masterApi.retryProvision(this.id());
        this.business = res.data;
        this.success = "Provisionamiento completado.";
      });
    },
    async addDomain() {
      this.error = ""; this.success = "";
      try {
        await masterApi.addDomain(this.id(), this.newDomain);
        this.newDomain = { domain: "", subdomain: "", is_verified: false };
        const res = await masterApi.listDomains(this.id());
        this.domains = res.data || [];
        this.success = "Dominio agregado.";
      } catch (err) { this.error = showErrorToast(err, "No se pudo agregar el dominio."); }
    },
    async toggleVerifyDomain(d) {
      try {
        await masterApi.updateDomain(this.id(), d.id, { is_verified: !d.is_verified });
        const res = await masterApi.listDomains(this.id());
        this.domains = res.data || [];
      } catch (err) { this.error = showErrorToast(err, "Error actualizando dominio."); }
    },
    async removeDomain(d) {
      try {
        await masterApi.deleteDomain(this.id(), d.id);
        this.domains = this.domains.filter((item) => item.id !== d.id);
      } catch (err) { this.error = showErrorToast(err, "Error eliminando dominio."); }
    },
    async createMember() {
      this.savingMember = true; this.error = ""; this.success = "";
      try {
        const payload = { ...this.newUserMember, create_user: true };
        if (!payload.password) delete payload.password;
        await masterApi.assignMembership(this.id(), payload);
        this.newUserMember = { name: "", lastname: "", email: "", password: "", telephone: "", identification: "", address: "", role: "professional", status: "active" };
        this.memberMode = "";
        const res = await masterApi.listMemberships(this.id());
        this.members = res.data || [];
        this.success = "Usuario creado y asignado a la clínica.";
      } catch (err) {
        this.error = showErrorToast(err, "No se pudo crear el usuario.");
      } finally {
        this.savingMember = false;
      }
    },
    async assignMember() {
      this.savingMember = true; this.error = ""; this.success = "";
      try {
        await masterApi.assignMembership(this.id(), this.newMember);
        this.newMember = { email: "", role: "professional", status: "active" };
        this.memberMode = "";
        const res = await masterApi.listMemberships(this.id());
        this.members = res.data || [];
        this.success = "Usuario asignado.";
      } catch (err) {
        this.error = showErrorToast(err, "No se pudo asignar el usuario.");
      } finally {
        this.savingMember = false;
      }
    },
    openEditMember(member) {
      this.modalError = "";
      this.editingMember = member;
      this.editMemberForm = {
        name: member.first_name || "",
        lastname: member.lastname || "",
        email: member.email || "",
        telephone: member.telephone || "",
        identification: member.identification || "",
        address: member.address || "",
        password: "",
        role: member.role,
        status: member.status,
        expires_at: member.expires_at ? String(member.expires_at).slice(0, 16) : null,
      };
    },
    async saveEditMember() {
      if (!this.editingMember) return;
      this.savingMember = true; this.modalError = ""; this.error = ""; this.success = "";
      try {
        const userPayload = {
          name: this.editMemberForm.name,
          lastname: this.editMemberForm.lastname,
          email: this.editMemberForm.email,
          telephone: this.editMemberForm.telephone || null,
          identification: this.editMemberForm.identification || null,
          address: this.editMemberForm.address || null,
        };
        if (this.editMemberForm.password) {
          userPayload.password = this.editMemberForm.password;
        }
        await masterApi.updateUser(this.editingMember.id, userPayload);
        await masterApi.updateMembership(this.id(), this.editingMember.id, {
          role: this.editMemberForm.role,
          status: this.editMemberForm.status,
          expires_at: this.editMemberForm.expires_at instanceof Date ? this.editMemberForm.expires_at.toISOString().slice(0, 16) : (this.editMemberForm.expires_at || null),
        });
        const res = await masterApi.listMemberships(this.id());
        this.members = res.data || [];
        this.editingMember = null;
        this.success = "Usuario y membresía actualizados.";
      } catch (err) {
        this.modalError = showErrorToast(err, "No se pudieron guardar los cambios.");
      } finally {
        this.savingMember = false;
      }
    },
    async toggleMemberStatus(member) {
      const nextStatus = member.status === "active" ? "inactive" : "active";
      try {
        await masterApi.updateMembership(this.id(), member.id, { role: member.role, status: nextStatus });
        member.status = nextStatus;
        this.success = `Membresía marcada como ${nextStatus}.`;
      } catch (err) { this.error = showErrorToast(err, "Error cambiando el estado de la membresía."); }
    },
    async updateMemberRole(member, role) {
      try {
        await masterApi.updateMembership(this.id(), member.id, { role });
        member.role = role;
        this.success = "Rol actualizado.";
      } catch (err) { this.error = showErrorToast(err, "Error cambiando el rol."); }
    },
    async revokeMember(member) {
      try {
        await masterApi.revokeMembership(this.id(), member.id);
        this.members = this.members.filter((m) => m.id !== member.id);
        this.success = "Membresía revocada.";
      } catch (err) { this.error = showErrorToast(err, "Error revocando membresía."); }
    },
    statusClass(status) { return status === "active" ? "ok" : status === "provision_failed" ? "fail" : "warn"; },
    formatDate(v) { return v ? new Date(v).toLocaleString() : "—"; },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.1rem; }
.page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.65rem; }
h2 { margin: 0; font-size: 1.05rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
.head-actions, .row-actions, .actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.actions { justify-content: flex-end; }
.tabs { display: flex; gap: 0.35rem; border-bottom: 1px solid var(--color-border); overflow-x: auto; }
.tabs button { background: transparent; border: 0; border-bottom: 2px solid transparent; padding: 0.65rem 0.9rem; cursor: pointer; font-weight: 600; color: var(--color-text-muted); white-space: nowrap; }
.tabs button.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.25rem; }
.stack, .form-grid { display: grid; gap: 1rem; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.85rem; }
.inline-form { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
label { display: grid; gap: 0.3rem; font-size: 0.8rem; font-weight: 600; }
.checkbox-row { display: flex; align-items: center; gap: 0.4rem; }
input, select { min-height: 38px; padding: 0.4rem 0.65rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
th, td { text-align: left; padding: 0.65rem 0.5rem; border-bottom: 1px solid var(--color-border); }
.cell-sub { display: block; color: var(--color-text-muted); font-size: 0.75rem; }
.kv-list { display: grid; gap: 0.55rem; margin: 0; }
.kv-list div { display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-border); padding-bottom: 0.45rem; font-size: 0.86rem; }
.kv-list dt { color: var(--color-text-muted); }
.kv-list dd { margin: 0; font-weight: 600; }
.btn-primary, .btn-secondary, .btn-danger { display: inline-flex; align-items: center; min-height: 38px; padding: 0 0.9rem; border-radius: var(--radius-sm); font-weight: 650; font-size: 0.83rem; cursor: pointer; text-decoration: none; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-secondary { background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); }
.btn-danger { background: #fbe5e3; color: #9c2b23; border: 1px solid #f0b8b3; }
.status-pill { display: inline-block; padding: 0.1rem 0.5rem; border-radius: 999px; font-size: 0.72rem; font-weight: 650; }
.status-pill.ok { background: #dff5f1; color: #0f5f57; }
.status-pill.warn { background: #fdf3dc; color: #8a5a00; }
.status-pill.fail { background: #fbe5e3; color: #9c2b23; }
.empty { color: var(--color-text-muted); margin: 0; }
.section-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; }
.sub-panel { border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1rem; background: var(--color-bg, #f7fafa); }
.sub-panel h3 { margin: 0; font-size: 0.96rem; }
.table-wrap { overflow-x: auto; }
.modal-overlay { position: fixed; inset: 0; z-index: 180; display: grid; place-items: center; padding: 1rem; background: rgba(12, 24, 28, 0.58); }
.modal-card { width: min(100%, 720px); max-height: 92vh; overflow-y: auto; background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.5rem; display: grid; gap: 1rem; box-shadow: var(--shadow-md); }
</style>
