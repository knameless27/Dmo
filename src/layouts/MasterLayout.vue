<template>
  <div class="master-shell">
    <aside class="master-sidebar" :class="{ 'is-open': menuOpen }">
      <RouterLink class="master-brand" to="/master">
        <span class="brand-mark">M</span>
        <span><strong>LUMII</strong><small>MASTER</small></span>
      </RouterLink>

      <div class="master-badge">PLATFORM_SUPERADMIN</div>

      <nav class="master-nav" aria-label="Navegación de Lumii Master">
        <small class="nav-label">PLATAFORMA</small>
        <RouterLink to="/master" exact-active-class="is-active" @click="menuOpen = false">
          <LumiiIcon name="dashboard" /><span>Dashboard maestro</span>
        </RouterLink>
        <RouterLink to="/master/businesses" active-class="is-active" @click="menuOpen = false">
          <LumiiIcon name="services" /><span>Clínicas</span>
        </RouterLink>
        <RouterLink to="/master/users" active-class="is-active" @click="menuOpen = false">
          <LumiiIcon name="people" /><span>Usuarios y membresías</span>
        </RouterLink>
        <RouterLink to="/master/invitations" active-class="is-active" @click="menuOpen = false">
          <LumiiIcon name="consent" /><span>Invitaciones</span>
        </RouterLink>

        <small class="nav-label">GOBERNANZA</small>
        <RouterLink to="/master/audit" active-class="is-active" @click="menuOpen = false">
          <LumiiIcon name="procedure" /><span>Auditoría</span>
        </RouterLink>
        <RouterLink to="/master/security" active-class="is-active" @click="menuOpen = false">
          <LumiiIcon name="settings" /><span>Seguridad y MFA</span>
        </RouterLink>
      </nav>

      <div class="master-sidebar-footer">
        <div class="user-meta">
          <strong>{{ userLabel }}</strong>
          <small>{{ userEmail }}</small>
        </div>
        <button type="button" class="logout-btn" @click="logout"><LumiiIcon name="logout" /> Cerrar sesión</button>
      </div>
    </aside>

    <div class="master-main">
      <header class="master-topbar">
        <button type="button" class="mobile-menu-btn" @click="menuOpen = !menuOpen" aria-label="Menú"><LumiiIcon name="menu" /></button>
        <div class="topbar-context">
          <strong>Panel maestro de plataforma</strong>
          <small>Sin acceso operativo automático a datos clínicos</small>
        </div>
        <label class="theme-control">
          <LumiiIcon name="theme" />
          <select :value="themePreference" aria-label="Tema visual" @change="changeTheme">
            <option value="system">Sistema</option>
            <option value="light">Claro</option>
            <option value="dark">Oscuro</option>
          </select>
        </label>
      </header>

      <main class="master-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script>
import LumiiIcon from "@/components/LumiiIcon.vue";
import masterApi from "api/master/index.js";
import { getThemePreference, setThemePreference } from "@/@core/theme";
import { getUser, removeCreds } from "auth_store/main.js";
import { showErrorToast } from "api/errors.js";

export default {
  name: "MasterLayout",
  components: { LumiiIcon },
  data() {
    return {
      menuOpen: false,
      themePreference: getThemePreference(),
      user: getUser(),
    };
  },
  computed: {
    userLabel() {
      return this.user?.user?.full_name || [this.user?.user?.name, this.user?.user?.lastname].filter(Boolean).join(" ") || "Superadmin";
    },
    userEmail() {
      return this.user?.user?.email || "";
    },
  },
  mounted() {
    window.addEventListener("lumii:master-mfa-required", this.handleMfaRequired);
  },
  beforeUnmount() {
    window.removeEventListener("lumii:master-mfa-required", this.handleMfaRequired);
  },
  methods: {
    changeTheme(event) {
      this.themePreference = event.target.value;
      setThemePreference(this.themePreference);
    },
    handleMfaRequired() {
      if (this.$route.path !== "/master/security") {
        this.$router.push("/master/security");
      }
    },
    async logout() {
      try {
        await masterApi.logout(false);
      } catch (error) {
        showErrorToast(error);
        // Ignore network errors while clearing local session
      }
      removeCreds();
      this.$router.push("/login");
    },
  },
};
</script>

<style scoped>
.master-shell { display: grid; grid-template-columns: 260px minmax(0, 1fr); min-height: 100vh; background: var(--color-bg, #f4f7f7); color: var(--color-text); }
.master-sidebar { background: #102328; color: #d3e0df; display: flex; flex-direction: column; padding: 1.25rem 0.9rem; gap: 1rem; border-right: 1px solid #ffffff1a; }
.master-brand { display: flex; align-items: center; gap: 0.7rem; color: #fff; text-decoration: none; letter-spacing: 0.08em; padding: 0 0.4rem; }
.brand-mark { width: 34px; height: 34px; display: grid; place-items: center; border: 1px solid #71bcb5; color: #a3dad3; font-family: Georgia, serif; font-size: 1.15rem; }
.master-brand strong, .master-brand small { display: block; line-height: 1.1; }
.master-brand small { font-size: 0.58rem; color: #78c8be; letter-spacing: 0.24em; margin-top: 2px; }
.master-badge { font-size: 0.6rem; font-weight: 700; letter-spacing: 0.14em; color: #a3dad3; background: #ffffff12; border: 1px solid #71bcb544; border-radius: 999px; padding: 0.3rem 0.65rem; align-self: flex-start; margin-left: 0.4rem; }
.master-nav { display: flex; flex-direction: column; gap: 0.2rem; }
.nav-label { margin: 0.85rem 0.6rem 0.3rem; font-size: 0.6rem; font-weight: 700; letter-spacing: 0.14em; color: #819c99; }
.master-nav a { display: flex; align-items: center; gap: 0.7rem; min-height: 40px; padding: 0 0.7rem; border-radius: var(--radius-md); color: #cfdddb; text-decoration: none; font-size: 0.85rem; }
.master-nav a .lumii-icon { width: 18px; height: 18px; color: #90c5bf; flex: none; }
.master-nav a:hover { background: #ffffff12; color: #fff; }
.master-nav a.is-active { background: #ffffff1a; color: #a5ded6; box-shadow: inset 3px 0 #76c9bf; }
.master-sidebar-footer { margin-top: auto; border-top: 1px solid #ffffff1a; padding: 0.9rem 0.4rem 0; display: grid; gap: 0.65rem; }
.user-meta { display: grid; gap: 0.15rem; font-size: 0.82rem; }
.user-meta small { color: #9bb5b2; overflow-wrap: anywhere; }
.logout-btn { min-height: 36px; border: 1px solid #ffffff29; background: transparent; color: #e4efed; border-radius: var(--radius-sm); cursor: pointer; font-weight: 600; }
.logout-btn:hover { background: #ffffff14; }
.master-main { display: flex; flex-direction: column; min-width: 0; }
.master-topbar { height: 64px; background: var(--color-surface); border-bottom: 1px solid var(--color-border); display: flex; align-items: center; gap: 1rem; padding: 0 1.5rem; }
.topbar-context { display: grid; gap: 0.1rem; margin-right: auto; }
.topbar-context strong { font-size: 0.95rem; }
.topbar-context small { font-size: 0.72rem; color: var(--color-text-muted); }
.theme-control select { min-height: 34px; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); padding: 0 0.5rem; font-size: 0.78rem; }
.mobile-menu-btn { display: none; background: transparent; border: 1px solid var(--color-border); border-radius: var(--radius-sm); min-width: 36px; min-height: 36px; color: var(--color-text); }
.master-content { padding: clamp(1rem, 2.5vw, 2rem); max-width: 1320px; width: 100%; margin: 0 auto; box-sizing: border-box; }
@media (max-width: 960px) {
  .master-shell { grid-template-columns: 1fr; }
  .master-sidebar { position: fixed; inset: 0 auto 0 0; width: 260px; z-index: 100; transform: translateX(-100%); transition: transform 0.18s ease; }
  .master-sidebar.is-open { transform: translateX(0); }
  .mobile-menu-btn { display: grid; place-items: center; }
}
</style>
