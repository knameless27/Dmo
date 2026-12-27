<template>
  <main class="agenda-page">
    <header class="agenda-heading">
      <div class="heading-copy">
        <p class="eyebrow"><span class="eyebrow-mark">✦</span> LUMII ORTHO <span class="eyebrow-divider">/</span> ORGANIZACIÓN CLÍNICA</p>
        <h1>Tu agenda, <span>en armonía.</span></h1>
        <p class="heading-subtitle">Cada encuentro importa. Ten tu día bajo control.</p>
      </div>
      <button class="primary create-appointment" type="button" @click="openCreate()"><span aria-hidden="true">＋</span> Nueva cita</button>
    </header>

    <section class="agenda-overview" aria-label="Resumen del día">
      <div class="overview-date">
        <span class="date-icon" aria-hidden="true">◷</span>
        <div><span>AGENDA DEL DÍA</span><strong>{{ formatDayHeading(selectedDate) }}</strong></div>
      </div>
      <div class="overview-stat"><strong>{{ dailyAppointments.length }}</strong><span>{{ dailyAppointments.length === 1 ? 'cita' : 'citas' }}</span></div>
      <div class="overview-stat confirmed-stat"><strong>{{ dailyAppointments.filter(item => item.status === 'confirmed').length }}</strong><span>confirmadas</span></div>
    </section>

    <section class="agenda-filters" aria-label="Filtros de agenda">
      <div class="filters-intro"><span class="filter-icon" aria-hidden="true">☷</span><div><strong>Encuentra una cita</strong><small>Filtra tu agenda por detalle</small></div></div>
      <label><span>Profesional</span>
        <MainDropdown v-model="filters.professional_id" placeholder="Todos los profesionales" :options="professionalFilterOptions" @change="filtersChanged" />
      </label>
      <label><span>Servicio</span>
        <MainDropdown v-model="filters.service_id" placeholder="Todos los servicios" :options="serviceFilterOptions" @change="filtersChanged" />
      </label>
      <label><span>Estado</span>
        <MainDropdown v-model="filters.status" placeholder="Todos los estados" :options="statusFilterOptions" @change="filtersChanged" />
      </label>
    </section>

    <p v-if="feedback" class="agenda-feedback" :class="{ 'agenda-feedback-error': feedbackError }" role="status">{{ feedback }}</p>
    <p v-if="optionsError" class="agenda-error" role="alert">{{ optionsError }}</p>

    <section class="agenda-mobile-day" aria-label="Citas del día">
      <div class="mobile-day-heading">
        <h2>{{ formatDayHeading(selectedDate) }}</h2>
        <label>Elegir día<MainDatePicker v-model="selectedDate" name="selectedDate" @update:model-value="loadDailyAppointments" /></label>
      </div>
      <StateMessage v-if="dailyLoading" kind="loading" message="Cargando citas..." />
      <StateMessage v-else-if="dailyError" kind="error" :message="dailyError" />
      <StateMessage v-else-if="dailyAppointments.length === 0" kind="empty" message="No hay citas para este día." />
      <div v-else class="daily-appointments">
        <article v-for="appointment in dailyAppointments" :key="appointment.id" class="daily-card" :data-appointment-id="appointment.id">
          <button type="button" class="daily-card-main" @click="openDetail(appointment)">
            <time>{{ formatTime(appointment.starts_at) }}–{{ formatTime(appointment.ends_at) }}</time>
            <strong>{{ patientName(appointment.patient) }}</strong>
            <span>{{ relationName(appointment.service) }} · {{ relationName(appointment.professional) }}</span>
          </button>
          <span class="status-pill" :class="`status-${appointment.status}`">{{ statusLabel(appointment.status) }}</span>
          <button
            v-if="['scheduled', 'confirmed'].includes(appointment.status)"
            type="button"
            class="quiet-action"
            @click="openReschedule(appointment)"
          >
            Reprogramar
          </button>
        </article>
      </div>
    </section>

    <p v-if="calendarError" class="agenda-error calendar-error" role="alert">{{ calendarError }}</p>
    <section class="calendar-panel" aria-label="Calendario de citas">
      <FullCalendar ref="calendar" :options="calendarOptions" />
    </section>

    <AgendaAppointmentForm
      :show-modal="formOpen"
      :form-mode="formMode"
      :initial-appointment="editingAppointment"
      :professionals="professionals"
      :services="services"
      @close="closeForm"
      @submit="handleAppointmentSubmit"
    />

    <AgendaAppointmentDetail
      :show-modal="detailOpen"
      :detail="detail"
      :loading="detailLoading"
      :error="detailError"
      :patients="patients"
      :professionals="professionals"
      :services="services"
      @close="detailOpen = false"
      @edit="handleDetailEdit"
      @reschedule="handleDetailReschedule"
      @status="updateStatus"
      @cancel="openCancel"
    />

    <AgendaCancelAppointment
      :show-modal="cancelOpen"
      :cancel-reason="cancelReason"
      :cancel-error="cancelError"
      :saving="saving"
      @close="cancelOpen = false"
      @confirm="cancelAppointment"
      @update:cancel-reason="cancelReason = $event"
    />
  </main>
</template>

<script>
import FullCalendar from "@fullcalendar/vue3";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import luxonPlugin from "@fullcalendar/luxon3";
import esLocale from "@fullcalendar/core/locales/es";
import { DateTime } from "luxon";
import appointmentApi from "api/agenda/index.js";
import businessApi from "api/business/index.js";
import professionalApi from "api/professional/index.js";
import serviceApi from "api/service/index.js";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import AgendaAppointmentForm from "@/views/ortho/components/AgendaAppointmentForm.vue";
import AgendaAppointmentDetail from "@/views/ortho/components/AgendaAppointmentDetail.vue";
import AgendaCancelAppointment from "@/views/ortho/components/AgendaCancelAppointment.vue";
import MainDropdown from "@/components/MainDropdown.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";

const TIME_ZONE = "America/Bogota";
const responseList = (response) => response?.data?.data || response?.data || [];
const responseItem = (response) => response?.data?.data || response?.data || response || {};

export default {
  name: "AgendaView",
  components: {
    FullCalendar,
    StateMessage,
    MainDatePicker,
    MainDropdown,
    AgendaAppointmentForm,
    AgendaAppointmentDetail,
    AgendaCancelAppointment,
  },
  data() {
    return {
      appointments: [],
      dailyAppointments: [],
      patients: [],
      professionals: [],
      services: [],
      filters: { professional_id: "", service_id: "", status: "" },
      selectedDate: DateTime.now().setZone(TIME_ZONE).toISODate(),
      businessHours: null,
      loading: false,
      dailyLoading: false,
      dailyError: "",
      calendarError: "",
      optionsError: "",
      formOpen: false,
      detailOpen: false,
      cancelOpen: false,
      detailLoading: false,
      detailError: "",
      saving: false,
      formMode: "create",
      editingAppointment: null,
      detail: {},
      cancelReason: "",
      cancelError: "",
      feedback: "",
      feedbackError: false,
      feedbackTimer: null,
    };
  },
  computed: {
    calendarOptions() {
      const dayKey = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][new Date(this.selectedDate).getDay()];
      const dayHours = this.businessHours?.[dayKey] || null;
      const slotMinTime = (dayHours && dayHours.enabled && dayHours.open) ? dayHours.open : "06:00:00";
      const slotMaxTime = (dayHours && dayHours.enabled && dayHours.close) ? dayHours.close : "22:00:00";
      const weekdayNames = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
      const businessHours = this.businessHours ? Object.entries(this.businessHours)
        .filter(([, h]) => h.enabled && h.open && h.close)
        .map(([day, h]) => ({
          daysOfWeek: [weekdayNames.indexOf(day)],
          startTime: h.open,
          endTime: h.close,
        })) : [];
      return {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin, luxonPlugin],
        timeZone: TIME_ZONE,
        locale: esLocale,
        initialView: "timeGridWeek",
        headerToolbar: {
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        },
        buttonText: { today: "Hoy", month: "Mes", week: "Semana", day: "Día" },
        slotLabelFormat: { hour: "numeric", minute: "2-digit", hour12: true },
        eventTimeFormat: { hour: "numeric", minute: "2-digit", hour12: true },
        allDaySlot: false,
        slotMinTime,
        slotMaxTime,
        businessHours,
        height: "100%",
        nowIndicator: true,
        navLinks: true,
        editable: true,
        eventDurationEditable: false,
        events: this.fetchCalendarEvents,
        eventContent: ({ event }) => this.calendarEventContent(event),
        eventDidMount: ({ el, event }) => {
          el.dataset.appointmentId = event.id;
          el.setAttribute("aria-label", event.title);
          el.title = event.title;
          const durationMinutes = event.end && event.start ? (event.end - event.start) / 60000 : 0;
          el.classList.toggle("event-compact", durationMinutes <= 30 || el.getBoundingClientRect().width < 150);
        },
        dateClick: this.calendarDateClick,
        eventClick: ({ event }) => this.openDetail(event.extendedProps.appointment),
        eventDrop: this.calendarEventDrop,
        eventClassNames: ({ event }) => [`status-${event.extendedProps.appointment?.status || "scheduled"}`],
      };
    },
    professionalFilterOptions() {
      return [{ label: "Todos los profesionales", value: "" }, ...this.professionals.map((p) => ({ label: p.name, value: String(p.id) }))];
    },
    serviceFilterOptions() {
      return [{ label: "Todos los servicios", value: "" }, ...this.services.map((s) => ({ label: s.name, value: String(s.id) }))];
    },
    statusFilterOptions() {
      return [
        { label: "Todos los estados", value: "" },
        { label: "Programada", value: "scheduled" },
        { label: "Confirmada", value: "confirmed" },
        { label: "Completada", value: "completed" },
        { label: "Cancelada", value: "cancelled" },
        { label: "No asistió", value: "no_show" },
      ];
    },
  },
  created() {
    this.loadOptions();
    this.loadBusinessSettings();
    this.loadDailyAppointments();
  },
  beforeUnmount() {
    clearTimeout(this.feedbackTimer);
  },
  methods: {
    async loadOptions() {
      this.optionsError = "";
      try {
        const [professionalResponse, serviceResponse] = await Promise.all([
          professionalApi.getProfessionals({ per_page: 100 }),
          serviceApi.getServices({ per_page: 100 }),
        ]);
        this.professionals = responseList(professionalResponse);
        this.services = responseList(serviceResponse);
      } catch (error) {
        this.optionsError = error.userMessage || error.response?.data?.message || "No fue posible cargar profesionales y servicios.";
        showErrorToast(error, "No fue posible cargar profesionales y servicios.");
      }
    },
    async loadBusinessSettings() {
      try {
        const response = await businessApi.list();
        const businesses = response.data?.data || response.data || [];
        const businessId = localStorage.getItem("active_business_id");
        const business = businesses.find(item => String(item.id) === String(businessId)) || businesses[0];
        if (business) {
          this.businessHours = business.business_hours || null;
          this.selectedDate = DateTime.now().setZone(business.timezone || TIME_ZONE).toISODate();
        }
      } catch (error) {
        this.businessHours = null;
      }
    },
    queryFilters() {
      return {
        professional_id: this.filters.professional_id,
        service_id: this.filters.service_id,
        status: this.filters.status,
      };
    },
    async fetchCalendarEvents(info, successCallback, failureCallback) {
      this.calendarError = "";
      try {
        const response = await appointmentApi.getAppointments({
          start: info.start.toISOString(),
          end: info.end.toISOString(),
          ...this.queryFilters(),
        });
        this.appointments = responseList(response);
        successCallback(this.appointments.map((appointment) => {
          const title = [
            this.patientFullName(appointment.patient),
            `${this.formatTime(appointment.starts_at)}–${this.formatTime(appointment.ends_at)}`,
            this.relationName(appointment.service),
          ].join(" · ");
          return {
            id: String(appointment.id),
            title,
            start: appointment.starts_at,
            end: appointment.ends_at,
            editable: ["scheduled", "confirmed"].includes(appointment.status),
            extendedProps: { appointment },
          };
        }));
      } catch (error) {
        this.calendarError = error.userMessage || error.response?.data?.message || "No fue posible cargar las citas del calendario.";
        showErrorToast(error, "No fue posible cargar las citas del calendario.");
        failureCallback(error);
      }
    },
    async loadDailyAppointments() {
      this.dailyLoading = true;
      this.dailyError = "";
      try {
        const day = DateTime.fromISO(this.selectedDate, { zone: TIME_ZONE });
        const response = await appointmentApi.getAppointments({
          start: day.startOf("day").toUTC().toISO(),
          end: day.plus({ days: 1 }).startOf("day").toUTC().toISO(),
          ...this.queryFilters(),
        });
        this.dailyAppointments = responseList(response);
      } catch (error) {
        this.dailyError = error.userMessage || error.response?.data?.message || "No fue posible cargar las citas de este día.";
        showErrorToast(error, "No fue posible cargar las citas de este día.");
      } finally {
        this.dailyLoading = false;
      }
    },
    filtersChanged() {
      this.$refs.calendar?.getApi().refetchEvents();
      this.loadDailyAppointments();
    },
    calendarDateClick(info) {
      const clicked = DateTime.fromISO(info.dateStr, { zone: TIME_ZONE });
      const dayKey = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][clicked.weekday % 7];
      const dayHours = this.businessHours?.[dayKey] || null;
      if (!dayHours || !dayHours.enabled || !dayHours.open || !dayHours.close) return;
      const clickedTime = clicked.toFormat("HH:mm");
      if (clickedTime < dayHours.open || clickedTime >= dayHours.close) return;
      this.openCreate(clicked.toISODate());
    },
    async calendarEventDrop(info) {
      const appointment = info.event.extendedProps.appointment;
      const startsAt = DateTime.fromJSDate(info.event.start, { zone: TIME_ZONE }).toUTC().toISO();
      const duration = info.event.end
        ? DateTime.fromJSDate(info.event.end, { zone: TIME_ZONE }).diff(DateTime.fromJSDate(info.event.start, { zone: TIME_ZONE }), "minutes").minutes
        : appointment.duration_minutes;
      try {
        await appointmentApi.rescheduleAppointment(appointment.id, {
          starts_at: startsAt,
          duration_minutes: Math.round(duration),
        });
        this.showFeedback("La cita fue reprogramada.");
        this.reloadAppointments();
      } catch (error) {
        info.revert();
        this.showFeedback(this.errorMessage(error, "No fue posible reprogramar la cita."), true);
        showErrorToast(error, "No fue posible reprogramar la cita.");
      }
    },
    openCreate(date = this.selectedDate) {
      this.formMode = "create";
      const dayKey = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][new Date(date).getDay()];
      const dayHours = this.businessHours?.[dayKey] || null;
      const openTime = (dayHours && dayHours.enabled && dayHours.open) ? dayHours.open : "09:00";
      const dateStr = typeof date === "string" ? date : date.toISODate();
      this.editingAppointment = { starts_at: `${dateStr}T${openTime}` };
      this.formOpen = true;
    },
    async openEdit(appointment) {
      this.detailOpen = false;
      this.formMode = "edit";
      this.editingAppointment = appointment;
      this.formOpen = true;
    },
    async openReschedule(appointment) {
      this.detailOpen = false;
      this.formMode = "reschedule";
      this.editingAppointment = appointment;
      this.formOpen = true;
    },
    closeForm() {
      this.formOpen = false;
      this.editingAppointment = null;
    },
    async handleAppointmentSubmit(result) {
      this.saving = true;
      try {
        if (result.mode === "reschedule") {
          await appointmentApi.rescheduleAppointment(result.id, result.payload);
        } else if (result.mode === "edit") {
          await appointmentApi.updateAppointment(result.id, result.payload);
        } else {
          await appointmentApi.createAppointment(result.payload);
        }
        this.closeForm();
        this.showFeedback(result.mode === "reschedule" ? "Cita reprogramada correctamente." : result.mode === "edit" ? "Cambios guardados." : "Cita creada correctamente.");
        await this.reloadAppointments();
      } catch (error) {
        this.showFeedback(this.errorMessage(error, "No fue posible guardar la cita."), true);
        showErrorToast(error, "No fue posible guardar la cita.");
      } finally {
        this.saving = false;
      }
    },
    async openDetail(appointment) {
      this.detailOpen = true;
      this.detailLoading = true;
      this.detailError = "";
      this.detail = appointment || {};
      try {
        const response = await appointmentApi.getAppointment(appointment.id);
        this.detail = responseItem(response);
      } catch (error) {
        this.detailError = this.errorMessage(error, "No fue posible cargar el detalle de la cita.");
        showErrorToast(error, "No fue posible cargar el detalle de la cita.");
      } finally {
        this.detailLoading = false;
      }
    },
    handleDetailEdit(appointment) {
      this.detailOpen = false;
      this.openEdit(appointment);
    },
    handleDetailReschedule(appointment) {
      this.detailOpen = false;
      this.openReschedule(appointment);
    },
    async updateStatus(status) {
      this.saving = true;
      try {
        await appointmentApi.changeAppointmentStatus(this.detail.id, status);
        this.detail = responseItem(await appointmentApi.getAppointment(this.detail.id));
        this.showFeedback(`Estado actualizado: ${this.statusLabel(status).toLowerCase()}.`);
        await this.reloadAppointments();
      } catch (error) {
        this.showFeedback(this.errorMessage(error, "No fue posible actualizar el estado."), true);
        showErrorToast(error, "No fue posible actualizar el estado.");
      } finally {
        this.saving = false;
      }
    },
    openCancel() {
      this.cancelReason = "";
      this.cancelError = "";
      this.cancelOpen = true;
    },
    async cancelAppointment(reason) {
      this.saving = true;
      this.cancelError = "";
      try {
        await appointmentApi.cancelAppointment(this.detail.id, reason);
        this.detail = responseItem(await appointmentApi.getAppointment(this.detail.id));
        this.cancelOpen = false;
        this.showFeedback("La cita fue cancelada.");
        await this.reloadAppointments();
      } catch (error) {
        this.cancelError = this.errorMessage(error, "No fue posible cancelar la cita.");
        showErrorToast(error, "No fue posible cancelar la cita.");
      } finally {
        this.saving = false;
      }
    },
    async reloadAppointments() {
      this.$refs.calendar?.getApi().refetchEvents();
      await this.loadDailyAppointments();
    },
    showFeedback(message, isError = false) {
      clearTimeout(this.feedbackTimer);
      this.feedback = message;
      this.feedbackError = isError;
      this.feedbackTimer = setTimeout(() => { this.feedback = ""; }, 6000);
    },
    errorMessage(error, fallback) {
      const data = error.response?.data;
      if (data?.errors) return Object.values(data.errors).flat().join(" ");
      return data?.message || fallback;
    },
    relationName(relation) {
      if (!relation) return "Sin asignar";
      if (typeof relation === "string") return relation;
      return relation.name || relation.full_name || [relation.first_name, relation.last_name].filter(Boolean).join(" ") || "Sin asignar";
    },
    patientFullName(patient) {
      if (!patient) return "Paciente";
      if (typeof patient === "string") return patient;
      return patient.full_name || [patient.first_name, patient.last_name].filter(Boolean).join(" ") || patient.name || "Paciente";
    },
    calendarEventContent(event) {
      const appointment = event.extendedProps.appointment || {};
      const content = document.createElement("div");
      content.className = "appointment-event-content";
      const name = document.createElement("strong");
      name.className = "appointment-event-name";
      name.textContent = this.patientFullName(appointment.patient);

      const details = document.createElement("div");
      details.className = "appointment-event-details";
      const time = document.createElement("span");
      time.textContent = `${this.formatTime(appointment.starts_at)}–${this.formatTime(appointment.ends_at)}`;
      const service = document.createElement("span");
      service.textContent = this.relationName(appointment.service);
      details.append(time, service);
      content.append(name, details);
      return { domNodes: [content] };
    },
    patientName(patient) {
      return this.relationName(patient) || "Paciente";
    },
    formatTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).setLocale("es-CO").toFormat("h:mm a");
    },
    formatDateTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).setLocale("es-CO").toFormat("dd/LL/yyyy h:mm a");
    },
    formatDayHeading(value) {
      return DateTime.fromISO(value, { zone: TIME_ZONE }).setLocale("es").toFormat("cccc, d 'de' LLLL");
    },
    statusLabel(status) {
      return ({
        scheduled: "Programada",
        confirmed: "Confirmada",
        completed: "Completada",
        cancelled: "Cancelada",
        no_show: "No asistió",
      })[status] || status || "Sin estado";
    },
    eventLabel(type) {
      return ({
        create: "Cita creada",
        edit: "Datos de la cita actualizados",
        professional: "Profesional modificado",
        time: "Horario modificado",
        status: "Estado actualizado",
        cancel: "Cita cancelada",
        completion: "Cita completada",
        no_show: "Paciente ausente",
        reschedule: "Cita reprogramada",
      })[type] || "Cita actualizada";
    },
    eventChanges(event) {
      const previous = event.old_values || {};
      const next = event.new_values || {};
      const changes = [];
      const value = (key, formatter = (item) => item ?? "Sin asignar") =>
        `${formatter(previous[key])} → ${formatter(next[key])}`;
      const changed = (key) => previous[key] !== next[key];

      if (!event.old_values) {
        changes.push(`Paciente: ${this.resourceLabel("patient", next.patient_id)}`);
        changes.push(`Profesional: ${this.resourceLabel("professional", next.professional_id)}`);
        changes.push(`Servicio: ${this.resourceLabel("service", next.service_id)}`);
        if (next.starts_at) changes.push(`Horario: ${this.formatDateTime(next.starts_at)}–${this.formatTime(next.ends_at)}`);
        if (next.status) changes.push(`Estado: ${this.statusLabel(next.status)}`);
        return changes;
      }

      if (changed("patient_id")) changes.push(`Paciente: ${value("patient_id", (id) => this.resourceLabel("patient", id))}`);
      if (changed("professional_id")) changes.push(`Profesional: ${value("professional_id", (id) => this.resourceLabel("professional", id))}`);
      if (changed("service_id")) changes.push(`Servicio: ${value("service_id", (id) => this.resourceLabel("service", id))}`);
      if (changed("starts_at") || changed("ends_at")) {
        const interval = (start, end) => start ? `${this.formatDateTime(start)}–${this.formatTime(end)}` : "Sin horario";
        changes.push(`Horario: ${interval(previous.starts_at, previous.ends_at)} → ${interval(next.starts_at, next.ends_at)}`);
      }
      if (changed("status")) changes.push(`Estado: ${this.statusLabel(previous.status)} → ${this.statusLabel(next.status)}`);
      if (changed("notes")) changes.push("Notas administrativas actualizadas");
      return changes;
    },
    resourceLabel(type, id) {
      if (!id) return "Sin asignar";
      const current = this.detail[type];
      if (current && String(current.id) === String(id)) return this.relationName(current);
      const collection = type === "patient" ? this.patients : type === "professional" ? this.professionals : this.services;
      const match = collection.find((item) => String(item.id) === String(id));
      return match ? this.relationName(match) : `ID ${id}`;
    },
  },
};
</script>

<style scoped>
.agenda-page {
  --agenda-ink: #18332e;
  --agenda-muted: #71827e;
  --agenda-line: #e5eeea;
  --agenda-green: #197a62;
  --agenda-green-dark: #125c4c;
  --agenda-mint: #eaf5f0;
  width: min(1440px, 100%);
  box-sizing: border-box;
  margin: 0 auto;
  padding: clamp(1.35rem, 3vw, 2.75rem) clamp(1rem, 3.5vw, 3.25rem) 3rem;
  display: grid;
  gap: 1.2rem;
  color: var(--agenda-ink);
}
.agenda-heading { display:flex; align-items:center; justify-content:space-between; gap:1.5rem; padding: .2rem .15rem .5rem; }
.heading-copy { min-width:0; }
.eyebrow { display:flex; align-items:center; gap:.45rem; margin:0 0 .8rem; color:#6b8880; font-size:.68rem; font-weight:800; letter-spacing:.15em; }
.eyebrow-mark { display:grid; place-items:center; width:1.35rem; height:1.35rem; border-radius:.45rem; color:#fff; background:var(--agenda-green); font-size:.75rem; letter-spacing:0; }
.eyebrow-divider { color:#b8c8c1; }
.agenda-heading h1 { margin:0; color:var(--agenda-ink); font-size:clamp(2rem, 4vw, 3.35rem); font-weight:680; line-height:1.06; letter-spacing:-.055em; }
.agenda-heading h1 span { color:var(--agenda-green); }
.heading-subtitle { margin:.75rem 0 0; color:var(--agenda-muted); font-size:1rem; line-height:1.5; }
.primary { display:inline-flex; align-items:center; justify-content:center; gap:.55rem; min-height:3.2rem; padding:.8rem 1.25rem; border:1px solid var(--agenda-green); border-radius:.9rem; background:var(--agenda-green); color:#fff; font-size:.94rem; font-weight:700; box-shadow:0 8px 18px #197a6226; cursor:pointer; transition:transform .18s, background .18s, box-shadow .18s; }
.primary:hover { transform:translateY(-2px); background:var(--agenda-green-dark); box-shadow:0 11px 22px #197a6233; }
.create-appointment>span { font-size:1.35rem; font-weight:400; line-height:.7; }
.agenda-overview { position:relative; overflow:hidden; display:flex; align-items:center; gap:clamp(1rem,3vw,2.75rem); min-height:6.4rem; padding:1.1rem 1.5rem; border:1px solid #d9ebe2; border-radius:1.2rem; background:linear-gradient(112deg,#eaf6f0 0%,#f5faf7 54%,#eff8f5 100%); }
.agenda-overview::after { content:""; position:absolute; right:14%; top:-5.8rem; width:13rem; height:13rem; border:1px solid #d7eae1; border-radius:50%; box-shadow:0 0 0 1.35rem #e3f1e9,0 0 0 2.7rem #eaf5ef; opacity:.75; pointer-events:none; }
.overview-date { display:flex; align-items:center; gap:.9rem; min-width:15.5rem; z-index:1; }
.date-icon { display:grid; place-items:center; width:3rem; height:3rem; border:1px solid #d0e6da; border-radius:1rem; background:#fff; color:var(--agenda-green); font-size:1.55rem; box-shadow:0 4px 10px #174b390a; }
.overview-date div,.overview-stat { display:flex; flex-direction:column; gap:.25rem; }
.overview-date div>span { color:#729087; font-size:.62rem; font-weight:800; letter-spacing:.13em; }
.overview-date strong { color:#21473d; font-size:1.05rem; font-weight:700; text-transform:capitalize; }
.overview-stat { min-width:7rem; padding-left:1.25rem; border-left:1px solid #cfe2d8; z-index:1; }
.overview-stat strong { color:#1e5848; font-size:1.65rem; font-weight:720; line-height:1; letter-spacing:-.04em; }
.overview-stat>span:last-child { color:#6f8780; font-size:.76rem; }
.confirmed-stat { position:relative; padding-left:1.45rem; }
.stat-dot { position:absolute; left:.3rem; top:.22rem; width:.48rem; height:.48rem; border-radius:50%; background:#3ca77e; box-shadow:0 0 0 4px #d8eee2; }
.agenda-filters { display:grid; grid-template-columns:minmax(11rem,1.05fr) repeat(3,minmax(9rem,1fr)); align-items:end; gap:.8rem; padding:1rem 1.15rem; border:1px solid var(--agenda-line); border-radius:1rem; background:#fff; box-shadow:0 8px 24px #18332e08; }
.filters-intro { display:flex; align-items:center; gap:.7rem; min-height:3.1rem; }
.filter-icon { display:grid; place-items:center; width:2.45rem; height:2.45rem; border-radius:.8rem; background:#eef6f2; color:var(--agenda-green); font-size:1.25rem; }
.filters-intro strong,.filters-intro small { display:block; }
.filters-intro strong { color:#26473e; font-size:.86rem; }
.filters-intro small { margin-top:.2rem; color:#8a9a95; font-size:.7rem; }
.agenda-mobile-day { display:none; }
.calendar-panel { min-width:0; padding:1rem 1.1rem 1.2rem; overflow:hidden; border:1px solid var(--agenda-line); border-radius:1.2rem; background:#fff; color:var(--agenda-ink); box-shadow:0 12px 32px #18332e0d; }
.agenda-feedback,.agenda-state,.agenda-error { margin:0; padding:.8rem 1rem; border:1px solid #d8ebe3; border-radius:.75rem; background:#eef8f3; color:#276b55; }
.agenda-feedback-error,.agenda-error { border-color:#f1d8d8; background:#fff2f1; color:#a94343; }
.calendar-error { margin-bottom:0; }
:deep(.fc) { --fc-border-color:#e8efeb; --fc-page-bg-color:#fff; --fc-neutral-bg-color:#f8fbf9; --fc-today-bg-color:#f1f8f4; --fc-now-indicator-color:#dc765d; color:#354f47; font-family:inherit; font-size:.82rem; }
:deep(.fc .fc-toolbar) { gap:.8rem; padding:.35rem .2rem 1rem; }
:deep(.fc .fc-toolbar-title) { color:#21473d; font-size:1.2rem; font-weight:700; letter-spacing:-.025em; }
:deep(.fc .fc-button) { box-shadow:none!important; text-transform:none; }
:deep(.fc .fc-button-primary) { border:1px solid #dce9e2; border-radius:.6rem; background:#fff; color:#4c6b5f; font-size:.76rem; font-weight:650; transition:all .15s; }
:deep(.fc .fc-button-primary:hover) { border-color:#a9d1be; background:#f1f8f4; color:#17674f; }
:deep(.fc .fc-button-primary:focus) { box-shadow:0 0 0 3px #e5f4ed!important; }
:deep(.fc .fc-button-primary:disabled) { border-color:#e7eeea; background:#edf5f0; color:#477b65; opacity:1; }
:deep(.fc .fc-button-primary:not(:disabled).fc-button-active) { border-color:#197a62; background:#197a62; color:#fff; }
:deep(.fc .fc-today-button) { padding-inline:.85rem; }
:deep(.fc .fc-col-header-cell) { background:#f8fbf9; }
:deep(.fc .fc-col-header-cell-cushion) { padding:.75rem .4rem; color:#70867d; font-size:.72rem; font-weight:700; text-decoration:none; text-transform:uppercase; letter-spacing:.05em; }
:deep(.fc .fc-timegrid-axis-cushion),:deep(.fc .fc-timegrid-slot-label-cushion) { color:#91a099; font-size:.68rem; }
:deep(.fc .fc-timegrid-slot) { height:2.55rem; }
:deep(.fc .fc-timegrid-now-indicator-line) { border-width:2px; }
:deep(.fc .fc-timegrid-now-indicator-arrow) { border-color:#dc765d; }
:deep(.fc .fc-day-today .fc-col-header-cell-cushion) { color:#16745a; }
:deep(.fc .fc-daygrid-day-number) { padding:.55rem .65rem; color:#60766d; font-size:.76rem; text-decoration:none; }
:deep(.fc .fc-daygrid-day.fc-day-today .fc-daygrid-day-number) { display:grid; place-items:center; min-width:1.8rem; min-height:1.8rem; border-radius:50%; background:#197a62; color:#fff; font-weight:700; }
:deep(.fc .fc-event) { box-sizing:border-box; min-width:0; overflow:hidden; border:0; border-left:4px solid #5881ca; border-radius:.65rem; padding:6px 8px; color:#315a99; font-size:.82rem; font-weight:600; cursor:pointer; box-shadow:0 3px 9px #203e6318; }
:deep(.fc .fc-event.status-scheduled) { border-left-color:#6685cd; background:#edf2ff; color:#405d9b; }
:deep(.fc .fc-event.status-confirmed) { border-left-color:#38a579; background:#e9f7ef; color:#287552; }
:deep(.fc .fc-event.status-completed) { border-left-color:#6194cd; background:#eaf3ff; color:#3c669b; }
:deep(.fc .fc-event.status-cancelled) { border-left-color:#d47770; background:#fff0ee; color:#a6534d; }
:deep(.fc .fc-event.status-no_show) { border-left-color:#d59a3d; background:#fff5e3; color:#976720; }
:deep(.fc .fc-event-main),:deep(.fc .fc-event-main_frame) { min-width:0; overflow:hidden; color:inherit; }
:deep(.fc .appointment-event-content) { display:grid; gap:3px; min-width:0; overflow:hidden; font-size:.78rem; line-height:1.16; white-space:normal; }
:deep(.fc .appointment-event-name) { display:block; min-width:0; font-size:.84rem; font-weight:750; overflow-wrap:anywhere; }
:deep(.fc .appointment-event-details) { display:flex; flex-wrap:wrap; align-items:baseline; gap:0 .35rem; min-width:0; font-size:.74rem; line-height:1.16; overflow-wrap:anywhere; }
:deep(.fc .appointment-event-details span + span)::before { content:"·"; margin-right:.22rem; opacity:.65; }
:deep(.fc .fc-event.event-compact) { padding:3px 5px; border-left-width:3px; }
:deep(.fc .fc-event.event-compact .appointment-event-content) { gap:1px; font-size:.67rem; line-height:1.08; }
:deep(.fc .fc-event.event-compact .appointment-event-name) { font-size:.7rem; }
:deep(.fc .fc-event.event-compact .appointment-event-details) { gap:0 .22rem; font-size:.62rem; line-height:1.08; }
:deep(.fc .fc-daygrid-day-frame) { min-height:6.5rem; }
:deep(.fc .fc-list) { border-color:#e7efea; }
:deep(.fc .fc-list-day-cushion) { background:#f5faf7; }
:deep(.fc .fc-list-event:hover td) { background:#f4faf6; }
@media (max-width:900px) {
  .agenda-overview { gap:1.2rem; padding-inline:1rem; }
  .overview-date { min-width:13rem; }
  .agenda-filters { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .filters-intro { grid-column:1/-1; min-height:auto; }
}
@media (max-width:700px) {
  .agenda-page { gap:.9rem; padding:1.25rem .85rem 2rem; }
  .agenda-heading { align-items:flex-start; gap:.8rem; }
  .eyebrow { margin-bottom:.55rem; font-size:.56rem; letter-spacing:.11em; }
  .eyebrow-mark { width:1.2rem; height:1.2rem; }
  .agenda-heading h1 { max-width:14rem; font-size:clamp(1.75rem,8vw,2.3rem); }
  .heading-subtitle { max-width:16rem; margin-top:.5rem; font-size:.83rem; }
  .create-appointment { flex:none; min-height:2.8rem; padding:.65rem .78rem; border-radius:.75rem; font-size:.78rem; }
  .create-appointment>span { font-size:1.1rem; }
  .agenda-overview { min-height:5.4rem; gap:.8rem; padding:.8rem .9rem; border-radius:1rem; }
  .agenda-overview::after { right:-3.5rem; opacity:.5; }
  .overview-date { min-width:0; flex:1; gap:.6rem; }
  .date-icon { width:2.5rem; height:2.5rem; border-radius:.8rem; font-size:1.25rem; }
  .overview-date div>span { font-size:.52rem; }
  .overview-date strong { max-width:9rem; font-size:.86rem; }
  .overview-stat { min-width:4.3rem; padding-left:.75rem; }
  .overview-stat strong { font-size:1.35rem; }
  .overview-stat>span:last-child { font-size:.63rem; }
  .confirmed-stat { display:none; }
  .agenda-filters { grid-template-columns:1fr; gap:.65rem; padding:.85rem; }
  .filters-intro { grid-column:auto; }
  .agenda-filters label { gap:.3rem; }
  .agenda-filters select { min-height:2.65rem; }
  .agenda-mobile-day { display:block; padding:1rem; border:1px solid var(--agenda-line); border-radius:1rem; background:#fff; box-shadow:0 10px 24px #18332e0a; }
  .mobile-day-heading { display:flex; align-items:flex-start; flex-direction:row; }
  .mobile-day-heading h2 { margin:.2rem 0 0; color:#21473d; font-size:1rem; text-transform:capitalize; }
  .mobile-day-heading label { display:grid; gap:.25rem; font-size:.61rem; }
  .mobile-day-heading input { width:9.1rem; min-height:2.35rem; padding:.45rem; font-size:.75rem; }
  .daily-appointments { display:grid; gap:.65rem; margin-top:.9rem; }
  .daily-card { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:.55rem; padding:.85rem; border:1px solid #e6eee9; border-left:3px solid #62ac8a; border-radius:.8rem; background:#fbfdfc; }
  .daily-card-main { display:grid; justify-items:start; gap:.2rem; padding:0; border:0; background:transparent; color:var(--agenda-ink); text-align:left; font-size:.86rem; cursor:pointer; }
  .daily-card-main time { color:var(--agenda-green); font-size:.75rem; font-weight:800; }
  .daily-card-main strong { font-size:.88rem; }
  .daily-card-main span { color:#81918b; font-size:.7rem; }
  .quiet-action { grid-column:1/-1; width:fit-content; padding:.35rem .1rem; border:0; background:transparent; color:#327b63; font-size:.76rem; font-weight:700; }
  .calendar-panel { display:none; }
  .detail-actions { justify-content:flex-start; }
}
@media (max-width:390px) {
  .agenda-heading { flex-wrap:wrap; }
  .agenda-heading .create-appointment { margin-left:auto; }
  .agenda-overview { gap:.45rem; }
  .overview-date strong { max-width:7.4rem; }
}
@media (min-width: 1101px) and (min-height: 700px) {
  .agenda-page {
    height: calc(100dvh - 64px);
    min-height: 0;
    grid-template-rows: auto auto auto minmax(0, 1fr);
    gap: .7rem;
    overflow: hidden;
    padding-block: 1rem;
  }
  .agenda-heading { padding: 0 .15rem; }
  .eyebrow { margin-bottom: .45rem; font-size: .6rem; }
  .agenda-heading h1 { font-size: 2.15rem; }
  .heading-subtitle { margin-top: .35rem; font-size: .82rem; }
  .primary { min-height: 2.65rem; padding: .6rem 1rem; font-size: .84rem; }
  .agenda-overview { min-height: 3.7rem; gap: 1.1rem; padding: .45rem .8rem; border-radius: .8rem; box-shadow: none; }
  .agenda-overview::after { display: none; }
  .overview-date { min-width: 14rem; gap: .6rem; }
  .date-icon { width: 2.1rem; height: 2.1rem; border-radius: .65rem; font-size: 1.1rem; }
  .overview-date div { gap: .1rem; }
  .overview-date div>span { font-size: .52rem; }
  .overview-date strong { font-size: .88rem; }
  .overview-stat { min-width: 0; flex-direction: row; align-items: baseline; gap: .35rem; padding-left: .9rem; }
  .overview-stat strong { font-size: 1.05rem; }
  .overview-stat>span:last-child { font-size: .68rem; }
  .confirmed-stat { padding-left: .9rem; }
  .agenda-filters { grid-template-columns:minmax(10rem,1.05fr) repeat(3,minmax(8rem,1fr)); gap: .6rem; padding: .65rem .8rem; border-radius: .8rem; box-shadow: none; }
  .filters-intro { min-height: 2.55rem; }
  .filter-icon { width: 2rem; height: 2rem; border-radius: .65rem; font-size: 1rem; }
  .filters-intro strong { font-size: .76rem; }
  .filters-intro small { font-size: .62rem; }
  .agenda-filters label { gap: .25rem; font-size: .64rem; }
  .agenda-filters select { min-height: 2.3rem; padding: .45rem .65rem; font-size: .75rem; }
  .calendar-panel { min-height: 0; padding: .55rem .7rem .65rem; border-radius: .9rem; }
  :deep(.fc) { height: 100%; }
  :deep(.fc .fc-toolbar) { gap: .5rem; padding: 0 0 .45rem; }
  :deep(.fc .fc-toolbar-title) { font-size: 1rem; }
  :deep(.fc .fc-button-primary) { padding: .3rem .5rem; font-size: .68rem; }
  :deep(.fc .fc-col-header-cell-cushion) { padding: .45rem .25rem; font-size: .64rem; }
  :deep(.fc .fc-timegrid-slot) { height: 2.2rem; }
  :deep(.fc .fc-daygrid-day-frame) { min-height: 4.6rem; }
}
</style>
