import { createWebHistory, createRouter } from "vue-router";

import HomePage from "@/views/main_page/HomePage.vue";
import LoginForm from "@/views/auth/LoginForm.vue";
import UserAppointment from "@/views/user_appointment/UserAppointment.vue";
import { getToken } from "@/store/auth/main";
import PatientsView from "@/views/ortho/PatientsView.vue";

const routes = [
  { path: "/", component: HomePage },
  { path: "/book_appointment", component: UserAppointment, meta: { requiresAuth: true } },
  { path: "/ortho/patients", component: PatientsView, meta: { requiresAuth: true } },
  { path: "/login", component: LoginForm },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !getToken()) {
    return "/login";
  }
  return true;
});
