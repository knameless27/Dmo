<template>
  <main class="onboarding-page">
    <section class="onboarding-card"><p class="eyebrow">CONFIGURACIÓN INICIAL</p><h1>Crea tu clínica</h1><p>Tu primera clínica quedará asociada a tu cuenta con el rol de propietario.</p>
      <StateMessage v-if="error" kind="error" :message="error" />
      <form @submit.prevent="createClinic"><label>Nombre de la clínica<input v-model.trim="form.name" required maxlength="150" autocomplete="organization"></label><label>Correo de contacto<input v-model.trim="form.email" type="email" maxlength="255" autocomplete="email"></label><label>Teléfono<input v-model.trim="form.phone" maxlength="30" autocomplete="tel"></label><label>Dirección<input v-model.trim="form.address" maxlength="255" autocomplete="street-address"></label><label>Zona horaria<select v-model="form.timezone"><option>America/Bogota</option><option>America/Lima</option><option>America/Mexico_City</option><option>UTC</option></select></label><button type="submit" :disabled="saving">{{ saving ? 'Creando…' : 'Crear clínica' }}</button></form>
    </section>
  </main>
</template>
<script>
import businessApi from "api/business/index.js";
import { initializeBusinessContext } from "api/business/context.js";
import { setActiveBusinessId } from "auth_store/main.js";
import StateMessage from "@/components/StateMessage.vue";

export default {
  components: { StateMessage },
  data() { return { saving: false, error: "", form: { name: "", email: "", phone: "", address: "", timezone: "America/Bogota" } }; },
  methods: {
    async createClinic() {
      this.saving = true; this.error = "";
      try {
        const response = await businessApi.create(this.form);
        const business = response.data?.data || response.data;
        setActiveBusinessId(business.id);
        await initializeBusinessContext();
        await this.$router.replace("/ortho/dashboard");
      } catch (error) { this.error = error.userMessage || "No fue posible crear la clínica. Si ya tienes una membresía, solicita acceso al administrador."; }
      finally { this.saving = false; }
    },
  },
};
</script>
<style scoped>
.onboarding-page{display:grid;place-items:center;min-height:calc(100vh - 130px);padding:1rem}.onboarding-card{width:min(100%,640px);padding:clamp(1.25rem,4vw,2.5rem);background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-lg)}.eyebrow{color:var(--color-primary);font-size:.68rem;font-weight:750;letter-spacing:.14em}.onboarding-card>p:not(.eyebrow){color:var(--color-text-muted)}form{display:grid;gap:1rem;margin-top:1.5rem}label{display:grid;gap:.4rem;font-size:.83rem;font-weight:650}input,select{width:100%;min-height:44px;padding:.65rem .75rem;border:1px solid var(--color-border);border-radius:var(--radius-sm);background:var(--color-surface);color:var(--color-text)}button{min-height:46px;padding:.7rem 1rem;background:var(--color-primary);color:#fff;border-radius:var(--radius-sm);font-weight:700}button:disabled{opacity:.6}
</style>
