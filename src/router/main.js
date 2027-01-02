import { createWebHistory, createRouter } from "vue-router";

import HomePage from "@/views/main_page/HomePage.vue";
import LoginForm from "@/views/auth/LoginForm.vue";
import UserAppointment from "@/views/user_appointment/UserAppointment.vue";
import { getToken, isPlatformSuperadmin } from "@/store/auth/main";
import { showErrorToast } from "api/errors.js";
import PatientsView from "@/views/ortho/PatientsView.vue";
import ProfessionalsView from "@/views/ortho/ProfessionalsView.vue";
import ServicesView from "@/views/ortho/ServicesView.vue";
import AgendaView from "@/views/ortho/AgendaView.vue";
import TreatmentsView from "@/views/ortho/TreatmentsView.vue";
import TreatmentDetailView from "@/views/ortho/TreatmentDetailView.vue";
import AccessStateView from "@/views/AccessStateView.vue";
import EncountersView from "@/views/ortho/EncountersView.vue";
import EncounterDetailView from "@/views/ortho/EncounterDetailView.vue";
import ProceduresView from "@/views/ortho/ProceduresView.vue";
import ConsentsView from "@/views/ortho/ConsentsView.vue";
import DashboardView from "@/views/ortho/DashboardView.vue";
import ClinicSettingsView from "@/views/ortho/ClinicSettingsView.vue";
import ClinicOnboardingView from "@/views/ClinicOnboardingView.vue";
import AcceptInvitationView from "@/views/auth/AcceptInvitationView.vue";
import MasterLayout from "@/layouts/MasterLayout.vue";
import MasterDashboardView from "@/views/master/MasterDashboardView.vue";
import MasterBusinessesView from "@/views/master/MasterBusinessesView.vue";
import MasterBusinessCreateView from "@/views/master/MasterBusinessCreateView.vue";
import MasterBusinessDetailView from "@/views/master/MasterBusinessDetailView.vue";
import MasterUsersView from "@/views/master/MasterUsersView.vue";
import MasterInvitationsView from "@/views/master/MasterInvitationsView.vue";
import MasterAuditView from "@/views/master/MasterAuditView.vue";
import MasterSecurityMfaView from "@/views/master/MasterSecurityMfaView.vue";
import { initializeBusinessContext } from "api/business/context.js";

const routes = [
  { path: "/", component: HomePage },
  { path: "/accept-invitation/:token", component: AcceptInvitationView, meta: { layout: "public-standalone" } },
  {
    path: "/master",
    component: MasterLayout,
    meta: { requiresAuth: true, requiresMaster: true, layout: "master", allowNoBusiness: true },
    children: [
      { path: "", component: MasterDashboardView },
      { path: "businesses", component: MasterBusinessesView },
      { path: "businesses/new", component: MasterBusinessCreateView },
      { path: "businesses/:id", component: MasterBusinessDetailView },
      { path: "users", component: MasterUsersView },
      { path: "invitations", component: MasterInvitationsView },
      { path: "audit", component: MasterAuditView },
      { path: "security", component: MasterSecurityMfaView },
    ],
  },
  { path: "/book_appointment", component: UserAppointment, meta: { requiresAuth: true } },
  { path: "/ortho/patients", component: PatientsView, meta: { requiresAuth: true } },
  { path: "/ortho/professionals", component: ProfessionalsView, meta: { requiresAuth: true } },
  { path: "/ortho/services", component: ServicesView, meta: { requiresAuth: true } },
  { path: "/ortho/agenda", component: AgendaView, meta: { requiresAuth: true } },
  { path: "/ortho/dashboard", component: DashboardView, meta: { requiresAuth: true } },
  { path: "/ortho/settings", component: ClinicSettingsView, meta: { requiresAuth: true } },
  { path: "/onboarding/clinic", component: ClinicOnboardingView, meta: { requiresAuth: true, allowNoBusiness: true } },
  { path: "/ortho/treatments", component: TreatmentsView, meta: { requiresAuth: true } },
  { path: "/ortho/treatments/:id", component: TreatmentDetailView, meta: { requiresAuth: true } },
  { path: "/ortho/encounters", component: EncountersView, meta: { requiresAuth: true } },
  { path: "/ortho/encounters/:id", component: EncounterDetailView, meta: { requiresAuth: true } },
  { path: "/ortho/procedures", component: ProceduresView, meta: { requiresAuth: true } },
  { path: "/ortho/consents", component: ConsentsView, meta: { requiresAuth: true } },
  { path: "/login", component: LoginForm },
  { path: "/forbidden", component: AccessStateView, props: { forbidden: true } },
  { path: "/:pathMatch(.*)*", component: AccessStateView },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth && !getToken()) {
    return "/login";
  }
  if (to.meta.requiresMaster) {
    if (!isPlatformSuperadmin()) {
      return "/forbidden";
    }
    return true;
  }
  if (to.meta.requiresAuth) {
    try {
      const context = await initializeBusinessContext();
      if (!context.activeBusiness && !to.meta.allowNoBusiness) {
        return isPlatformSuperadmin() ? "/master" : "/onboarding/clinic";
      }
      if (context.activeBusiness && to.meta.allowNoBusiness && to.path === "/onboarding/clinic") {
        return "/ortho/dashboard";
      }
    } catch (error) {
      showErrorToast(error);
      if (!to.meta.allowNoBusiness) {
        return isPlatformSuperadmin() ? "/master" : { path: "/login", query: { businessContextUnavailable: "1" } };
      }
    }
  }
  return true;
});

if (typeof window !== "undefined") {
  window.addEventListener("lumii:session-expired", () => router.push("/login"));
  window.addEventListener("lumii:forbidden", () => router.push("/forbidden"));
}
