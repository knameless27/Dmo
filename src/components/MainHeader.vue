<template>
  <header class="app-header" :class="{ 'is-authenticated': authenticated }">
    <RouterLink class="brand" to="/" aria-label="LUMII Ortho, inicio"><span class="brand-mark">D</span><span><strong>LUMII</strong><small>ORTHO</small></span></RouterLink>
    <form v-if="authenticated" class="global-search" role="search" @submit.prevent="searchPatients"><LumiiIcon name="search" /><input v-model="globalQuery" aria-label="Buscar en LUMII Ortho" placeholder="Buscar pacientes…"><kbd>↵</kbd></form>
    <span v-if="authenticated" class="top-context">{{ activeBusinessName }}</span>
    <label class="theme-control"><LumiiIcon name="theme" /><select :value="themePreference" aria-label="Tema visual" @change="changeTheme"><option value="system">Sistema</option><option value="light">Claro</option><option value="dark">Oscuro</option></select></label>
    <div v-if="authenticated" class="profile-menu"><button type="button" class="profile-trigger" :aria-expanded="profileOpen" aria-label="Perfil y sesión" @click="profileOpen = !profileOpen"><span class="avatar">{{ initials }}</span><span class="profile-name">{{ userLabel }}</span></button><div v-if="profileOpen" class="profile-popover"><strong>{{ userLabel }}</strong><small>{{ userEmail }}</small><button type="button" @click="logout"><LumiiIcon name="logout" /> Cerrar sesión</button></div></div>
    <RouterLink v-else class="public-link" to="/login">Acceso de clínica <LumiiIcon name="next" /></RouterLink>
    <button v-if="authenticated" class="menu-toggle" type="button" :aria-expanded="menuOpen" aria-controls="main-navigation" @click="menuOpen = !menuOpen">
      <LumiiIcon :name="menuOpen ? 'close' : 'menu'" :label="menuOpen ? 'Cerrar navegación' : 'Abrir navegación'" /><span>{{ menuOpen ? 'Cerrar' : 'Navegación' }}</span>
    </button>
    <nav v-if="authenticated" id="main-navigation" class="side-navigation" :class="{ 'is-open': menuOpen, 'is-collapsed': collapsed }" aria-label="Navegación principal">
      <label v-if="businesses.length > 1" class="business-switcher"><small>CLÍNICA ACTIVA</small><select :value="activeBusinessId" aria-label="Cambiar clínica" @change="switchBusiness"><option v-for="business in businesses" :key="business.id" :value="business.id">{{ business.name || business.business_name || `Clínica ${business.id}` }}</option></select></label>
      <button class="collapse-control" type="button" :aria-label="collapsed ? 'Expandir navegación' : 'Contraer navegación'" @click="toggleSidebar"><LumiiIcon :name="collapsed ? 'chevron-right' : 'chevron-left'" :label="collapsed ? 'Expandir navegación' : 'Contraer navegación'" /><span>Contraer</span></button>
      <small class="nav-section">OPERACIÓN</small>
      <RouterLink to="/ortho/dashboard" title="Centro de operaciones" @click="menuOpen = false"><LumiiIcon name="dashboard"/><span>Centro de operaciones</span></RouterLink>
      <RouterLink to="/ortho/agenda" title="Agenda" @click="menuOpen = false"><LumiiIcon name="calendar"/><span>Agenda</span></RouterLink>
      <RouterLink to="/ortho/patients" title="Pacientes" @click="menuOpen = false"><LumiiIcon name="patients"/><span>Pacientes</span></RouterLink>
      <RouterLink to="/ortho/encounters" title="Visitas clínicas" @click="menuOpen = false"><LumiiIcon name="encounter"/><span>Visitas clínicas</span></RouterLink>
      <RouterLink to="/ortho/treatments" title="Tratamientos" @click="menuOpen = false"><LumiiIcon name="treatment"/><span>Tratamientos</span></RouterLink>
      <small class="nav-section">CONFIGURACIÓN CLÍNICA</small>
      <RouterLink to="/ortho/professionals" title="Profesionales" @click="menuOpen = false"><LumiiIcon name="people"/><span>Profesionales</span></RouterLink>
      <RouterLink to="/ortho/services" title="Servicios" @click="menuOpen = false"><LumiiIcon name="services"/><span>Servicios</span></RouterLink>
      <RouterLink to="/ortho/procedures" title="Procedimientos" @click="menuOpen = false"><LumiiIcon name="procedure"/><span>Procedimientos</span></RouterLink>
      <RouterLink to="/ortho/consents" title="Consentimientos" @click="menuOpen = false"><LumiiIcon name="consent"/><span>Consentimientos</span></RouterLink>
      <RouterLink to="/ortho/settings" title="Configuración de clínica" @click="menuOpen = false"><LumiiIcon name="settings"/><span>Configuración de clínica</span></RouterLink>
      <div class="nav-bottom"><RouterLink to="/" title="Sitio público" @click="menuOpen = false"><LumiiIcon name="home"/><span>Sitio público</span></RouterLink></div>
    </nav>
    <nav v-if="authenticated" class="mobile-navigation" aria-label="Navegación móvil"><RouterLink to="/ortho/dashboard"><LumiiIcon name="dashboard"/><span>Inicio</span></RouterLink><RouterLink to="/ortho/agenda"><LumiiIcon name="calendar"/><span>Agenda</span></RouterLink><RouterLink to="/ortho/patients"><LumiiIcon name="patients"/><span>Pacientes</span></RouterLink><button type="button" @click="menuOpen = !menuOpen"><LumiiIcon name="more"/><span>Más</span></button></nav>
  </header>
</template>

<script>
import auth from "api/auth/index.js";
import businessApi from "api/business/index.js";
import masterApi from "api/master/index.js";
import LumiiIcon from "@/components/LumiiIcon.vue";
import { getThemePreference, setThemePreference } from "@/@core/theme";
import { getToken, getUser, getActiveBusinessId, setActiveBusinessId, removeCreds } from "auth_store/main.js";
import { showErrorToast } from "api/errors.js";

export default {
  components: { LumiiIcon },
  data() {
    return { menuOpen: false, profileOpen: false, user: getUser(), collapsed: localStorage.getItem("lumii_sidebar_collapsed") ? localStorage.getItem("lumii_sidebar_collapsed") === "true" : window.matchMedia("(max-width: 1100px)").matches, authenticated: Boolean(getToken()), businesses: [], activeBusinessId: getActiveBusinessId(), themePreference: getThemePreference(), globalQuery: "" };
  },
  computed: {
    activeBusinessName() {
      const active = this.businesses.find((business) => String(business.id) === String(this.activeBusinessId));
      return active?.name || active?.business_name || "Espacio de trabajo";
    },
    userLabel() { return this.user?.user?.full_name || [this.user?.user?.name, this.user?.user?.lastname].filter(Boolean).join(" ") || "Usuario"; },
    userEmail() { return this.user?.user?.email || "Sesión de clínica"; },
    initials() { return this.userLabel.split(/\s+/).slice(0,2).map((part)=>part.charAt(0)).join("").toUpperCase(); },
  },
  mounted() {
    window.addEventListener('lumii:auth-changed', this.syncAuth);
    if (this.authenticated) this.loadBusinesses();
    document.documentElement.dataset.sidebar = this.collapsed ? "collapsed" : "expanded";
  },
  beforeUnmount() {
    window.removeEventListener('lumii:auth-changed', this.syncAuth);
  },
  methods: {
    syncAuth() {
      this.authenticated = Boolean(getToken());
      this.user = getUser();
      if (this.authenticated) this.loadBusinesses();
      else this.businesses = [];
    },
    async loadBusinesses() {
      try {
        const response = await auth.getBusinesses();
        const list = response.data?.data || response.data || [];
        this.businesses = Array.isArray(list) ? list : [];
        if (!this.activeBusinessId && this.businesses.length) {
          this.activeBusinessId = String(this.businesses[0].id);
          setActiveBusinessId(this.activeBusinessId);
        }
      } catch (error) {
        showErrorToast(error);
        this.businesses = [];
      }
    },
    async switchBusiness(event) {
      const nextBusinessId = event.target.value;
      try {
        await businessApi.switchBusiness(nextBusinessId);
      } catch (error) {
        showErrorToast(error);
        // Keep the previous clinic if the backend rejects the switch.
        event.target.value = this.activeBusinessId;
        return;
      }
      this.activeBusinessId = nextBusinessId;
      setActiveBusinessId(this.activeBusinessId);
      // Reloading forces every view to refetch with the newly selected tenant
      // header and prevents data from the previous clinic remaining on screen.
      window.location.reload();
    },
    changeTheme(event) { this.themePreference = event.target.value; setThemePreference(this.themePreference); },
    searchPatients() { this.$router.push({ path: "/ortho/patients", query: this.globalQuery ? { q: this.globalQuery } : {} }); this.menuOpen = false; },
    toggleSidebar() { this.collapsed = !this.collapsed; localStorage.setItem("lumii_sidebar_collapsed", String(this.collapsed)); document.documentElement.dataset.sidebar = this.collapsed ? "collapsed" : "expanded"; },
    async logout() {
      try {
        await masterApi.logout(false);
      } catch {
        // Ignore network errors while clearing the local session.
      }
      removeCreds();
      this.authenticated = false;
      this.businesses = [];
      this.menuOpen = false;
      this.profileOpen = false;
      this.$router.push('/login');
    },
  },
};
</script>

<style>
.app-header { height: 64px; position: sticky; top: 0; z-index: var(--z-header); display:flex; align-items:center; gap:1rem; padding:0 24px; color:var(--color-text-inverse); background:var(--color-brand-950); border-bottom:1px solid #ffffff19; }
.brand { display:flex; align-items:center; gap:.65rem; color:inherit; text-decoration:none; letter-spacing:.08em; }
.brand-mark { width:34px; height:34px; display:grid; place-items:center; border:1px solid #71bcb5; color:#a3dad3; font-family:Georgia,serif; font-size:1.2rem; }
.brand strong,.brand small { display:block; line-height:1.1; }.brand strong { font-size:1rem; }.brand small { margin-top:3px; color:#a4bdbb; font-size:.58rem; letter-spacing:.22em; }
.top-context { margin-left:auto; margin-right:1rem; color:#c0d1cf; font-size:.84rem; }
.public-link { color:#d1e3e1; font-size:.87rem; }.public-link span { color:#78c8be; margin-left:.3rem; }
.menu-toggle { display:none; background:transparent; color:white; font-size:.85rem; }
.side-navigation { position:fixed; top:64px; bottom:0; left:0; z-index:calc(var(--z-header) - 1); width:248px; display:flex; flex-direction:column; gap:3px; padding:1rem .75rem; overflow-y:auto; background:var(--color-brand-950); color:#d3e0df; transition:width .18s ease; }
.side-navigation a,.nav-action { display:flex; align-items:center; gap:.8rem; min-height:42px; padding:0 .8rem; border-radius:var(--radius-md); background:transparent; color:#cfdddb; text-align:left; text-decoration:none; font-size:.84rem; white-space:nowrap; }
.side-navigation a .lumii-icon { width:20px; height:20px; flex:none; color:#a3c7c3; }
.side-navigation a:hover,.nav-action:hover { background:#ffffff12; color:white; text-decoration:none; }
.side-navigation a.router-link-active { background:#ffffff18; color:#a5ded6; box-shadow:inset 2px 0 #76c9bf; }
.nav-icon { width:18px; color:#82bdb7; text-align:center; font-size:1rem; }
.nav-section { margin:1rem .8rem .35rem; color:#819c99; font-size:.61rem; font-weight:700; letter-spacing:.14em; }
.business-switcher { display:grid; gap:.45rem; margin:0 .35rem .7rem; padding:.75rem; border:1px solid #ffffff1f; }.business-switcher small { color:#85a29f; font-size:.6rem; letter-spacing:.12em; }.business-switcher select { width:100%; min-height:38px; background:#1d3338; color:white; border-color:#526b6d; }
.nav-bottom { display:grid; gap:.2rem; margin-top:auto; padding-top:1rem; border-top:1px solid #ffffff1f; }
.app-header.is-authenticated .brand { width:248px; flex:none; margin-left:-24px; padding-left:24px; align-self:stretch; border-right:1px solid #ffffff19; }
[data-sidebar="collapsed"] .app-header.is-authenticated .brand{width:72px;padding-left:20px}.app-header.is-authenticated .brand small{display:block}[data-sidebar="collapsed"] .app-header.is-authenticated .brand>span:nth-child(2){display:none}
.global-search { display:flex;align-items:center;gap:.5rem;width:min(390px,35vw);margin-right:auto;color:#a6c5c1; }.global-search input{min-height:36px;padding:.35rem .6rem;background:#ffffff10;border-color:#ffffff20;color:#fff;font-size:.82rem}.global-search input::placeholder{color:#a6c5c1}.global-search kbd{padding:2px 6px;border:1px solid #ffffff25;border-radius:4px;font-size:.68rem;color:#b9cfcc}
.theme-control{display:flex;align-items:center;gap:.4rem;color:#c7d8d5}.theme-control select{width:auto;min-height:34px;padding:.3rem .45rem;border:0;background:transparent;color:inherit;font-size:.75rem}.theme-control option{color:#263b40}
.profile-menu{position:relative}.profile-trigger{display:flex;align-items:center;gap:.5rem;padding:.25rem;background:transparent;color:#e4efed}.profile-trigger:hover{background:#ffffff12}.avatar{width:30px;height:30px;display:grid;place-items:center;border:1px solid #71bdb1;border-radius:var(--radius-full);color:#a9d9d2;font-size:.68rem}.profile-name{max-width:110px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.76rem}.profile-popover{position:absolute;top:calc(100% + 10px);right:0;z-index:var(--z-header);width:230px;display:grid;gap:.5rem;padding:.9rem;background:var(--color-surface);color:var(--color-text);border:1px solid var(--color-border);box-shadow:var(--shadow-md)}.profile-popover small{color:var(--color-text-muted);overflow-wrap:anywhere}.profile-popover button{margin-top:.4rem}
.collapse-control{display:flex;align-items:center;justify-content:flex-end;gap:.5rem;min-height:34px;margin-bottom:.5rem;padding:0 .7rem;background:transparent;color:#9eb7b4;font-size:.75rem}.collapse-control:hover{background:#ffffff12}
.side-navigation.is-collapsed{width:72px;padding-inline:.6rem}.side-navigation.is-collapsed .nav-section,.side-navigation.is-collapsed .nav-bottom span:not(.lumii-icon),.side-navigation.is-collapsed a span:not(.nav-icon):not(.lumii-icon),.side-navigation.is-collapsed .collapse-control span,.side-navigation.is-collapsed .business-switcher{display:none}.side-navigation.is-collapsed a,.side-navigation.is-collapsed .nav-action{justify-content:center;padding:0}.side-navigation.is-collapsed .collapse-control{justify-content:center}.side-navigation.is-collapsed .lumii-icon{width:20px;height:20px}
.mobile-navigation{display:none}
@media(max-width:1100px) { .app-header { height:64px; padding-inline:1rem; }.app-header.is-authenticated .brand{width:auto;margin-left:0;padding-left:0;border:0}.menu-toggle { display:flex; align-items:center; gap:.5rem; margin-left:auto; }.global-search{display:none}.side-navigation { display:none; top:64px; bottom:64px; width:min(340px,88vw); box-shadow:12px 16px 30px #10232840; }.side-navigation.is-open { display:flex; }.top-context { margin-left:auto; }.brand-mark { width:30px;height:30px; }.collapse-control{display:none} }
@media(max-width:1100px){.side-navigation.is-collapsed{width:min(340px,88vw)}.side-navigation.is-collapsed .nav-section,.side-navigation.is-collapsed .nav-bottom span:not(.lumii-icon),.side-navigation.is-collapsed a span:not(.nav-icon):not(.lumii-icon),.side-navigation.is-collapsed .business-switcher{display:grid}.side-navigation.is-collapsed .nav-section{display:block}.side-navigation.is-collapsed a,.side-navigation.is-collapsed .nav-action{justify-content:flex-start;padding:0 .8rem}}
@media(max-width:600px){.app-header{height:58px;padding-inline:12px;gap:.45rem}.side-navigation{top:58px;bottom:64px}.theme-control{gap:2px}.theme-control>.lumii-icon{display:none}.theme-control select{max-width:58px;min-height:32px;font-size:.66rem;padding-inline:2px}.top-context{max-width:24vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.68rem}.profile-name{display:none}.profile-trigger{padding:0}.profile-popover{right:-3px}.mobile-navigation{position:fixed;z-index:var(--z-header);right:0;bottom:0;left:0;display:grid;grid-template-columns:repeat(4,1fr);padding:5px 6px calc(5px + env(safe-area-inset-bottom));background:var(--color-surface);border-top:1px solid var(--color-border)}.mobile-navigation a,.mobile-navigation button{display:grid;place-items:center;gap:2px;min-height:50px;padding:4px;background:transparent;color:var(--color-text-muted);font-size:10px}.mobile-navigation a.router-link-active{color:var(--color-primary);background:transparent}.mobile-navigation .lumii-icon{width:19px;height:19px}.app-header .brand strong{display:none}}
</style>
