<template>
  <main class="onboarding-page">
    <section class="onboarding-card">
      <p class="eyebrow">ACCESO CENTRALIZADO</p>
      <h1>Tu cuenta no tiene una clínica asignada</h1>
      <p>
        En Lumii, las clínicas se crean y aprovisionan exclusivamente desde <strong>Lumii Master</strong>.
        Si eres propietario o miembro de una clínica, solicita al administrador de plataforma que te envíe una invitación segura o asigne tu membresía.
      </p>
      <div class="actions">
        <button type="button" class="btn-secondary" @click="logout">Cerrar sesión</button>
      </div>
    </section>
  </main>
</template>

<script>
import { removeCreds } from "auth_store/main.js";

export default {
  name: "ClinicOnboardingView",
  methods: {
    logout() {
      removeCreds();
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.onboarding-page { display: grid; place-items: center; min-height: calc(100vh - 130px); padding: 1rem; }
.onboarding-card { width: min(100%, 600px); padding: clamp(1.5rem, 4vw, 2.5rem); background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); display: grid; gap: 1rem; }
.eyebrow { margin: 0; color: var(--color-primary); font-size: 0.68rem; font-weight: 750; letter-spacing: 0.14em; }
h1 { margin: 0; }
.onboarding-card > p:not(.eyebrow) { margin: 0; color: var(--color-text-muted); line-height: 1.6; }
.actions { display: flex; justify-content: flex-end; }
.btn-secondary { min-height: 42px; padding: 0 1.1rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: transparent; color: var(--color-text); font-weight: 650; cursor: pointer; }
</style>
