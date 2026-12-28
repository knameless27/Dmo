<template>
  <MainModal :show-modal="showModal" :default-button="false" @close-modal="emitClose">
    <div class="agenda-modal">
      <h2>{{ heading }}</h2>
      <form class="appointment-form" @submit.prevent="emitSubmit">
        <label v-if="formMode !== 'reschedule'">Paciente
          <MainDropdown v-model="form.patient_id" placeholder="Selecciona un paciente" :options="patientOptions" required @change="onPatientChange" />
        </label>
        <button
          ref="createPatientButton"
          type="button"
          class="btn-create-patient"
          @click="openCreatePatient"
          :disabled="saving || patientFormOpen"
        >
          <LumiiIcon name="plus" label="Crear nuevo paciente" />
          Crear nuevo paciente
        </button>
        <label>Profesional
          <MainDropdown v-model="form.professional_id" placeholder="Selecciona un profesional" :options="professionalOptions" required @change="onProfessionalChange" />
        </label>
        <label>Servicio
          <MainDropdown v-model="form.service_id" placeholder="Selecciona un servicio" :options="serviceOptions" required @change="onServiceChange" />
        </label>
        <label>Fecha
          <MainDatePicker v-model="form.date" name="form.date" required show-time @update:model-value="onDateChange" />
        </label>
        <label v-if="form.service_id">Duración (minutos)
          <input
            v-model.number="form.duration_minutes"
            type="number"
            min="1"
            max="1440"
            step="1"
            required
            aria-label="Duración en minutos"
          />
        </label>
        <label v-if="formMode === 'reschedule'">Motivo de reprogramación
          <input v-model.trim="form.reason" maxlength="1000" aria-label="Motivo de reprogramación" />
        </label>
        <label v-if="formMode !== 'reschedule'">Notas
          <textarea v-model.trim="form.notes" maxlength="5000" aria-label="Notas de la cita"></textarea>
        </label>
        <p v-if="formError" class="agenda-error" role="alert">{{ formError }}</p>
        <div class="modal-actions">
          <button type="button" @click="emitClose">Cerrar</button>
          <button class="primary" type="submit" :disabled="saving">
            {{ saving ? "Guardando..." : formMode === "reschedule" ? "Reprogramar cita" : "Guardar cita" }}
          </button>
        </div>
      </form>
    </div>
  </MainModal>

  <MainModal
    :show-modal="patientFormOpen"
    :default-button="false"
    :show-close-button="true"
    @close-modal="cancelPatientForm"
  >
    <div class="patient-modal-body">
      <h2>Nuevo paciente</h2>
      <PatientForm @saved="handlePatientSaved" />
    </div>
  </MainModal>
</template>

<script>
import { DateTime } from "luxon";
import MainModal from "@/components/MainModal.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";
import MainDropdown from "@/components/MainDropdown.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";
import PatientForm from "./PatientForm.vue";
import patientApi from "api/patient/index.js";
import appointmentApi from "api/agenda/index.js";
import { showErrorToast } from "api/errors.js";

const TIME_ZONE = "America/Bogota";
const responseList = (response) => response?.data?.data || response?.data || [];

const buildInitialForm = (mode, appointment) => {
  const now = DateTime.now().setZone(TIME_ZONE);
  const baseDate = appointment?.starts_at ?? now.toISODate() + "T09:00";
  const base = {
    patient_id: "",
    professional_id: String(appointment?.professional_id || appointment?.professional?.id || ""),
    service_id: "",
    duration_minutes: null,
    date: baseDate,
    notes: "",
    reason: "",
  };
  if (mode === "create") return base;
  if (!appointment) return base;

  return {
    patient_id: String(appointment.patient_id || appointment.patient?.id || ""),
    professional_id: String(appointment.professional_id || appointment.professional?.id || ""),
    service_id: String(appointment.service_id || appointment.service?.id || ""),
    duration_minutes: Number(appointment.duration_minutes) || null,
    date: DateTime.fromISO(appointment.starts_at, { setZone: true }).setZone(TIME_ZONE).toISO(),
    notes: appointment.notes || "",
    reason: "",
    _appointmentId: appointment.id,
  };
};

export default {
  name: "AgendaAppointmentForm",
  components: { MainModal, MainDatePicker, MainDropdown, LumiiIcon, PatientForm },
  props: {
    showModal: { type: Boolean, default: false },
    formMode: { type: String, default: "create" },
    initialAppointment: { type: Object, default: null },
    professionals: { type: Array, default: () => [] },
    services: { type: Array, default: () => [] },
  },
  emits: ["close", "submit"],
  data() {
    return {
      form: buildInitialForm(this.formMode, this.initialAppointment),
      patients: this.initialAppointment?.patient ? [this.initialAppointment.patient] : [],
      patientSearch: "",
      patientSearchLoading: false,
      patientSearchError: "",
      patientSearchTimer: null,
      patientSearchSequence: 0,
      slotsLoading: false,
      slotsRequested: false,
      slotsError: "",
      formError: "",
      saving: false,
      patientFormOpen: false,
    };
  },
  computed: {
    heading() {
      if (this.formMode === "edit") return "Editar cita";
      if (this.formMode === "reschedule") return "Reprogramar cita";
      return "Nueva cita";
    },
    patientOptions() {
      return this.patients.map((p) => ({ label: this.patientName(p), value: String(p.id) }));
    },
    professionalOptions() {
      return this.professionals.map((p) => ({ label: p.name, value: String(p.id) }));
    },
    serviceOptions() {
      return this.services.map((s) => ({ label: `${s.name} · ${s.duration_minutes} min`, value: String(s.id) }));
    },
  },
  watch: {
    showModal(val) {
      if (val) {
        this.form = buildInitialForm(this.formMode, this.initialAppointment);
        this.patients = this.initialAppointment?.patient ? [this.initialAppointment.patient] : [];
        this.patientSearch = "";
        this.formError = "";
      }
    },
  },
  methods: {
    emitClose() {
      this.$emit("close");
    },
    patientName(patient) {
      if (!patient) return "Paciente";
      if (typeof patient === "string") return patient;
      return patient.full_name || [patient.first_name, patient.last_name].filter(Boolean).join(" ") || patient.name || "Paciente";
    },
    onPatientChange() {
      // paciente seleccionado via dropdown con filtro
    },
    openCreatePatient() {
      this.patientFormOpen = true;
    },
    cancelPatientForm() {
      this.patientFormOpen = false;
      if (this.showModal) {
        this.$nextTick(() => {
          document.body.style.overflow = "hidden";
          this.$refs.createPatientButton?.focus();
        });
      }
    },
    closePatientFormAfterSave() {
      this.patientFormOpen = false;
      if (this.showModal) {
        this.$nextTick(() => {
          document.body.style.overflow = "hidden";
        });
      }
    },
    handlePatientSaved(createdPatient) {
      this.closePatientFormAfterSave();
      const exists = this.patients.some((p) => String(p.id) === String(createdPatient.id));
      if (!exists) this.patients.push(createdPatient);
      this.form.patient_id = String(createdPatient.id);
    },
    schedulePatientSearch() {
      clearTimeout(this.patientSearchTimer);
      this.patientSearchSequence += 1;
      this.patientSearchTimer = setTimeout(() => this.searchPatients(), 250);
    },
    async searchPatients() {
      const requestSequence = ++this.patientSearchSequence;
      this.patientSearchLoading = true;
      this.patientSearchError = "";
      try {
        const response = await patientApi.getPatients({
          search: this.patientSearch.trim(),
          per_page: 25,
        });
        if (requestSequence !== this.patientSearchSequence) return;
        this.patients = responseList(response);
        if (this.formMode === "edit" && this.initialAppointment?.patient &&
            !this.patients.some((p) => String(p.id) === String(this.initialAppointment.patient.id))) {
          this.patients.unshift(this.initialAppointment.patient);
        }
      } catch (error) {
        if (requestSequence === this.patientSearchSequence) {
          this.patientSearchError = error.userMessage || error.response?.data?.message || "No fue posible buscar pacientes.";
          showErrorToast(error, "No fue posible buscar pacientes.");
        }
      } finally {
        if (requestSequence === this.patientSearchSequence) this.patientSearchLoading = false;
      }
    },
    onProfessionalChange() {
      this.loadSlots(true);
    },
    onServiceChange() {
      const selectedService = this.services.find((s) => String(s.id) === String(this.form.service_id));
      this.form.duration_minutes = Number(selectedService?.duration_minutes) || null;
      this.loadSlots(true);
    },
    onDateChange() {
      this.loadSlots(true);
    },
    async loadSlots(resetSelection = false) {
      const requestSequence = ++this.slotsRequestSequence;
      if (resetSelection) this.form.slotStart = "";
      if (!this.form.professional_id || !this.form.service_id || !this.form.date) return;
      this.slotsLoading = true;
      this.slotsRequested = true;
      this.slotsError = "";
      try {
        const date = this.form.date instanceof Date ? this.form.date.toISOString().slice(0, 10) : this.form.date;
        const response = await appointmentApi.getAvailabilitySlots({
          professional_id: this.form.professional_id,
          service_id: this.form.service_id,
          date,
        });
        if (requestSequence !== this.slotsRequestSequence) return;
        this.slots = responseList(response);
      } catch (error) {
        if (requestSequence === this.slotsRequestSequence) {
          this.slotsError = error.userMessage || error.response?.data?.message || "No fue posible consultar los horarios disponibles.";
          showErrorToast(error, "No fue posible consultar los horarios disponibles.");
        }
      } finally {
        if (requestSequence === this.slotsRequestSequence) {
          this.slotsLoading = false;
        }
      }
    },
    emitSubmit() {
      const startsAt = DateTime.fromISO(this.form.date, { setZone: true }).toUTC().toISO();
      const durationMinutes = Number(this.form.duration_minutes);
      const hasDuration = Number.isFinite(durationMinutes) && durationMinutes > 0;
      const payload = {
        patient_id: this.form.patient_id,
        professional_id: this.form.professional_id,
        service_id: this.form.service_id,
        starts_at: startsAt,
        notes: this.form.notes,
      };
      if (hasDuration) payload.duration_minutes = durationMinutes;
      if (this.formMode === "reschedule") {
        payload.reason = this.form.reason || undefined;
        if (hasDuration) payload.duration_minutes = durationMinutes;
        this.$emit("submit", { mode: "reschedule", id: this.form._appointmentId, payload });
      } else if (this.formMode === "edit") {
        this.$emit("submit", { mode: "edit", id: this.form._appointmentId, payload });
      } else {
        this.$emit("submit", { mode: "create", payload });
      }
    },
  },
};
</script>

<style scoped>
.agenda-filters label,.appointment-form label,.mobile-day-heading label,.agenda-modal>label { display:grid; gap:.42rem; color:#62766f; font-size:.7rem; font-weight:700; letter-spacing:.015em; }
.agenda-filters label>span { padding-left:.1rem; }
.agenda-filters select,.appointment-form select,.appointment-form input,.appointment-form textarea,.mobile-day-heading input,.agenda-modal textarea { box-sizing:border-box; width:100%; min-height:2.8rem; padding:.65rem .8rem; border:1px solid #dfe9e4; border-radius:.72rem; outline:none; background:#fbfdfc; color:#28483e; font:inherit; font-size:.82rem; transition:border-color .15s,box-shadow .15s,background .15s; }
.agenda-filters select:focus,.appointment-form select:focus,.appointment-form input:focus,.appointment-form textarea:focus,.mobile-day-heading input:focus,.agenda-modal textarea:focus { border-color:#6cb399; background:#fff; box-shadow:0 0 0 3px #e5f4ed; }
.appointment-form textarea,.agenda-modal textarea { min-height:5rem; resize:vertical; }
.agenda-modal { width:100%; min-width:0; color:var(--agenda-ink); }
.agenda-modal h2 { margin-top:0; color:var(--agenda-ink); }
.modal-actions { display:flex; flex-wrap:wrap; gap:.6rem; justify-content:flex-end; margin-top:.5rem; }
.modal-actions button,.agenda-modal>button { padding:.65rem .85rem; font-size:.95rem; }
.appointment-form { display:grid; gap:.85rem; }
.btn-create-patient {
  padding:.65rem .85rem;
  font-size:.9rem;
  border:1px solid #dfe9e4;
  border-radius:.72rem;
  background:#fff;
  color:#28483e;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:.5rem;
}
.btn-create-patient:disabled { opacity:.62; cursor:not-allowed; }
.btn-create-patient:focus-visible { border-color:#6cb399; outline:none; box-shadow:0 0 0 3px #e5f4ed; }
.patient-modal-body { padding: 3rem 1.25rem 1.25rem; }
@media (max-width: 600px) {
  .patient-modal-body { padding: 2.75rem 1rem 1rem; }
}
</style>
