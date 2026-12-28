<template>
  <form ref="form" class="patient-form" @submit.prevent="save">
    <div class="form-grid">
      <label>
        Nombre
        <input v-model="form.first_name" required maxlength="100" />
      </label>
      <label>
        Apellido
        <input v-model="form.last_name" required maxlength="100" />
      </label>
      <label>
        Tipo identificación
        <select v-model="form.identification_type">
          <option value="CC">CC</option>
          <option value="CE">CE</option>
          <option value="TI">TI</option>
          <option value="PA">Pasaporte</option>
        </select>
      </label>
      <label>
        Número identificación
        <input v-model="form.identification_number" required maxlength="50" />
      </label>
      <label>
        Teléfono
        <input v-model="form.phone" maxlength="30" />
      </label>
      <label>
        Email
        <input v-model="form.email" type="email" maxlength="255" />
      </label>
      <label>
        Fecha de nacimiento
        <MainDatePicker v-model="form.birth_date" name="birth_date" />
      </label>
      <label>
        Dirección
        <input v-model="form.address" maxlength="255" />
      </label>
    </div>
    <label>
      Notas administrativas
      <textarea v-model="form.administrative_notes" maxlength="5000"></textarea>
    </label>
    <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
    <button class="primary" type="submit" :disabled="saving">
      <LumiiIcon name="success" /> {{ saving ? "Guardando..." : "Guardar" }}
    </button>
  </form>
</template>

<script>
import patientApi from "api/patient/index.js";
import MainDatePicker from "@/components/MainDatePicker.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

const emptyForm = () => ({
  first_name: "",
  last_name: "",
  identification_type: "CC",
  identification_number: "",
  phone: "",
  email: "",
  address: "",
  birth_date: null,
  administrative_notes: "",
});

export default {
  name: "PatientForm",
  components: { MainDatePicker, LumiiIcon },
  props: {
    patient: { type: Object, default: null },
  },
  emits: ["saved"],
  data() {
    return {
      form: emptyForm(),
      formError: "",
      saving: false,
    };
  },
  computed: {
    editing() {
      return Boolean(this.patient);
    },
  },
  watch: {
    patient(val) {
      this.form = val ? this.mapPatient(val) : emptyForm();
      this.formError = "";
    },
  },
  created() {
    this.form = this.patient ? this.mapPatient(this.patient) : emptyForm();
  },
  methods: {
    mapPatient(p) {
      return {
        first_name: p.first_name || "",
        last_name: p.last_name || "",
        identification_type: p.identification_type || "CC",
        identification_number: p.identification_number || "",
        phone: p.phone || "",
        email: p.email || "",
        address: p.address || "",
        birth_date: p.birth_date ? String(p.birth_date).slice(0, 10) : null,
        administrative_notes: p.administrative_notes || "",
      };
    },
    async save() {
      this.formError = "";
      if (this.$el && typeof this.$el.checkValidity === "function" && !this.$el.checkValidity()) {
        this.$el.reportValidity();
        return;
      }
      const payload = { ...this.form };
      if (payload.birth_date instanceof Date) payload.birth_date = payload.birth_date.toISOString().slice(0, 10);
      this.saving = true;
      try {
        const response = this.editing
          ? await patientApi.updatePatient(this.patient.id, payload)
          : await patientApi.createPatient(payload);
        const created = response?.data?.data || response?.data || response;
        this.$emit("saved", created);
      } catch (error) {
        const errors = error.response?.data?.errors;
        this.formError = errors
          ? Object.values(errors).flat().join(" ")
          : error.userMessage || error.response?.data?.message || "No fue posible guardar el paciente.";
      } finally {
        this.saving = false;
      }
    },
  },
};
</script>

<style scoped>
.patient-form { display:grid; gap:1rem; min-width:min(720px,80vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.patient-form label { display:grid; gap:.35rem; }
.patient-form input,.patient-form select { box-sizing:border-box; width:100%; min-height:2.8rem; padding:.65rem .8rem; border:1px solid #dfe9e4; border-radius:.72rem; outline:none; background:#fbfdfc; color:#28483e; font:inherit; font-size:.82rem; }
.patient-form select { appearance:none; }
.patient-form textarea { min-height:90px; resize:vertical; box-sizing:border-box; width:100%; padding:.65rem .8rem; border:1px solid #dfe9e4; border-radius:.72rem; outline:none; background:#fbfdfc; color:#28483e; font:inherit; font-size:.82rem; }
.state.error { color:var(--color-danger-soft); padding:.65rem .85rem; border-radius:.72rem; background:#fdecec; margin:.4rem 0 0; }
.patient-form button.primary { padding:.65rem .85rem; font-size:.95rem; }
@media (max-width: 760px) {
  .patient-form { min-width:0; }
  .form-grid { grid-template-columns:1fr; }
}
</style>
