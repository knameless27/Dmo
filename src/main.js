import { createApp } from "vue";
import PrimeVue from "primevue/config";
import ToastService from "primevue/toastservice";
import App from "./App.vue";
import { router } from "@/router/main";
import pinia from "core/pinia";
import "core/validations/validations.js"
import { applyTheme, installSystemThemeListener } from "@/@core/theme";

applyTheme();
installSystemThemeListener();
document.documentElement.dataset.sidebar = localStorage.getItem("lumii_sidebar_collapsed") === "true" ? "collapsed" : "expanded";
const app = createApp(App);
app.use(pinia);
app.use(PrimeVue);
app.use(ToastService);
app.use(router);
app.mount("#app");
