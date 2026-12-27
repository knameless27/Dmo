<template>
  <section class="master-page">
    <header class="page-head">
      <div>
        <p class="eyebrow">LUMII MASTER · ONBOARDING CENTRALIZADO</p>
        <h1>Crear y provisionar clínica</h1>
        <p class="muted">Los campos marcados con * son obligatorios. Las credenciales PostgreSQL runtime se generan automáticamente en el servidor.</p>
      </div>
      <RouterLink class="btn-secondary" to="/master/businesses"><LumiiIcon name="back" /> Volver</RouterLink>
    </header>

    <StateMessage v-if="error" kind="error" :message="error" />

    <form class="form-grid" @submit.prevent="submit">
      <fieldset class="panel">
        <legend>Datos generales e identidad legal</legend>
        <div class="fields">
          <label>Nombre interno / comercial *<input v-model.trim="form.name" required maxlength="150" /></label>
          <label>Nombre comercial público<input v-model.trim="form.commercial_name" maxlength="150" /></label>
          <label>Razón social<input v-model.trim="form.legal_name" maxlength="200" /></label>
          <label>Identificador (slug)<input v-model.trim="form.slug" pattern="[a-zA-Z0-9-]+" maxlength="100" placeholder="Opcional, se genera del nombre" /></label>
          <label>Tipo de documento legal<input v-model.trim="form.identification_type" maxlength="30" placeholder="NIT" /></label>
          <label>NIT / identificador legal<input v-model.trim="form.identification_number" maxlength="80" /></label>
          <label>Plan *<MainDropdown v-model="form.plan" :options="planOptions" required /></label>
          <label>URL / ruta de logo<input v-model.trim="form.logo_path" maxlength="500" placeholder="https://…" /></label>
        </div>
      </fieldset>

      <fieldset class="panel">
        <legend>Ubicación y contacto administrativo</legend>
        <div class="fields">
          <label>País (ISO-2) *<input v-model.trim="form.country" required minlength="2" maxlength="2" placeholder="CO" /></label>
          <label>Departamento<input v-model.trim="form.department" maxlength="120" /></label>
          <label>Ciudad<input v-model.trim="form.city" maxlength="120" /></label>
          <label>Dirección<input v-model.trim="form.address" maxlength="255" /></label>
          <label>Teléfono<input v-model.trim="form.phone" maxlength="30" /></label>
          <label>Correo administrativo *<input v-model.trim="form.email" type="email" required maxlength="255" /></label>
        </div>
      </fieldset>

      <fieldset class="panel">
        <legend>Configuración operativa</legend>
        <div class="fields">
          <label>Zona horaria *
            <MainDropdown v-model="form.timezone" :options="timezoneOptions" required />
          </label>
          <label>Moneda *
            <MainDropdown v-model="form.currency" :options="currencyOptions" required />
          </label>
          <label>Formato regional
            <MainDropdown v-model="form.locale" :options="localeOptions" />
          </label>
          <label>Duración cita por defecto (min)
            <input v-model.number="form.default_appointment_duration" type="number" min="5" max="480" />
          </label>
        </div>
      </fieldset>

      <fieldset class="panel">
        <legend>Propietario inicial (business_owner)</legend>
        <p class="hint">El Superadmin NO se convierte automáticamente en propietario. Indica un correo para enviar la invitación segura o selecciona un usuario global existente.</p>
        <div class="fields">
          <label>Correo del propietario inicial *<input v-model.trim="form.owner_email" type="email" maxlength="255" :required="!form.owner_user_id" /></label>
          <label>O ID de usuario global existente<input v-model.trim="form.owner_user_id" type="number" min="1" placeholder="Opcional" /></label>
          <label class="checkbox-row">
            <input v-model="form.send_owner_invitation" type="checkbox" />
            <span>Enviar invitación segura al propietario</span>
          </label>
        </div>
      </fieldset>

      <div class="submit-bar">
        <RouterLink class="btn-secondary" to="/master/businesses">Cancelar</RouterLink>
        <button type="submit" class="btn-primary" :disabled="saving"><LumiiIcon name="success" />
          {{ saving ? "Provisionando base y credenciales…" : "Crear y provisionar clínica" }}
        </button>
      </div>
    </form>
  </section>
</template>

<script>
import masterApi from "api/master/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import MainDropdown from "@/components/MainDropdown.vue";

export default {
  name: "MasterBusinessCreateView",
  components: { StateMessage, MainDropdown },
  data() {
    return {
      saving: false,
      error: "",
      form: {
        name: "",
        commercial_name: "",
        legal_name: "",
        slug: "",
        identification_type: "NIT",
        identification_number: "",
        country: "CO",
        department: "",
        city: "",
        address: "",
        phone: "",
        email: "",
        logo_path: "",
        timezone: "America/Bogota",
        currency: "COP",
        locale: "es-CO",
        plan: "standard",
        default_appointment_duration: 30,
        owner_email: "",
        owner_user_id: "",
        send_owner_invitation: true,
      },
      planOptions: [
        { label: "Standard", value: "standard" },
        { label: "Professional", value: "professional" },
        { label: "Enterprise", value: "enterprise" },
      ],
      timezoneOptions: [
        { label: "America/Bogota", value: "America/Bogota" },
        { label: "America/Mexico_City", value: "America/Mexico_City" },
        { label: "America/Lima", value: "America/Lima" },
        { label: "America/Santiago", value: "America/Santiago" },
        { label: "America/Argentina/Buenos_Aires", value: "America/Argentina/Buenos_Aires" },
        { label: "America/New_York", value: "America/New_York" },
        { label: "UTC", value: "UTC" },
      ],
      currencyOptions: ["COP", "MXN", "PEN", "CLP", "ARS", "USD"].map((c) => ({ label: c, value: c })),
      localeOptions: ["es-CO", "es-MX", "es-PE", "es-CL", "es-AR"].map((l) => ({ label: l, value: l })),
    };
  },
  methods: {
    async submit() {
      this.saving = true;
      this.error = "";
      try {
        const payload = { ...this.form };
        if (!payload.slug) delete payload.slug;
        if (!payload.owner_user_id) delete payload.owner_user_id;
        else payload.owner_user_id = Number(payload.owner_user_id);
        if (!payload.owner_email) delete payload.owner_email;
        payload.country = payload.country.toUpperCase();

        const res = await masterApi.createBusiness(payload);
        const created = res.data || {};
        this.$router.push(`/master/businesses/${created.id}`);
      } catch (err) {
        this.error = showErrorToast(err, "No fue posible crear y provisionar la clínica.");
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style scoped>
.master-page { display: grid; gap: 1.25rem; }
.page-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 1rem; }
.eyebrow { margin: 0; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.14em; color: var(--color-primary); }
h1 { margin: 0.15rem 0; font-size: 1.7rem; }
.muted, .hint { margin: 0; color: var(--color-text-muted); font-size: 0.86rem; }
.form-grid { display: grid; gap: 1rem; }
.panel { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1.25rem; display: grid; gap: 0.85rem; }
legend { font-weight: 700; font-size: 0.96rem; padding: 0 0.35rem; }
.fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.9rem; }
label { display: grid; gap: 0.35rem; font-size: 0.82rem; font-weight: 600; }
input, select { min-height: 40px; padding: 0.5rem 0.7rem; border: 1px solid var(--color-border); border-radius: var(--radius-sm); background: var(--color-surface); color: var(--color-text); }
.checkbox-row { display: flex; align-items: center; gap: 0.55rem; align-self: end; min-height: 40px; }
.checkbox-row input { min-height: 18px; width: 18px; }
.submit-bar { display: flex; justify-content: flex-end; gap: 0.7rem; }
.btn-primary, .btn-secondary { display: inline-flex; align-items: center; min-height: 42px; padding: 0 1.1rem; border-radius: var(--radius-sm); font-weight: 650; text-decoration: none; cursor: pointer; }
.btn-primary { background: var(--color-primary); color: #fff; border: 0; }
.btn-secondary { background: var(--color-surface); color: var(--color-text); border: 1px solid var(--color-border); }
</style>
