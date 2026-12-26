<template>
  <div v-if="open" class="reauth-overlay" role="dialog" aria-modal="true" aria-labelledby="reauth-title">
    <div class="reauth-card">
      <p class="eyebrow">SEGURIDAD ADMINISTRATIVA</p>
      <h2 id="reauth-title">Confirmar contraseña</h2>
      <p class="muted">Esta operación sensible requiere reautenticar tu identidad.</p>
      <StateMessage v-if="error" kind="error" :message="error" />
      <form @submit.prevent="submit">
        <label>
          Contraseña actual
          <input v-model="password" type="password" autocomplete="current-password" required autofocus />
        </label>
        <div class="actions">
          <button type="button" class="btn-secondary" @click="$emit('cancel')">Cancelar</button>
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? "Verificando…" : "Confirmar" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script>
import masterApi from "api/master/index.js";
// eslint-disable-next-line no-unused-vars -- se usa en el catch de submit
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";

export default {
  name: "ReauthModal",
  components: { StateMessage },
  props: {
    open: { type: Boolean, default: false },
  },
  emits: ["confirmed", "cancel"],
  data() {
    return { password: "", loading: false, error: "" };
  },
  watch: {
    open(value) {
      if (value) {
        this.password = "";
        this.error = "";
      }
    },
  },
  methods: {
    async submit() {
      this.loading = true;
      this.error = "";
      try {
        await masterApi.reauthenticate(this.password);
        this.password = "";
        this.$emit("confirmed");
      } catch (err) {
        this.error = showErrorToast(err, "Contraseña incorrecta.");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.reauth-overlay { position: fixed; inset: 0; z-index: 200; display: grid; place-items: center; background: rgba(12, 24, 28, 0.58); padding: 1rem; }
.reauth-card { width: min(100%, 420px); background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.5rem; display: grid; gap: 0.75rem; box-shadow: var(--shadow-md); }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h2 { margin: 0; font-size: 1.25rem; }
.muted { margin: 0; color: var(--color-text-muted); font-size: 0.88rem; }
form { display: grid; gap: 1rem; margin-top: 0.5rem; }
label { display: grid; gap: 0.35rem; font-size: 0.83rem; font-weight: 600; }
input { min-height: 42px; padding: 0.55rem 0.75rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.actions { display: flex; justify-content: flex-end; gap: 0.6rem; }
.btn-primary, .btn-secondary { min-height: 40px; padding: 0.5rem 1rem; border-radius: var(--radius-sm); font-weight: 650; cursor: pointer; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-secondary { background: transparent; color: var(--color-text); border: 1px solid var(--color-border); }
</style>
