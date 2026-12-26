<template>
  <main class="login-page">
    <MainCard class="login-card" title="Iniciar sesión">
      <Form @submit="onSubmitLogin">
        <Field name="email" rules="required|email" v-slot="{ field, errors }"><FormField label="Correo electrónico" name="email" :required="true" :error="errors[0]"><template #default="{ inputId, describedBy, invalid }"><input v-bind="field" :id="inputId" type="email" autocomplete="username" :aria-describedby="describedBy" :aria-invalid="invalid" class="mb-1"></template></FormField></Field>
        <Field name="password" rules="required" v-slot="{ field, errors }"><FormField label="Contraseña" name="password" :required="true" :error="errors[0]"><template #default="{ inputId, describedBy, invalid }"><input v-bind="field" :id="inputId" type="password" autocomplete="current-password" :aria-describedby="describedBy" :aria-invalid="invalid" class="mb-1"></template></FormField></Field>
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
import { showErrorToast } from "api/errors.js";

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
        this.error = showErrorToast(error, "No fue posible iniciar sesión. Verifica tus datos e inténtalo de nuevo.");
      } finally {
        this.loading = false;
      }
    },
  },
};
</script>

<style scoped>

.login-page {
  display: grid;
  place-items: center;
  width: 100%;
  min-height: 100dvh;
  padding: 24px 16px;
  box-sizing: border-box;
  margin: 0;
}

.login-card {
  width: min(100%, 420px);
  padding: 32px;
  margin: 0;
  box-sizing: border-box;
}

.login-card :deep(._layout-text) {
  flex: 1 1 auto;
  min-width: 0;
}

.form-error {
  color: var(--color-error);
}

button:disabled {
  opacity: .7;
  cursor: wait;
}

@media (max-width: 480px) {
  .login-page {
    padding: 16px;
  }

  .login-card {
    padding: 24px 20px;
  }
}
</style>
