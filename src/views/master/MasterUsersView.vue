<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · IDENTIDADES GLOBALES</p>
        <h1>Usuarios y membresías</h1>
        <p class="muted">Distingue la identidad global del usuario, sus membresías por clínica y su rol dentro de cada clínica.</p>
      </div>
      <button type="button" class="btn-primary" @click="showCreate = !showCreate"><LumiiIcon :name="showCreate ? 'close' : 'plus'" :label="showCreate ? 'Cerrar formulario' : 'Crear usuario global'" /> {{ showCreate ? 'Cerrar formulario' : 'Crear usuario global' }}</button>
    </header>

    <StateMessage v-if="error" kind="error" :message="error" />
    <StateMessage v-if="success" kind="success" :message="success" />

    <form v-if="showCreate" class="panel form-grid" @submit.prevent="createUser">
      <h2>Nueva identidad global</h2>
      <div class="fields">
        <label>Nombres *<input v-model.trim="newUser.name" required maxlength="150" /></label>
        <label>Apellidos *<input v-model.trim="newUser.lastname" required maxlength="150" /></label>
        <label>Correo electrónico *<input v-model.trim="newUser.email" type="email" required maxlength="255" /></label>
        <label>Contraseña inicial (mín. 8, opcional)<input v-model="newUser.password" type="password" minlength="8" autocomplete="new-password" placeholder="Vacío = aleatoria segura" /></label>
        <label>Teléfono<input v-model.trim="newUser.telephone" maxlength="30" /></label>
        <label>Identificación<input v-model.trim="newUser.identification" maxlength="50" /></label>
        <label>Dirección<input v-model.trim="newUser.address" maxlength="255" /></label>
        <label>Clínica inicial (opcional)
          <select v-model="newUser.business_id">
            <option value="">Sin asignar aún</option>
            <option v-for="b in businesses" :key="b.id" :value="b.id">{{ b.commercial_name || b.name }} ({{ b.slug }})</option>
          </select>
        </label>
        <label v-if="newUser.business_id">Rol en clínica *
          <select v-model="newUser.role" required>
            <option value="business_owner">business_owner</option>
            <option value="business_admin">business_admin</option>
            <option value="professional">professional</option>
            <option value="receptionist">receptionist</option>
          </select>
        </label>
      </div>
      <div class="actions">
        <button type="button" class="btn-secondary" @click="showCreate = false"><LumiiIcon name="close" /> Cancelar</button>
        <button type="submit" class="btn-primary"><LumiiIcon name="success" /> Crear usuario</button>
      </div>
    </form>

    <div class="filters">
      <input v-model.trim="search" type="search" placeholder="Buscar por nombre o correo…" @keyup.enter="load(1)" />
      <select v-model="statusFilter" @change="load(1)">
        <option value="">Todos</option>
        <option value="true">Activos</option>
        <option value="false">Desactivados</option>
      </select>
      <button type="button" class="btn-secondary" @click="load(1)"><LumiiIcon name="search" /> Buscar</button>
    </div>

    <StateMessage v-if="loading" kind="loading" message="Cargando usuarios…" />
    <div v-else-if="!users.length" class="panel empty">No hay usuarios que coincidan con el filtro.</div>
    <div v-else class="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Identidad global</th>
            <th>Rol global</th>
            <th>Membresías por clínica</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td>
              <strong>{{ u.full_name }}</strong>
              <small class="cell-sub">{{ u.email }}</small>
            </td>
            <td>
              <span v-if="!u.platform_roles?.length" class="cell-sub">Sin rol global</span>
              <span v-for="r in u.platform_roles" :key="r" class="pill">{{ r }}</span>
            </td>
            <td>
              <span v-if="!u.memberships?.length" class="cell-sub">Sin clínicas</span>
              <ul v-else class="mem-list">
                <li v-for="m in u.memberships" :key="m.business_id">
                  <strong>{{ m.business_name }}</strong> · <code>{{ m.role }}</code> ({{ m.status }})
                </li>
              </ul>
            </td>
            <td><span class="status-pill" :class="u.status ? 'ok' : 'fail'">{{ u.status ? 'Activo' : 'Inactivo' }}</span></td>
            <td class="row-actions">
              <button type="button" class="btn-secondary" @click="openEdit(u)">Editar</button>
              <button type="button" class="btn-secondary" @click="requestToggleStatus(u)">{{ u.status ? 'Desactivar' : 'Activar' }}</button>
              <button type="button" class="btn-danger" @click="requestRevokeSessions(u)">Revocar sesiones</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="editingUser" class="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
      <div class="modal-card">
        <header class="section-head">
          <div>
            <p class="eyebrow">EDITAR USUARIO GLOBAL</p>
            <h2 id="edit-user-title">{{ editingUser.full_name }}</h2>
          </div>
          <button type="button" class="btn-secondary" @click="editingUser = null">Cerrar</button>
        </header>

        <StateMessage v-if="modalError" kind="error" :message="modalError" />

        <form class="form-grid" @submit.prevent="saveEdit">
          <div class="fields">
            <label>Nombres *<input v-model.trim="editForm.name" required maxlength="150" /></label>
            <label>Apellidos *<input v-model.trim="editForm.lastname" required maxlength="150" /></label>
            <label>Correo electrónico *<input v-model.trim="editForm.email" type="email" required maxlength="255" /></label>
            <label>Teléfono<input v-model.trim="editForm.telephone" maxlength="30" /></label>
            <label>Identificación<input v-model.trim="editForm.identification" maxlength="50" /></label>
            <label>Dirección<input v-model.trim="editForm.address" maxlength="255" /></label>
            <label>Nueva contraseña (opcional)<input v-model="editForm.password" type="password" minlength="8" autocomplete="new-password" placeholder="Dejar vacío para conservar" /></label>
          </div>
          <div class="actions">
            <button type="button" class="btn-secondary" @click="editingUser = null">Cancelar</button>
            <button type="submit" class="btn-primary" :disabled="savingEdit">{{ savingEdit ? 'Guardando…' : 'Guardar identidad' }}</button>
          </div>
        </form>

        <div class="sub-panel form-grid">
          <h3>Membresías por clínica</h3>
          <form class="inline-form" @submit.prevent="assignClinicToEditingUser">
            <select v-model="newMembership.business_id" required>
              <option value="">Selecciona clínica…</option>
              <option v-for="b in businesses" :key="b.id" :value="b.id">{{ b.commercial_name || b.name }}</option>
            </select>
            <select v-model="newMembership.role">
              <option value="business_owner">business_owner</option>
              <option value="business_admin">business_admin</option>
              <option value="professional">professional</option>
              <option value="receptionist">receptionist</option>
            </select>
            <button type="submit" class="btn-primary">Asignar</button>
          </form>
          <p v-if="!editingUser.memberships?.length" class="cell-sub">Sin membresías asignadas.</p>
          <table v-else>
            <thead><tr><th>Clínica</th><th>Rol</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              <tr v-for="m in editingUser.memberships" :key="m.business_id">
                <td><strong>{{ m.business_name }}</strong></td>
                <td>
                  <select :value="m.role" @change="changeUserMembershipRole(m, $event.target.value)">
                    <option value="business_owner">business_owner</option>
                    <option value="business_admin">business_admin</option>
                    <option value="professional">professional</option>
                    <option value="receptionist">receptionist</option>
                  </select>
                </td>
                <td>
                  <select :value="m.status" @change="changeUserMembershipStatus(m, $event.target.value)">
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                  </select>
                </td>
                <td><button type="button" class="btn-danger" @click="revokeUserMembership(m)">Revocar</button></td>
              </tr>
            </tbody>
          </table>
        </div>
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

export default {
  name: "MasterUsersView",
  components: { StateMessage, ReauthModal },
  data() {
    return {
      loading: true,
      error: "",
      success: "",
      search: "",
      statusFilter: "",
      showCreate: false,
      newUser: { name: "", lastname: "", email: "", password: "", telephone: "", identification: "", address: "", business_id: "", role: "professional" },
      businesses: [],
      users: [],
      editingUser: null,
      editForm: {},
      savingEdit: false,
      modalError: "",
      newMembership: { business_id: "", role: "professional" },
      reauthOpen: false,
      pendingAction: null,
    };
  },
  async created() {
    await Promise.all([this.load(1), this.loadBusinesses()]);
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
    async load(page = 1) {
      this.loading = true; this.error = "";
      try {
        const res = await masterApi.listUsers({ page, search: this.search || undefined, status: this.statusFilter || undefined });
        this.users = res.data?.data || [];
      } catch (err) {
        this.error = showErrorToast(err, "No fue posible cargar usuarios.");
      } finally {
        this.loading = false;
      }
    },
    async createUser() {
      this.error = ""; this.success = "";
      try {
        const payload = { ...this.newUser };
        if (!payload.password) delete payload.password;
        if (!payload.business_id) {
          delete payload.business_id;
          delete payload.role;
        } else {
          payload.business_id = Number(payload.business_id);
        }
        await masterApi.createUser(payload);
        this.newUser = { name: "", lastname: "", email: "", password: "", telephone: "", identification: "", address: "", business_id: "", role: "professional" };
        this.showCreate = false;
        this.success = "Usuario global creado.";
        await this.load(1);
      } catch (err) {
        this.error = showErrorToast(err, "Error creando usuario.");
      }
    },
    openEdit(user) {
      this.modalError = "";
      this.editingUser = user;
      this.editForm = {
        name: user.name || "",
        lastname: user.lastname || "",
        email: user.email || "",
        telephone: user.telephone || "",
        identification: user.identification || "",
        address: user.address || "",
        password: "",
      };
      this.newMembership = { business_id: "", role: "professional" };
    },
    async saveEdit() {
      if (!this.editingUser) return;
      this.savingEdit = true; this.modalError = ""; this.success = "";
      try {
        const payload = { ...this.editForm };
        if (!payload.password) delete payload.password;
        const res = await masterApi.updateUser(this.editingUser.id, payload);
        const updated = res.data;
        const idx = this.users.findIndex((u) => u.id === updated.id);
        if (idx >= 0) this.users.splice(idx, 1, updated);
        this.editingUser = updated;
        this.editForm.password = "";
        this.success = "Usuario actualizado.";
      } catch (err) {
        this.modalError = showErrorToast(err, "Error actualizando el usuario.");
      } finally {
        this.savingEdit = false;
      }
    },
    async refreshEditingUser() {
      if (!this.editingUser) return;
      const res = await masterApi.getUser(this.editingUser.id);
      const updated = res.data;
      const idx = this.users.findIndex((u) => u.id === updated.id);
      if (idx >= 0) this.users.splice(idx, 1, updated);
      this.editingUser = updated;
    },
    async assignClinicToEditingUser() {
      if (!this.editingUser || !this.newMembership.business_id) return;
      this.modalError = "";
      try {
        await masterApi.assignMembership(Number(this.newMembership.business_id), {
          user_id: this.editingUser.id,
          role: this.newMembership.role,
          status: "active",
        });
        this.newMembership = { business_id: "", role: "professional" };
        await this.refreshEditingUser();
      } catch (err) {
        this.modalError = showErrorToast(err, "No se pudo asignar la clínica.");
      }
    },
    async changeUserMembershipRole(m, role) {
      this.modalError = "";
      try {
        await masterApi.updateMembership(m.business_id, this.editingUser.id, { role, status: m.status });
        m.role = role;
      } catch (err) {
        this.modalError = showErrorToast(err, "Error actualizando el rol.");
      }
    },
    async changeUserMembershipStatus(m, status) {
      this.modalError = "";
      try {
        await masterApi.updateMembership(m.business_id, this.editingUser.id, { role: m.role, status });
        m.status = status;
      } catch (err) {
        this.modalError = showErrorToast(err, "Error actualizando el estado.");
      }
    },
    async revokeUserMembership(m) {
      this.modalError = "";
      try {
        await masterApi.revokeMembership(m.business_id, this.editingUser.id);
        await this.refreshEditingUser();
      } catch (err) {
        this.modalError = showErrorToast(err, "Error revocando la membresía.");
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
    requestToggleStatus(u) {
      this.error = ""; this.success = "";
      this.executeWithReauth(async () => {
        const nextStatus = !u.status;
        await masterApi.updateUserStatus(u.id, { status: nextStatus });
        u.status = nextStatus;
        this.success = nextStatus ? "Usuario reactivado." : "Usuario desactivado y sesiones revocadas.";
      });
    },
    requestRevokeSessions(u) {
      this.error = ""; this.success = "";
      this.executeWithReauth(async () => {
        const res = await masterApi.revokeUserSessions(u.id);
        this.success = res.message || "Sesiones revocadas.";
      });
    },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.15rem; }
.page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.65rem; }
h2 { margin: 0; font-size: 1.05rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
.filters { display: flex; flex-wrap: wrap; gap: 0.6rem; }
.filters input { flex: 1 1 240px; min-height: 40px; padding: 0 0.7rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.filters select { min-height: 40px; padding: 0 0.6rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.15rem; }
.form-grid { display: grid; gap: 0.9rem; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.8rem; }
label { display: grid; gap: 0.3rem; font-size: 0.8rem; font-weight: 600; }
input { min-height: 38px; padding: 0.4rem 0.65rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.actions, .row-actions { display: flex; flex-wrap: wrap; gap: 0.45rem; }
.actions { justify-content: flex-end; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
th, td { text-align: left; padding: 0.7rem 0.5rem; border-bottom: 1px solid var(--color-border); vertical-align: top; }
.cell-sub { display: block; color: var(--color-text-muted); font-size: 0.75rem; }
.mem-list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.25rem; font-size: 0.78rem; }
.pill { display: inline-block; padding: 0.1rem 0.45rem; border-radius: 999px; background: #e8eef0; font-size: 0.72rem; font-weight: 600; margin-right: 0.25rem; }
.status-pill { display: inline-block; padding: 0.12rem 0.5rem; border-radius: 999px; font-size: 0.72rem; font-weight: 650; }
.status-pill.ok { background: #dff5f1; color: #0f5f57; }
.status-pill.fail { background: #fbe5e3; color: #9c2b23; }
.btn-primary, .btn-secondary, .btn-danger { min-height: 36px; padding: 0 0.85rem; border-radius: var(--radius-sm); font-weight: 650; font-size: 0.82rem; cursor: pointer; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-secondary { background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); }
.btn-danger { background: #fbe5e3; color: #9c2b23; border: 1px solid #f0b8b3; }
.empty { color: var(--color-text-muted); }
.section-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0.75rem; }
.sub-panel { border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1rem; background: var(--color-bg, #f7fafa); }
.sub-panel h3 { margin: 0; font-size: 0.96rem; }
.inline-form { display: flex; flex-wrap: wrap; gap: 0.6rem; align-items: center; }
select { min-height: 38px; padding: 0.4rem 0.65rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.modal-overlay { position: fixed; inset: 0; z-index: 180; display: grid; place-items: center; padding: 1rem; background: rgba(12, 24, 28, 0.58); }
.modal-card { width: min(100%, 760px); max-height: 92vh; overflow-y: auto; background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.5rem; display: grid; gap: 1rem; box-shadow: var(--shadow-md); }
</style>
