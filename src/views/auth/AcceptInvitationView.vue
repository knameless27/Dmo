<template>
  <main class="invite-page">
    <section class="invite-card">
      <p class="eyebrow">INVITACIÓN A LUMII</p>
      <h1>Aceptar invitación</h1>
      <StateMessage v-if="loading" kind="loading" message="Validando invitación…" />
      <StateMessage v-if="error" kind="error" :message="error" />
      <StateMessage v-if="success" kind="success" :message="success" />

      <template v-if="!loading && invitation && !accepted">
        <p class="muted">
          Has sido invitado a <strong>{{ invitation.business_name }}</strong> con el rol
          <code>{{ invitation.role }}</code> para <strong>{{ invitation.email }}</strong>.
        </p>

        <form @submit.prevent="accept">
          <template v-if="!invitation.user_exists">
            <label>Nombres *<input v-model.trim="form.name" required maxlength="150" /></label>
            <label>Apellidos *<input v-model.trim="form.lastname" required maxlength="150" /></label>
            <label>Contraseña *<input v-model="form.password" type="password" required minlength="8" autocomplete="new-password" /></label>
            <label>Confirmar contraseña *<input v-model="form.password_confirmation" type="password" required minlength="8" autocomplete="new-password" /></label>
          </template>
          <p v-else class="muted">Ya tienes una cuenta registrada con este correo. Al aceptar se activará tu membresía en esta clínica.</p>
          <button type="submit" class="btn-primary" :disabled="submitting">
            {{ submitting ? 'Activando acceso…' : 'Aceptar invitación' }}
          </button>
        </form>
      </template>

      <div v-if="accepted" class="done-box">
        <RouterLink class="btn-primary" to="/login">Ir a iniciar sesión</RouterLink>
      </div>
    </section>
  </main>
</template>

<script>
import masterApi from "api/master/index.js";
import StateMessage from "@/components/StateMessage.vue";
import { getErrorMessage } from "api/errors.js";

export default {
  name: "AcceptInvitationView",
  components: { StateMessage },
  data() {
    return {
      loading: true,
      submitting: false,
      accepted: false,
      error: "",
      success: "",
      invitation: null,
      form: { name: "", lastname: "", password: "", password_confirmation: "" },
    };
  },
  async created() {
    const token = this.$route.params.token;
    try {
      const res = await masterApi.getPublicInvitation(token);
      this.invitation = res.data;
    } catch (err) {
      this.error = getErrorMessage(err, "La invitación no es válida, fue revocada o ha expirado.");
    } finally {
      this.loading = false;
    }
  },
  methods: {
    async accept() {
      this.submitting = true; this.error = "";
      try {
        const payload = this.invitation.user_exists ? {} : { ...this.form };
        await masterApi.acceptPublicInvitation(this.$route.params.token, payload);
        this.accepted = true;
        this.success = "Invitación aceptada. Ya puedes iniciar sesión con tu cuenta.";
      } catch (err) {
        this.error = getErrorMessage(err, "No fue posible aceptar la invitación.");
      } finally {
        this.submitting = false;
      }
    },
  },
};
</script>

<style scoped>
.invite-page { display: grid; place-items: center; min-height: 100vh; padding: 1.5rem; background: var(--color-bg, #f4f7f7); }
.invite-card { width: min(100%, 480px); padding: 2rem; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); display: grid; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0; font-size: 1.5rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.9rem; }
form { display: grid; gap: 0.85rem; }
label { display: grid; gap: 0.3rem; font-size: 0.83rem; font-weight: 600; }
input { min-height: 42px; padding: 0 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.btn-primary { display: inline-flex; justify-content: center; align-items: center; min-height: 44px; padding: 0 1.2rem; background: var(--color-primary); color: #fff; border: 0; border-radius: var(--radius-sm); font-weight: 700; text-decoration: none; cursor: pointer; }
</style>
