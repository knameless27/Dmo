import { createWebHistory, createRouter } from "vue-router";

import HomePage from "@/views/main_page/HomePage.vue";
import LoginForm from "@/views/auth/LoginForm.vue";
import UserAppointment from "@/views/user_appointment/UserAppointment.vue";
import { getToken } from "@/store/auth/main";
import PatientsView from "@/views/ortho/PatientsView.vue";
import ProfessionalsView from "@/views/ortho/ProfessionalsView.vue";
import ServicesView from "@/views/ortho/ServicesView.vue";
import AgendaView from "@/views/ortho/AgendaView.vue";
import TreatmentsView from "@/views/ortho/TreatmentsView.vue";
import TreatmentDetailView from "@/views/ortho/TreatmentDetailView.vue";
import AccessStateView from "@/views/AccessStateView.vue";
import EncountersView from "@/views/ortho/EncountersView.vue";
import ProceduresView from "@/views/ortho/ProceduresView.vue";
import ConsentsView from "@/views/ortho/ConsentsView.vue";
import DashboardView from "@/views/ortho/DashboardView.vue";
import ClinicSettingsView from "@/views/ortho/ClinicSettingsView.vue";
import ClinicOnboardingView from "@/views/ClinicOnboardingView.vue";
import { initializeBusinessContext } from "api/business/context.js";

const routes = [
  { path: "/", component: HomePage },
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
  if (to.meta.requiresAuth) {
    try {
      const context = await initializeBusinessContext();
      if (!context.activeBusiness && !to.meta.allowNoBusiness) return "/onboarding/clinic";
      if (context.activeBusiness && to.meta.allowNoBusiness) return "/ortho/dashboard";
    } catch (error) {
      if (!to.meta.allowNoBusiness) return { path: "/login", query: { businessContextUnavailable: "1" } };
    }
  }
  return true;
});

if (typeof window !== "undefined") {
  window.addEventListener("lumii:session-expired", () => router.push("/login"));
  window.addEventListener("lumii:forbidden", () => router.push("/forbidden"));
}
