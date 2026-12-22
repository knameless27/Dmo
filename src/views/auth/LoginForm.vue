<template>
  <main class="login-page">
    <MainCard class="login-card" title="Iniciar sesión">
      <Form @submit="onSubmitLogin">
        <Field name="email" rules="required|email" v-slot="{ field, errors }"><FormField label="Correo electrónico" name="email" :required="true" :error="errors[0]"><template #default="{ inputId, describedBy, invalid }"><input v-bind="field" :id="inputId" type="email" autocomplete="username" :aria-describedby="describedBy" :aria-invalid="invalid"></template></FormField></Field>
        <Field name="password" rules="required" v-slot="{ field, errors }"><FormField label="Contraseña" name="password" :required="true" :error="errors[0]"><template #default="{ inputId, describedBy, invalid }"><input v-bind="field" :id="inputId" type="password" autocomplete="current-password" :aria-describedby="describedBy" :aria-invalid="invalid"></template></FormField></Field>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <LumiiButton class="b-block mb-1" type="submit" :loading="loading">{{ loading ? 'Ingresando…' : 'Ingresar' }}</LumiiButton>
      </Form>
    </MainCard>
  </main>
</template>

<script>
import MainCard from "components/MainCard.vue";
import LumiiButton from "@/components/LumiiButton.vue";
import FormField from "@/components/FormField.vue";
import auth from "api/auth/index.js";
import { setToken, isPlatformSuperadmin } from "auth_store/main.js";
import { ensureCsrfCookie } from "api/master/index.js";
import { initializeBusinessContext } from "api/business/context.js";
import { Form, Field } from "vee-validate";
import { getErrorMessage } from "api/errors.js";

export default {
  components: { MainCard, FormField, LumiiButton, Form, Field },
  data() { return { loading: false, error: this.$route.query.businessContextUnavailable ? "No fue posible comprobar las clínicas de tu cuenta. Inténtalo de nuevo." : "" }; },
  methods: {
    async onSubmitLogin(values) {
      this.loading = true;
      this.error = "";
      try {
        await ensureCsrfCookie();
        const response = await auth.login(values);
        const { data, message } = response;
        if (!data?.token) throw new Error(message || "No fue posible iniciar sesión.");
        setToken(data);
        window.dispatchEvent(new Event('lumii:auth-changed'));
        if (isPlatformSuperadmin()) {
          const target = data.mfa_required && !data.mfa_enrolled ? '/master/security' : '/master';
          this.$router.push(target);
          return;
        }
        const context = await initializeBusinessContext();
        this.$router.push(context.activeBusiness ? '/ortho/agenda' : '/onboarding/clinic');
      } catch (error) {
        this.error = getErrorMessage(error, "No fue posible iniciar sesión. Verifica tus datos e inténtalo de nuevo.");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>
.login-page { display: flex; justify-content: center; align-items: center; flex: 1; padding: var(--space-6) var(--space-4); }
.login-card { width: min(100%, 440px); padding: var(--space-6); }
.form-error { color: var(--color-error); }
button:disabled { opacity: .7; cursor: wait; }
</style>
