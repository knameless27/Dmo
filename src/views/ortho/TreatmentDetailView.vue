<template>
  <main class="treatment-detail-page">
    <header class="page-heading">
      <div>
        <button class="back-link" type="button" @click="$router.push('/ortho/treatments')"><LumiiIcon name="back" /> Tratamientos</button>
        <p class="eyebrow">LUMII Ortho</p>
        <h1>{{ treatment.name || "Detalle del tratamiento" }}</h1>
      </div>
      <div v-if="treatment.id" class="heading-actions">
        <span class="status-pill" :class="`status-${treatment.status}`">{{ treatmentStatusLabel(treatment.status) }}</span>
        <button v-if="canEdit" type="button" @click="openEdit"><LumiiIcon name="edit" /> Editar</button>
      </div>
    </header>

    <p v-if="feedback" class="feedback" role="status">{{ feedback }}</p>
    <p v-if="loading" class="state" role="status">Cargando tratamiento...</p>
    <p v-else-if="pageError" class="state error" role="alert">{{ pageError }}</p>

    <template v-else-if="treatment.id">
      <section v-if="alertLabels.length" class="alerts" aria-label="Alertas administrativas">
        <span v-for="alert in alertLabels" :key="alert" class="alert-chip">{{ alert }}</span>
      </section>

      <div class="detail-grid">
        <section class="panel">
          <h2>Información del tratamiento</h2>
          <dl class="facts">
            <div><dt>Paciente</dt><dd>{{ treatment.patient?.name || "Sin paciente" }}</dd></div>
            <div><dt>Profesional responsable</dt><dd>{{ treatment.professional?.name || "Sin profesional" }}</dd></div>
            <div><dt>Inicio</dt><dd>{{ formatDate(treatment.start_date) }}</dd></div>
            <div><dt>Finalización estimada</dt><dd>{{ formatDate(treatment.estimated_end_date) }}</dd></div>
            <div><dt>Finalización real</dt><dd>{{ formatDate(treatment.completed_at) }}</dd></div>
            <div><dt>Costo administrativo</dt><dd>{{ formatCurrency(treatment.cost) }}</dd></div>
          </dl>
          <p><strong>Descripción:</strong> {{ treatment.description || "Sin descripción administrativa." }}</p>
          <p><strong>Notas:</strong> {{ treatment.notes || "Sin notas." }}</p>
          <div class="status-actions">
            <button v-for="next in availableTransitions" :key="next.value" type="button" :class="{ danger: next.value === 'cancelled' }" @click="openStatus(next.value)">
              {{ next.label }}
            </button>
            <button type="button" @click="openCost">Ajustar costo</button>
          </div>
        </section>

        <section class="panel">
          <div class="section-heading">
            <div><h2>Controles</h2><p>{{ treatment.controls?.length || 0 }} registrados</p></div>
            <button class="primary" type="button" :disabled="!canScheduleControls" @click="openControlForm()">Nuevo control</button>
          </div>
          <p v-if="!canScheduleControls" class="muted">Solo los tratamientos planificados o activos admiten nuevos controles.</p>
          <p v-if="controlError" class="state error" role="alert">{{ controlError }}</p>
          <p v-if="!treatment.controls?.length" class="state">Todavía no hay controles registrados.</p>
          <div v-else class="control-list">
            <article v-for="control in treatment.controls" :key="control.id" class="control-card">
              <div>
                <strong>{{ formatDateTime(control.scheduled_at) }}</strong>
                <p>{{ control.professional?.name || "Sin profesional" }}</p>
                <p>{{ control.notes || "Sin observaciones" }}</p>
                <p v-if="control.appointment">
                  Cita #{{ control.appointment.id }} · {{ appointmentStatusLabel(control.appointment.status) }}
                </p>
                <p v-if="isOverdue(control)" class="warning">Control vencido</p>
              </div>
              <div class="control-actions">
                <span class="status-pill" :class="`status-${control.status}`">{{ controlStatusLabel(control.status) }}</span>
                <button v-if="control.status === 'scheduled'" type="button" @click="openControlForm(control)">Editar</button>
                <button v-if="control.status === 'scheduled'" type="button" @click="changeControlStatus(control, 'completed')">Completar</button>
                <button v-if="control.status === 'scheduled'" type="button" @click="openControlStatus(control, 'missed')">Marcar ausencia</button>
                <button v-if="control.status === 'scheduled'" type="button" class="danger" @click="openControlStatus(control, 'cancelled')">Cancelar</button>
                <button v-if="control.appointment_id" type="button" @click="$router.push('/ortho/agenda')">Ver en agenda</button>
              </div>
            </article>
          </div>
        </section>
      </div>

      <section class="panel history-panel">
        <h2>Historial administrativo</h2>
        <p v-if="!treatment.events?.length" class="state">No hay cambios registrados.</p>
        <ol v-else class="history-list">
          <li v-for="event in treatment.events" :key="event.id">
            <div>
              <strong>{{ eventLabel(event.event_type) }}</strong>
              <span> · {{ event.actor || "Usuario del negocio" }}</span>
              <time :datetime="event.created_at"> · {{ formatDateTime(event.created_at) }}</time>
            </div>
            <p v-if="event.reason"><strong>Motivo:</strong> {{ event.reason }}</p>
            <p v-if="event.old_values?.status || event.new_values?.status">
              Estado: {{ treatmentStatusLabel(event.old_values?.status) }} → {{ treatmentStatusLabel(event.new_values?.status) }}
            </p>
          </li>
        </ol>
      </section>
    </template>

    <MainModal :showModal="editOpen" :defaultButton="false" @close-modal="editOpen = false">
      <div class="treatment-modal">
        <h2>Editar tratamiento</h2>
        <form class="treatment-form" @submit.prevent="saveTreatment">
          <label>Profesional responsable
            <select v-model="editForm.professional_id" required>
              <option v-for="professional in professionals" :key="professional.id" :value="String(professional.id)">{{ professional.name }}</option>
            </select>
          </label>
          <label>Nombre o tipo<input v-model.trim="editForm.name" required maxlength="150" /></label>
          <label>Descripción administrativa<textarea v-model.trim="editForm.description" maxlength="10000"></textarea></label>
          <div class="form-grid">
            <label>Fecha de inicio<MainDatePicker v-model="editForm.start_date" name="start_date" required /></label>
            <label>Fecha estimada de finalización<MainDatePicker v-model="editForm.estimated_end_date" name="estimated_end_date" /></label>
          </div>
          <label>Notas administrativas<textarea v-model.trim="editForm.notes" maxlength="10000"></textarea></label>
          <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
          <div class="form-actions">
            <button type="button" @click="editOpen = false">Cancelar</button>
            <button class="primary" type="submit" :disabled="saving">{{ saving ? "Guardando..." : "Guardar cambios" }}</button>
          </div>
        </form>
      </div>
    </MainModal>

    <MainModal :showModal="controlOpen" :defaultButton="false" @close-modal="closeControlForm">
      <div class="treatment-modal">
        <h2>{{ controlEditing ? "Editar control" : "Nuevo control" }}</h2>
        <form class="treatment-form" @submit.prevent="saveControl">
          <label>Profesional responsable
          <select v-model="controlForm.professional_id" required :disabled="Boolean(controlEditing?.appointment_id)" @change="controlForm.service_id = ''">
              <option value="" disabled>Selecciona un profesional</option>
              <option v-for="professional in professionals" :key="professional.id" :value="String(professional.id)">{{ professional.name }}</option>
            </select>
          </label>
          <label>Fecha y hora<MainDatePicker v-model="controlForm.scheduled_at" name="scheduled_at" required show-time :disabled="Boolean(controlEditing?.appointment_id)" /></label>
          <p v-if="controlEditing?.appointment_id" class="muted">La fecha y el profesional de un control asociado se modifican desde Agenda.</p>
          <template v-if="!controlEditing">
            <label>Asociar cita existente
              <select v-model="controlForm.appointment_id" aria-label="Asociar cita existente" :disabled="controlForm.reserve_appointment" @change="selectAppointment">
                <option value="">Sin cita asociada</option>
                <option v-for="appointment in appointmentOptions" :key="appointment.id" :value="String(appointment.id)">
                  {{ formatDateTime(appointment.starts_at) }} · {{ appointment.professional?.name || "Profesional" }} · {{ appointment.service?.name || "Cita" }}
                </option>
              </select>
            </label>
            <label class="inline-check">
              <input v-model="controlForm.reserve_appointment" type="checkbox" @change="toggleReservation" />
              Reservar una nueva cita explícitamente
            </label>
            <label v-if="controlForm.reserve_appointment">Servicio
              <select v-model="controlForm.service_id" required>
                <option value="" disabled>Selecciona un servicio</option>
                <option v-for="service in compatibleServices" :key="service.id" :value="String(service.id)">
                  {{ service.name }} · {{ service.duration_minutes }} min
                </option>
              </select>
            </label>
          </template>
          <label>Observaciones administrativas<textarea v-model.trim="controlForm.notes" maxlength="10000"></textarea></label>
          <p v-if="appointmentOptionsError" class="state error" role="alert">{{ appointmentOptionsError }}</p>
          <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
          <div class="form-actions">
            <button type="button" @click="closeControlForm">Cancelar</button>
            <button class="primary" type="submit" :disabled="saving">{{ saving ? "Guardando..." : controlEditing ? "Guardar cambios" : "Crear control" }}</button>
          </div>
        </form>
      </div>
    </MainModal>

    <MainModal :showModal="statusOpen" :defaultButton="false" @close-modal="statusOpen = false">
      <div class="treatment-modal">
        <h2>{{ statusHeading }}</h2>
        <p>Confirma el cambio de estado. Se registrará en el historial administrativo.</p>
        <label v-if="['cancelled', 'missed'].includes(statusTarget?.value)">Motivo (opcional)
          <textarea v-model.trim="statusReason" aria-label="Motivo del cambio" maxlength="2000"></textarea>
        </label>
        <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
        <div class="form-actions">
          <button type="button" @click="statusOpen = false">Volver</button>
          <button type="button" class="danger" :disabled="saving" @click="confirmStatusAction">{{ saving ? "Guardando..." : "Confirmar" }}</button>
        </div>
      </div>
    </MainModal>

    <MainModal :showModal="costOpen" :defaultButton="false" @close-modal="costOpen = false">
      <div class="treatment-modal">
        <h2>Ajustar costo administrativo</h2>
        <form class="treatment-form" @submit.prevent="saveCost">
          <label>Nuevo costo<input v-model="costForm.cost" type="number" min="0" step="0.01" required /></label>
          <label>Motivo del ajuste<textarea v-model.trim="costForm.reason" minlength="3" maxlength="2000" required></textarea></label>
          <p v-if="formError" class="state error" role="alert">{{ formError }}</p>
          <div class="form-actions">
            <button type="button" @click="costOpen = false">Cancelar</button>
            <button class="primary" type="submit" :disabled="saving">{{ saving ? "Guardando..." : "Guardar costo" }}</button>
          </div>
        </form>
      </div>
    </MainModal>
  </main>
</template>

<script>
import { DateTime } from "luxon";
import professionalApi from "api/professional/index.js";
import serviceApi from "api/service/index.js";
import treatmentApi from "api/treatment/index.js";
import MainModal from "@/components/MainModal.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";
import { showErrorToast } from "api/errors.js";

const TIME_ZONE = "America/Bogota";
const responseItem = (response) => response?.data?.data || response?.data || {};
const responseList = (response) => {
  const data = response?.data?.data || response?.data || [];
  return Array.isArray(data) ? data : data.data || [];
};
const emptyControl = () => ({
  professional_id: "",
  scheduled_at: "",
  appointment_id: "",
  reserve_appointment: false,
  service_id: "",
  notes: "",
});

export default {
  components: { MainModal, MainDatePicker },
  data() {
    return {
      treatment: {},
      professionals: [],
      services: [],
      appointmentOptions: [],
      loading: true,
      saving: false,
      pageError: "",
      controlError: "",
      appointmentOptionsError: "",
      formError: "",
      feedback: "",
      editOpen: false,
      controlOpen: false,
      statusOpen: false,
      costOpen: false,
      editForm: {},
      controlForm: emptyControl(),
      controlEditing: null,
      statusTarget: null,
      statusReason: "",
      costForm: { cost: "", reason: "" },
    };
  },
  computed: {
    canEdit() {
      return ["planned", "active", "paused"].includes(this.treatment.status);
    },
    canScheduleControls() {
      return ["planned", "active"].includes(this.treatment.status);
    },
    availableTransitions() {
      const byStatus = {
        planned: [{ value: "active", label: "Iniciar tratamiento" }, { value: "cancelled", label: "Cancelar tratamiento" }],
        active: [{ value: "paused", label: "Pausar tratamiento" }, { value: "completed", label: "Finalizar tratamiento" }, { value: "cancelled", label: "Cancelar tratamiento" }],
        paused: [{ value: "active", label: "Reanudar tratamiento" }, { value: "completed", label: "Finalizar tratamiento" }, { value: "cancelled", label: "Cancelar tratamiento" }],
      };
      return byStatus[this.treatment.status] || [];
    },
    statusHeading() {
      return this.statusTarget?.label || "Cambiar estado";
    },
    alertLabels() {
      const alerts = this.treatment.alerts || {};
      return [
        alerts.upcoming_control ? "Control próximo" : "",
        alerts.overdue_control ? "Control vencido" : "",
        alerts.paused_treatment ? "Tratamiento pausado" : "",
        alerts.without_upcoming_control ? "Sin próximo control" : "",
      ].filter(Boolean);
    },
    compatibleServices() {
      const professionalId = Number(this.controlForm.professional_id);
      return this.services.filter((service) =>
        service.status && (service.professionals || []).some((professional) => Number(professional.id) === professionalId)
      );
    },
  },
  created() {
    this.refresh();
    this.loadOptions();
  },
  methods: {
    async refresh() {
      this.loading = true;
      this.pageError = "";
      try {
        this.treatment = responseItem(await treatmentApi.getTreatment(this.$route.params.id));
      } catch (error) {
        this.pageError = this.errorMessage(error, "No fue posible cargar el tratamiento.");
        showErrorToast(error, "No fue posible cargar el tratamiento.");
      } finally {
        this.loading = false;
      }
    },
    async loadOptions() {
      try {
        const [professionals, services] = await Promise.all([
          professionalApi.getProfessionals({ status: "true", per_page: 100 }),
          serviceApi.getServices({ status: "true", per_page: 100 }),
        ]);
        this.professionals = responseList(professionals);
        this.services = responseList(services);
      } catch (error) {
        this.controlError = this.errorMessage(error, "No fue posible cargar profesionales y servicios.");
        showErrorToast(error, "No fue posible cargar profesionales y servicios.");
      }
    },
    openEdit() {
      this.editForm = {
        professional_id: String(this.treatment.professional_id),
        name: this.treatment.name || "",
        description: this.treatment.description || "",
        start_date: this.treatment.start_date || "",
        estimated_end_date: this.treatment.estimated_end_date || "",
        notes: this.treatment.notes || "",
      };
      this.formError = "";
      this.editOpen = true;
    },
    async saveTreatment() {
      this.saving = true;
      this.formError = "";
      try {
        const payload = {
          ...this.editForm,
          professional_id: Number(this.editForm.professional_id),
          estimated_end_date: this.editForm.estimated_end_date || null,
        };
        await treatmentApi.updateTreatment(this.treatment.id, payload);
        this.editOpen = false;
        this.feedback = "Tratamiento actualizado.";
        await this.refresh();
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible actualizar el tratamiento.");
        showErrorToast(error, "No fue posible actualizar el tratamiento.");
      } finally {
        this.saving = false;
      }
    },
    openStatus(value) {
      const labels = {
        active: "Iniciar tratamiento",
        paused: "Pausar tratamiento",
        completed: "Finalizar tratamiento",
        cancelled: "Cancelar tratamiento",
      };
      this.statusTarget = { value, label: labels[value] };
      this.statusReason = "";
      this.formError = "";
      this.statusOpen = true;
    },
    async confirmStatus() {
      this.saving = true;
      this.formError = "";
      try {
        await treatmentApi.changeTreatmentStatus(
          this.treatment.id,
          this.statusTarget.value,
          this.statusReason || undefined
        );
        this.statusOpen = false;
        this.feedback = "Estado del tratamiento actualizado.";
        await this.refresh();
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible cambiar el estado.");
        showErrorToast(error, "No fue posible cambiar el estado.");
      } finally {
        this.saving = false;
      }
    },
    openCost() {
      this.costForm = { cost: String(this.treatment.cost || "0.00"), reason: "" };
      this.formError = "";
      this.costOpen = true;
    },
    async saveCost() {
      this.saving = true;
      this.formError = "";
      try {
        await treatmentApi.adjustTreatmentCost(this.treatment.id, this.costForm.cost, this.costForm.reason);
        this.costOpen = false;
        this.feedback = "Costo administrativo actualizado.";
        await this.refresh();
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible ajustar el costo.");
        showErrorToast(error, "No fue posible ajustar el costo.");
      } finally {
        this.saving = false;
      }
    },
    async openControlForm(control = null) {
      this.controlEditing = control;
      this.controlForm = control ? {
        professional_id: String(control.professional_id),
        scheduled_at: this.toLocalInput(control.scheduled_at),
        appointment_id: control.appointment_id ? String(control.appointment_id) : "",
        reserve_appointment: false,
        service_id: "",
        notes: control.notes || "",
      } : {
        ...emptyControl(),
        professional_id: String(this.treatment.professional_id || this.professionals[0]?.id || ""),
      };
      this.formError = "";
      this.appointmentOptionsError = "";
      this.controlOpen = true;
      if (!control) await this.loadAppointmentOptions();
    },
    async loadAppointmentOptions() {
      this.appointmentOptionsError = "";
      try {
        const from = DateTime.now().setZone(TIME_ZONE).toUTC().toISO();
        const to = DateTime.now().setZone(TIME_ZONE).plus({ days: 90 }).toUTC().toISO();
        this.appointmentOptions = responseList(await treatmentApi.getAppointmentOptions(this.treatment.id, { from, to }));
      } catch (error) {
        this.appointmentOptions = [];
        this.appointmentOptionsError = this.errorMessage(error, "No fue posible cargar las citas compatibles.");
        showErrorToast(error, "No fue posible cargar las citas compatibles.");
      }
    },
    toggleReservation() {
      if (this.controlForm.reserve_appointment) {
        this.controlForm.appointment_id = "";
      } else {
        this.controlForm.service_id = "";
      }
    },
    selectAppointment() {
      const selected = this.appointmentOptions.find((item) => String(item.id) === String(this.controlForm.appointment_id));
      if (!selected) return;
      this.controlForm.professional_id = String(selected.professional_id);
      this.controlForm.scheduled_at = this.toLocalInput(selected.starts_at);
    },
    closeControlForm() {
      this.controlOpen = false;
      this.controlEditing = null;
    },
    async saveControl() {
      this.saving = true;
      this.formError = "";
      const date = DateTime.fromISO(this.controlForm.scheduled_at, { zone: TIME_ZONE });
      if (!date.isValid) {
        this.formError = "Ingresa una fecha y hora válidas.";
        this.saving = false;
        return;
      }
      const payload = {
        professional_id: Number(this.controlForm.professional_id),
        scheduled_at: date.toFormat("yyyy-MM-dd'T'HH:mm:ss"),
        notes: this.controlForm.notes || null,
      };
      if (this.controlEditing) {
        if (this.controlForm.appointment_id) payload.appointment_id = Number(this.controlForm.appointment_id);
        else if (this.controlEditing.appointment_id) payload.appointment_id = null;
      } else if (this.controlForm.reserve_appointment) {
        payload.reserve_appointment = true;
        payload.service_id = Number(this.controlForm.service_id);
      } else if (this.controlForm.appointment_id) {
        payload.appointment_id = Number(this.controlForm.appointment_id);
      }
      try {
        if (this.controlEditing) {
          await treatmentApi.updateControl(this.treatment.id, this.controlEditing.id, payload);
          this.feedback = "Control actualizado.";
        } else {
          await treatmentApi.createControl(this.treatment.id, payload);
          this.feedback = "Control creado.";
        }
        this.closeControlForm();
        await this.refresh();
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible guardar el control.");
        showErrorToast(error, "No fue posible guardar el control.");
      } finally {
        this.saving = false;
      }
    },
    openControlStatus(control, status) {
      const labels = {
        cancelled: "Cancelar control",
        missed: "Marcar ausencia",
      };
      this.statusTarget = { value: status, label: labels[status], control };
      this.statusReason = "";
      this.formError = "";
      this.statusOpen = true;
    },
    async changeControlStatus(control, status) {
      if (status !== "completed") return;
      this.statusTarget = { value: status, control, label: "Completar control" };
      await this.confirmControlStatus();
    },
    async confirmControlStatus() {
      this.saving = true;
      this.formError = "";
      try {
        await treatmentApi.changeControlStatus(
          this.treatment.id,
          this.statusTarget.control.id,
          this.statusTarget.value,
          this.statusReason || undefined
        );
        this.statusOpen = false;
        this.feedback = "Estado del control actualizado.";
        await this.refresh();
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible actualizar el control.");
        showErrorToast(error, "No fue posible actualizar el control.");
      } finally {
        this.saving = false;
      }
    },
    async confirmStatusAction() {
      if (this.statusTarget?.control) return this.confirmControlStatus();
      return this.confirmStatus();
    },
    controlStatusLabel(status) {
      return ({ scheduled: "Programado", completed: "Realizado", cancelled: "Cancelado", missed: "No asistió" })[status] || status;
    },
    treatmentStatusLabel(status) {
      return ({ planned: "Planificado", active: "Activo", paused: "Pausado", completed: "Finalizado", cancelled: "Cancelado" })[status] || status || "Sin estado";
    },
    appointmentStatusLabel(status) {
      return ({ scheduled: "Programada", confirmed: "Confirmada", completed: "Completada", cancelled: "Cancelada", no_show: "No asistió" })[status] || status;
    },
    eventLabel(type) {
      return ({
        created: "Tratamiento creado",
        updated: "Tratamiento actualizado",
        status_changed: "Estado del tratamiento actualizado",
        cost_adjusted: "Costo administrativo ajustado",
        control_created: "Control creado",
        control_updated: "Control actualizado",
        control_status_changed: "Estado del control actualizado",
        appointment_schedule_synced: "Horario del control sincronizado con Agenda",
        appointment_status_synced: "Estado del control sincronizado con Agenda",
      })[type] || type;
    },
    formatDate(value) {
      if (!value) return "—";
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: TIME_ZONE }).format(new Date(`${value}T12:00:00`));
    },
    formatDateTime(value) {
      if (!value) return "—";
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: TIME_ZONE,
      }).format(new Date(value));
    },
    toLocalInput(value) {
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).toFormat("yyyy-MM-dd'T'HH:mm");
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 2 }).format(Number(value || 0));
    },
    isOverdue(control) {
      return control.status === "scheduled" && new Date(control.scheduled_at).getTime() < Date.now();
    },
    errorMessage(error, fallback) {
      const data = error.response?.data;
      return data?.errors ? Object.values(data.errors).flat().join(" ") : data?.message || fallback;
    },
  },
};
</script>

<style scoped>
.treatment-detail-page { width:100%; box-sizing:border-box; padding:2rem; color:var(--color-text); }
.page-heading,.section-heading { display:flex; justify-content:space-between; align-items:center; gap:1rem; }
.page-heading { margin-bottom:1.25rem; }
.heading-actions,.status-actions,.control-actions { display:flex; align-items:center; gap:.5rem; flex-wrap:wrap; }
.eyebrow { margin:0; color:var(--color-text-muted); text-transform:uppercase; font-size:.75rem; letter-spacing:.12em; }
h1,h2 { margin:.25rem 0 1rem; }
h2 { font-size:1.15rem; }
.back-link { padding:.2rem 0; color:var(--color-brand-300); background:none; border:0; cursor:pointer; }
.detail-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.25fr); gap:1rem; align-items:start; }
.panel { padding:1.1rem; background:var(--color-surface); border:1px solid var(--color-border); border-radius:12px; }
.facts { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:.8rem; }
.facts div { min-width:0; }
.facts dt { color:var(--color-text-muted); font-size:.85rem; }
.facts dd { margin:.2rem 0 0; font-weight:700; overflow-wrap:anywhere; }
.panel p { line-height:1.45; }
.status-pill { padding:.28rem .6rem; border-radius:999px; background:var(--color-background); font-weight:700; white-space:nowrap; }
.status-active,.status-completed { color:var(--color-success); }.status-planned,.status-scheduled { color:var(--color-info); }.status-paused,.warning { color:var(--color-warning); }.status-cancelled,.status-missed { color:var(--color-danger); }
.alerts { display:flex; flex-wrap:wrap; gap:.5rem; margin-bottom:1rem; }
.alert-chip { padding:.4rem .7rem; border:1px solid var(--color-warning); border-radius:999px; color:var(--color-text-primary); }
.control-list { display:grid; gap:.65rem; }
.control-card { display:flex; justify-content:space-between; align-items:flex-start; gap:.75rem; padding:.8rem; background:var(--color-background); border-radius:9px; }
.control-card p { margin:.3rem 0; }
.control-actions { justify-content:flex-end; max-width:48%; }
.history-panel { margin-top:1rem; }
.history-list { display:grid; gap:.8rem; padding-left:1.3rem; }
.history-list p { margin:.3rem 0; }
.history-list time { color:var(--color-text-muted); }
.state,.feedback { padding:1rem; text-align:center; background:var(--color-surface); border-radius:10px; }
.feedback { text-align:left; background:var(--color-success-soft); color:var(--color-success); }
.error { color:var(--color-error); }
.muted { color:var(--color-text-muted); }
.warning { font-weight:700; }
.primary { background:var(--color-primary); color:var(--color-text); }
.danger { background:var(--color-error) !important; color:var(--color-text-inverse) !important; }
.treatment-modal { color:var(--color-text); }
.treatment-modal label { display:grid; gap:.35rem; margin:.75rem 0; }
.treatment-modal textarea { min-height:75px; resize:vertical; }
.inline-check { display:flex !important; align-items:center; gap:.5rem !important; }
.inline-check input { width:auto; }
.treatment-form { display:grid; gap:.35rem; min-width:min(660px,82vw); }
.form-grid { display:grid; grid-template-columns:repeat(2,minmax(180px,1fr)); gap:.75rem; }
.form-actions { display:flex; justify-content:flex-end; gap:.7rem; margin-top:.75rem; }
@media (max-width:900px) { .detail-grid { grid-template-columns:1fr; } }
@media (max-width:700px) {
  .treatment-detail-page { padding:1rem; }
  .page-heading,.section-heading { align-items:flex-start; flex-direction:column; }
  .heading-actions { align-items:flex-start; }
  .facts,.form-grid { grid-template-columns:1fr; }
  .control-card { flex-direction:column; }
  .control-actions { justify-content:flex-start; max-width:none; }
  .treatment-form { min-width:0; }
}
</style>
