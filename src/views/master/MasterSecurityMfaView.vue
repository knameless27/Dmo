<template>
  <section class="master-page">
    <header>
      <p class="eyebrow">LUMII MASTER · SEGURIDAD</p>
      <h1>MFA y sesiones administrativas</h1>
      <p class="muted">Gestiona tu segundo factor TOTP y revoca sesiones administrativas activas.</p>
    </header>

    <StateMessage v-if="error" kind="error" :message="error" />
    <StateMessage v-if="success" kind="success" :message="success" />

    <section class="panel stack">
      <h2>Estado MFA (TOTP)</h2>
      <p v-if="loading" class="muted">Comprobando estado…</p>
      <template v-else>
        <dl class="kv-list">
          <div><dt>MFA obligatorio</dt><dd>{{ status.mfa_required ? 'Sí' : 'Opcional' }}</dd></div>
          <div><dt>Enrolado y confirmado</dt><dd>{{ status.enrolled ? 'Sí' : 'No' }}</dd></div>
          <div><dt>Verificado en esta sesión</dt><dd>{{ status.session_verified ? 'Sí' : 'No' }}</dd></div>
          <div><dt>Reautenticación reciente</dt><dd>{{ status.reauth_active ? 'Activa' : 'Inactiva' }}</dd></div>
        </dl>

        <div v-if="!status.enrolled && !enrollment" class="actions-left">
          <button type="button" class="btn-primary" @click="startEnroll">Configurar MFA (TOTP)</button>
        </div>

        <div v-if="enrollment" class="enroll-box">
          <p>Añade este secreto en tu aplicación autenticadora (Google Authenticator / Authy / 1Password):</p>
          <p><strong>Secreto:</strong> <code>{{ enrollment.secret }}</code></p>
          <p class="muted small-uri">URI: <code>{{ enrollment.otpauth_uri }}</code></p>
          <div>
            <strong>Códigos de recuperación (guárdalos ahora, solo se muestran una vez):</strong>
            <div class="recovery-grid">
              <code v-for="code in enrollment.recovery_codes" :key="code">{{ code }}</code>
            </div>
          </div>
          <form class="inline-form" @submit.prevent="confirmEnroll">
            <input v-model.trim="confirmCode" placeholder="Código de 6 dígitos" maxlength="10" required />
            <button type="submit" class="btn-primary">Confirmar y activar MFA</button>
          </form>
        </div>

        <form v-if="status.enrolled && !status.session_verified" class="inline-form" @submit.prevent="verifySession">
          <input v-model.trim="verifyCode" placeholder="Código TOTP o recuperación" required />
          <button type="submit" class="btn-primary">Verificar sesión MFA</button>
        </form>
      </template>
    </section>

    <section class="panel stack">
      <h2>Sesiones activas</h2>
      <p v-if="!sessions.length" class="muted">No hay tokens de sesión registrados.</p>
      <table v-else>
        <thead><tr><th>Nombre</th><th>Ámbitos</th><th>Último uso</th><th>Actual</th><th></th></tr></thead>
        <tbody>
          <tr v-for="s in sessions" :key="s.id">
            <td>{{ s.name }}</td>
            <td><code>{{ (s.abilities || []).join(', ') }}</code></td>
            <td>{{ formatDate(s.last_used_at || s.created_at) }}</td>
            <td>{{ s.is_current ? 'Sí' : 'No' }}</td>
            <td><button type="button" class="btn-danger" @click="revoke(s)">Revocar</button></td>
          </tr>
        </tbody>
      </table>
      <div class="actions-left">
        <button type="button" class="btn-danger" @click="revokeOthers">Revocar otras sesiones</button>
      </div>
    </section>
  </section>
</template>

<script>
import masterApi from "api/master/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";

export default {
  name: "MasterSecurityMfaView",
  components: { StateMessage },
  data() {
    return {
      loading: true,
      error: "",
      success: "",
      status: {},
      enrollment: null,
      confirmCode: "",
      verifyCode: "",
      sessions: [],
    };
  },
  async created() {
    await this.load();
  },
  methods: {
    async load() {
      this.loading = true;
      try {
        const [st, ses] = await Promise.all([masterApi.mfaStatus(), masterApi.listSessions()]);
        this.status = st.data || {};
        this.sessions = ses.data || [];
      } catch (err) {
        this.error = showErrorToast(err, "Error cargando seguridad de la cuenta.");
      } finally {
        this.loading = false;
      }
    },
    async startEnroll() {
      this.error = ""; this.success = "";
      try {
        const res = await masterApi.mfaEnroll();
        this.enrollment = res.data;
      } catch (err) {
        this.error = showErrorToast(err, "No se pudo iniciar MFA.");
      }
    },
    async confirmEnroll() {
      this.error = ""; this.success = "";
      try {
        await masterApi.mfaConfirm(this.confirmCode);
        this.enrollment = null;
        this.confirmCode = "";
        this.success = "MFA activado y sesión verificada. Ya puedes acceder a Lumii Master.";
        await this.load();
      } catch (err) {
        this.error = showErrorToast(err, "Código inválido.");
      }
    },
    async verifySession() {
      this.error = ""; this.success = "";
      try {
        await masterApi.mfaVerify(this.verifyCode);
        this.verifyCode = "";
        this.success = "Sesión verificada con MFA.";
        await this.load();
      } catch (err) {
        this.error = showErrorToast(err, "Código MFA inválido.");
      }
    },
    async revoke(s) {
      try {
        await masterApi.revokeSession(s.id);
        this.sessions = this.sessions.filter((item) => item.id !== s.id);
        this.success = "Sesión revocada.";
      } catch (err) {
        this.error = showErrorToast(err, "Error revocando sesión.");
      }
    },
    async revokeOthers() {
      this.error = ""; this.success = "";
      const others = this.sessions.filter((item) => !item.is_current);
      for (const session of others) {
        try {
          await masterApi.revokeSession(session.id);
        } catch (err) {
          this.error = showErrorToast(err, "Error revocando sesiones.");
        }
      }
      this.sessions = this.sessions.filter((item) => item.is_current);
      if (!this.error) this.success = "Otras sesiones revocadas.";
    },
    formatDate(v) { return v ? new Date(v).toLocaleString() : "—"; },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.2rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.65rem; }
h2 { margin: 0; font-size: 1.05rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.25rem; }
.stack { display: grid; gap: 0.9rem; }
.kv-list { display: grid; gap: 0.5rem; margin: 0; }
.kv-list div { display: flex; justify-content: space-between; border-bottom: 1px solid var(--color-border); padding-bottom: 0.4rem; font-size: 0.86rem; }
.kv-list dt { color: var(--color-text-muted); }
.kv-list dd { margin: 0; font-weight: 600; }
.enroll-box { border: 1px solid var(--color-border); border-radius: var(--radius-sm); padding: 1rem; display: grid; gap: 0.75rem; background: var(--color-bg, #f7fafa); }
.small-uri { overflow-wrap: anywhere; font-size: 0.75rem; }
.recovery-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.4rem; margin-top: 0.4rem; }
.recovery-grid code { padding: 0.35rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 4px; text-align: center; }
.inline-form { display: flex; flex-wrap: wrap; gap: 0.6rem; }
input { min-height: 40px; padding: 0 0.7rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
th, td { text-align: left; padding: 0.6rem 0.5rem; border-bottom: 1px solid var(--color-border); }
.btn-primary, .btn-danger { min-height: 38px; padding: 0 0.95rem; border-radius: var(--radius-sm); font-weight: 650; font-size: 0.84rem; cursor: pointer; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-danger { background: #fbe5e3; color: #9c2b23; border: 1px solid #f0b8b3; }
</style>
