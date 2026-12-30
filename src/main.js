import { createApp } from "vue";
import PrimeVue from "primevue/config";
import Aura from '@primeuix/themes/aura';
import { definePreset } from "@primeuix/themes";
import ToastService from "primevue/toastservice";
import "primeicons/primeicons.css";
import DatePicker from "primevue/datepicker";
import Select from "primevue/select";
import "primevue/select/style";
import "primevue/datepicker/style";
import App from "./App.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";
import AppointmentSummaryHistory from "@/components/AppointmentSummaryHistory.vue";
import EntityChangeHistory from "@/components/EntityChangeHistory.vue";
import DocumentViewerModal from "@/components/DocumentViewerModal.vue";
import { router } from "@/router/main";
import pinia from "core/pinia";
import "core/validations/validations.js"
import { applyTheme, installSystemThemeListener } from "@/@core/theme";

applyTheme();
installSystemThemeListener();
document.documentElement.dataset.sidebar = localStorage.getItem("lumii_sidebar_collapsed") === "true" ? "collapsed" : "expanded";
const LumiiPreset = definePreset(Aura, {
    semantic: {
        primary: {
            50: "#E8F1F0", 100: "#CFE3E0", 200: "#A9CEC8", 300: "#70BDB1",
            400: "#5AAFA4", 500: "#399A91", 600: "#2C8B85", 700: "#287D79",
            800: "#205660", 900: "#173D46", 950: "#0F2A2F",
        },
    },
});

const app = createApp(App);
app.use(pinia);
app.use(PrimeVue, {
    theme: {
        preset: LumiiPreset,
        options: {
            prefix: 'p',
            darkModeSelector: '[data-theme="dark"]',
            cssLayer: false,
            cssVariables: true
        }
    },
    license: process.env.VUE_APP_PRIME_UI_LICENSE || 'XD'
});
app.component("DatePicker", DatePicker);
app.component("LumiiIcon", LumiiIcon);
app.component("AppointmentSummaryHistory", AppointmentSummaryHistory);
app.component("EntityChangeHistory", EntityChangeHistory);
app.component("DocumentViewerModal", DocumentViewerModal);
// eslint-disable-next-line vue/multi-word-component-names
app.component("Select", Select);
app.use(ToastService);
app.use(router);
app.mount("#app");
