<template>
  <main class="agenda-page">
    <header class="agenda-heading">
      <div class="heading-copy">
        <p class="eyebrow"><span class="eyebrow-mark"><LumiiIcon name="activity" /></span> LUMII ORTHO <span class="eyebrow-divider">/</span> ORGANIZACIÓN CLÍNICA</p>
        <h1>Tu agenda, <span>en armonía.</span></h1>
        <p class="heading-subtitle">Cada encuentro importa. Ten tu día bajo control.</p>
      </div>
      <button class="primary create-appointment" type="button" @click="openCreate()"><LumiiIcon name="plus" label="Nueva cita" /> Nueva cita</button>
    </header>

    <section class="agenda-overview" aria-label="Resumen del día">
      <div class="overview-date">
        <span class="date-icon" aria-hidden="true"><LumiiIcon name="clock" /></span>
        <div><span>AGENDA DEL DÍA</span><strong>{{ formatDayHeading(selectedDate) }}</strong></div>
      </div>
      <div class="overview-stat"><strong>{{ dailyAppointments.length }}</strong><span>{{ dailyAppointments.length === 1 ? 'cita' : 'citas' }}</span></div>
      <div class="overview-stat confirmed-stat"><strong>{{ dailyAppointments.filter(item => item.status === 'confirmed').length }}</strong><span>confirmadas</span></div>
    </section>

    <section class="agenda-filters" aria-label="Filtros de agenda">
      <div class="filters-intro"><span class="filter-icon" aria-hidden="true"><LumiiIcon name="filter" /></span><div><strong>Encuentra una cita</strong><small>Filtra tu agenda por detalle</small></div></div>
      <label><span>Profesional</span>
        <MainDropdown v-model="filters.professional_ids" placeholder="Todos los profesionales" :options="professionalFilterOptions" multiple show-clear @update:model-value="filtersChanged" />
      </label>
      <label><span>Servicio</span>
        <MainDropdown v-model="filters.service_id" placeholder="Todos los servicios" :options="serviceFilterOptions" @update:model-value="filtersChanged" />
      </label>
      <label><span>Estado</span>
        <MainDropdown v-model="filters.status" placeholder="Todos los estados" :options="statusFilterOptions" @update:model-value="filtersChanged" />
      </label>
    </section>

    <p v-if="optionsError" class="agenda-error" role="alert">{{ optionsError }}</p>

    <section class="agenda-mobile-day" aria-label="Citas del día">
      <div class="mobile-day-heading">
        <h2>{{ formatDayHeading(selectedDate) }}</h2>
        <label>Elegir día<MainDatePicker v-model="selectedDate" name="selectedDate" @update:model-value="selectedDateChanged" /></label>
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
    <section class="calendar-stack" aria-label="Calendarios de profesionales">
      <section v-for="panel in calendarPanels" :key="panel.key" class="calendar-panel" :aria-label="panel.professional ? `Calendario de ${panel.professional.name}` : 'Calendario de citas'">
        <h2 v-if="panel.professional" class="calendar-professional-title">{{ panel.professional.name }}</h2>
        <FullCalendar ref="calendars" :options="calendarOptionsByPanel[panel.key]" />
      </section>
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
      :patient-appointments="patientAppointmentHistory"
      :patient-history-loading="patientHistoryLoading"
      :patient-history-error="patientHistoryError"
      @close="detailOpen = false"
      @edit="handleDetailEdit"
      @reschedule="handleDetailReschedule"
      @status="updateStatus"
      @cancel="openCancel"
      @select-appointment="selectHistoryAppointment"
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
import listPlugin from "@fullcalendar/list";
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
const PROFESSIONAL_COLORS = ["#3d8f74", "#557cc2", "#ad6d9b", "#c27b42", "#6f8b43", "#8067b1", "#bd5b60", "#448d9a"];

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
      dailyAppointments: [],
      patients: [],
      professionals: [],
      services: [],
      filters: { professional_ids: [], service_id: "", status: "" },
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
      patientAppointmentHistory: [],
      patientHistoryLoading: false,
      patientHistoryError: "",
      detailRequestSequence: 0,
      saving: false,
      formMode: "create",
      editingAppointment: null,
      detail: {},
      cancelReason: "",
      cancelError: "",
    };
  },
  computed: {
    selectedProfessionalIds() {
      return Array.isArray(this.filters.professional_ids) ? this.filters.professional_ids : [];
    },
    calendarPanels() {
      const selected = this.selectedProfessionalIds
        .map((id) => this.professionals.find((professional) => String(professional.id) === String(id)))
        .filter(Boolean);
      if (selected.length > 0) {
        return selected.map((professional) => ({ key: String(professional.id), professional }));
      }
      return [{ key: "all", professional: null }];
    },
    calendarOptionsByPanel() {
      return this.calendarPanels.reduce((options, panel) => {
        options[panel.key] = this.buildCalendarOptions(panel);
        return options;
      }, {});
    },
    professionalFilterOptions() {
      return this.professionals.map((professional) => ({ label: professional.name, value: String(professional.id) }));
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
  methods: {
    buildCalendarOptions(panel) {
      const weekdayNames = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
      const businessHours = this.businessHours ? Object.entries(this.businessHours)
        .filter(([, h]) => h.enabled && h.open && h.close)
        .map(([day, h]) => ({
          daysOfWeek: [weekdayNames.indexOf(day)],
          startTime: h.open,
          endTime: h.close,
        })) : [];
      return {
        plugins: [dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin, luxonPlugin],
        timeZone: TIME_ZONE,
        locale: esLocale,
        initialDate: this.selectedDate,
        initialView: "timeGridDay",
        headerToolbar: {
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay,listDay",
        },
        buttonText: { today: "Hoy", month: "Mes", week: "Semana", day: "Día", list: "Lista" },
        slotLabelFormat: { hour: "numeric", minute: "2-digit", hour12: true },
        eventTimeFormat: { hour: "numeric", minute: "2-digit", hour12: true },
        allDaySlot: false,
        businessHours,
        height: "100%",
        nowIndicator: true,
        navLinks: true,
        editable: true,
        eventDurationEditable: false,
        events: (info, success, failure) => this.fetchCalendarEvents(info, success, failure, panel.professional),
        eventContent: ({ event }) => this.calendarEventContent(event),
        eventDidMount: ({ el, event }) => {
          el.setAttribute("aria-label", event.title);
          el.title = event.title;
          if (event.extendedProps.availability) return;
          el.dataset.appointmentId = event.id;
          const durationMinutes = event.end && event.start ? (event.end - event.start) / 60000 : 0;
          el.classList.toggle("event-compact", durationMinutes <= 30 || el.getBoundingClientRect().width < 150);
        },
        dateClick: (info) => this.calendarDateClick(info, panel.professional),
        eventClick: ({ event }) => {
          if (!event.extendedProps.availability) this.openDetail(event.extendedProps.appointment);
        },
        eventDrop: (info) => this.calendarEventDrop(info),
        datesSet: (info) => this.calendarDatesSet(info),
        eventClassNames: ({ event }) => event.extendedProps.availability
          ? ["professional-availability-event"]
          : [`status-${event.extendedProps.appointment?.status || "scheduled"}`],
      };
    },
    async loadOptions() {
      this.optionsError = "";
      try {
        const [professionalResponse, serviceResponse] = await Promise.all([
          professionalApi.getProfessionals({ per_page: 100 }),
          serviceApi.getServices({ per_page: 100 }),
        ]);
        this.professionals = responseList(professionalResponse);
        this.services = responseList(serviceResponse);
        this.$nextTick(this.refreshCalendars);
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
          this.$nextTick(this.selectedDateChanged);
        }
      } catch (error) {
        this.businessHours = null;
      }
    },
    queryFilters(professional = null) {
      return {
        professional_id: professional?.id || (this.selectedProfessionalIds.length === 1 ? this.selectedProfessionalIds[0] : ""),
        service_id: this.filters.service_id,
        status: this.filters.status,
      };
    },
    refreshCalendars() {
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach((calendar) => calendar?.getApi().refetchEvents());
    },
    selectedDateChanged() {
      this.loadDailyAppointments();
      const date = DateTime.fromISO(this.selectedDate, { zone: TIME_ZONE }).toJSDate();
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach((calendar) => calendar?.getApi().gotoDate(date));
    },
    calendarDatesSet(info) {
      const { type, currentStart } = info.view;
      const date = DateTime.fromJSDate(currentStart, { zone: TIME_ZONE });
      if (type === "timeGridDay" || type === "listDay") {
        const dateString = date.toISODate();
        if (dateString !== this.selectedDate) {
          this.selectedDate = dateString;
          this.loadDailyAppointments();
        }
      }
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach((calendar) => {
        const api = calendar?.getApi();
        if (!api || (api.view.type === type && api.view.currentStart.getTime() === currentStart.getTime())) return;
        api.changeView(type, currentStart);
      });
    },
    professionalCalendarColor(professional) {
      const index = this.professionals.findIndex((item) => String(item.id) === String(professional.id));
      return PROFESSIONAL_COLORS[(index < 0 ? 0 : index) % PROFESSIONAL_COLORS.length];
    },
    availabilityEvents(info, professionals) {
      const events = [];
      const firstDay = DateTime.fromJSDate(info.start, { zone: TIME_ZONE }).startOf("day");
      const lastDay = DateTime.fromJSDate(info.end, { zone: TIME_ZONE }).startOf("day");
      professionals.forEach((professional) => {
        const color = this.professionalCalendarColor(professional);
        (professional.availabilities || []).forEach((slot, slotIndex) => {
          const weekday = Number(slot.day_of_week);
          if (weekday < 1 || weekday > 7 || !slot.start_time || !slot.end_time) return;
          for (let day = firstDay; day < lastDay; day = day.plus({ days: 1 })) {
            if (day.weekday !== weekday) continue;
            events.push({
              id: `availability-${professional.id}-${slotIndex}-${day.toISODate()}`,
              title: `Disponible · ${professional.name}`,
              start: `${day.toISODate()}T${String(slot.start_time).slice(0, 8)}`,
              end: `${day.toISODate()}T${String(slot.end_time).slice(0, 8)}`,
              display: "background",
              backgroundColor: color,
              borderColor: color,
              editable: false,
              extendedProps: { availability: true, professional },
            });
          }
        });
      });
      return events;
    },
    async fetchCalendarEvents(info, successCallback, failureCallback, professional = null) {
      this.calendarError = "";
      try {
        const response = await appointmentApi.getAppointments({
          start: info.start.toISOString(),
          end: info.end.toISOString(),
          ...this.queryFilters(professional),
        });
        let appointments = responseList(response);
        if (professional) {
          appointments = appointments.filter((appointment) => String(appointment.professional_id || appointment.professional?.id) === String(professional.id));
        }
        const appointmentEvents = appointments.map((appointment) => {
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
        });
        const professionals = professional ? [professional] : this.professionals;
        successCallback([...appointmentEvents, ...this.availabilityEvents(info, professionals)]);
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
        const professionalIds = this.selectedProfessionalIds.map(String);
        this.dailyAppointments = responseList(response).filter((appointment) =>
          professionalIds.length === 0 || professionalIds.includes(String(appointment.professional_id || appointment.professional?.id))
        );
      } catch (error) {
        this.dailyError = error.userMessage || error.response?.data?.message || "No fue posible cargar las citas de este día.";
        showErrorToast(error, "No fue posible cargar las citas de este día.");
      } finally {
        this.dailyLoading = false;
      }
    },
    filtersChanged() {
      this.refreshCalendars();
      this.loadDailyAppointments();
    },
    calendarDateClick(info, professional = null) {
      const clicked = DateTime.fromISO(info.dateStr, { zone: TIME_ZONE });
      const dayKey = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][clicked.weekday % 7];
      const dayHours = this.businessHours?.[dayKey] || null;
      if (!dayHours || !dayHours.enabled || !dayHours.open || !dayHours.close) return;
      const clickedTime = clicked.toFormat("HH:mm");
      if (clickedTime < dayHours.open || clickedTime >= dayHours.close) return;
      if (professional && !this.isProfessionalAvailable(professional, clicked)) return;
      this.openCreate(clicked.toISODate(), professional);
    },
    isProfessionalAvailable(professional, dateTime) {
      return (professional.availabilities || []).some((slot) => {
        const weekday = Number(slot.day_of_week);
        const start = String(slot.start_time || "").slice(0, 5);
        const end = String(slot.end_time || "").slice(0, 5);
        const time = dateTime.toFormat("HH:mm");
        return weekday === dateTime.weekday && start && end && time >= start && time < end;
      });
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
        this.showSuccessToast("La cita fue reprogramada.");
        this.reloadAppointments();
      } catch (error) {
        info.revert();
        showErrorToast(error, "No fue posible reprogramar la cita.");
      }
    },
    openCreate(date = this.selectedDate, professional = null) {
      this.formMode = "create";
      const dateStr = typeof date === "string" ? date : date.toISODate();
      const dateTime = DateTime.fromISO(`${dateStr}T12:00`, { zone: TIME_ZONE });
      const dayKey = ["sunday","monday","tuesday","wednesday","thursday","friday","saturday"][dateTime.weekday % 7];
      const dayHours = this.businessHours?.[dayKey] || null;
      const selectedProfessional = professional || (this.selectedProfessionalIds.length === 1
        ? this.professionals.find((item) => String(item.id) === String(this.selectedProfessionalIds[0]))
        : null);
      const availability = selectedProfessional?.availabilities?.find((slot) => Number(slot.day_of_week) === dateTime.weekday);
      const openTime = availability?.start_time || ((dayHours && dayHours.enabled && dayHours.open) ? dayHours.open : "09:00");
      this.editingAppointment = {
        starts_at: `${dateStr}T${String(openTime).slice(0, 5)}`,
        professional_id: selectedProfessional?.id || "",
      };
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
        this.showSuccessToast(result.mode === "reschedule" ? "Cita reprogramada correctamente." : result.mode === "edit" ? "Cambios guardados." : "Cita creada correctamente.");
        await this.reloadAppointments();
      } catch (error) {
        showErrorToast(error, "No fue posible guardar la cita.");
      } finally {
        this.saving = false;
      }
    },
    async openDetail(appointment, loadPatientHistory = true) {
      if (!appointment?.id) return;
      const requestSequence = ++this.detailRequestSequence;
      this.detailOpen = true;
      this.detailLoading = true;
      this.detailError = "";
      this.detail = appointment || {};
      const patientId = appointment.patient?.id || appointment.patient_id;
      if (loadPatientHistory) {
        this.patientAppointmentHistory = [];
        this.patientHistoryError = "";
        this.patientHistoryLoading = Boolean(patientId);
      }
      const historyPromise = loadPatientHistory && patientId
        ? appointmentApi.getAppointments({ patient_id: patientId, per_page: 100 })
          .then((response) => responseList(response))
          .catch((error) => {
            if (requestSequence === this.detailRequestSequence) {
              this.patientHistoryError = this.errorMessage(error, "No fue posible cargar el historial de citas.");
            }
            return [];
          })
        : Promise.resolve(this.patientAppointmentHistory);
      try {
        const response = await appointmentApi.getAppointment(appointment.id);
        if (requestSequence !== this.detailRequestSequence) return;
        this.detail = responseItem(response);
        if (loadPatientHistory) this.patientAppointmentHistory = await historyPromise;
      } catch (error) {
        if (requestSequence !== this.detailRequestSequence) return;
        this.detailError = this.errorMessage(error, "No fue posible cargar el detalle de la cita.");
        showErrorToast(error, "No fue posible cargar el detalle de la cita.");
      } finally {
        if (requestSequence === this.detailRequestSequence) {
          this.detailLoading = false;
          if (loadPatientHistory) this.patientHistoryLoading = false;
        }
      }
    },
    selectHistoryAppointment(appointment) {
      this.openDetail(appointment, false);
    },
    async refreshPatientHistory() {
      const patientId = this.detail.patient?.id || this.detail.patient_id;
      if (!patientId) return;
      try {
        const response = await appointmentApi.getAppointments({ patient_id: patientId, per_page: 100 });
        this.patientAppointmentHistory = responseList(response);
      } catch (error) {
        this.patientHistoryError = this.errorMessage(error, "No fue posible actualizar el historial de citas.");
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
        await this.refreshPatientHistory();
        this.showSuccessToast(`Estado actualizado: ${this.statusLabel(status).toLowerCase()}.`);
        await this.reloadAppointments();
      } catch (error) {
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
        await this.refreshPatientHistory();
        this.cancelOpen = false;
        this.showSuccessToast("La cita fue cancelada.");
        await this.reloadAppointments();
      } catch (error) {
        this.cancelError = this.errorMessage(error, "No fue posible cancelar la cita.");
        showErrorToast(error, "No fue posible cancelar la cita.");
      } finally {
        this.saving = false;
      }
    },
    async reloadAppointments() {
      this.refreshCalendars();
      await this.loadDailyAppointments();
    },
    showSuccessToast(message) {
      this.$toast.add({ severity: "success", summary: "Agenda", detail: message, life: 3000 });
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
      if (event.extendedProps.availability) return { html: "" };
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

<style src="styles/agendaStyles.css" scoped></style>
