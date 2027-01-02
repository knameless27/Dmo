<template>
  <main class="agenda-page">
    <header class="agenda-heading">
      <div class="heading-copy">
        <p class="eyebrow">
          <LumiiIcon name="activity" /> LUMII
          <span class="eyebrow-divider">/</span> ORGANIZACIÓN CLÍNICA
        </p>
        <h1>Tu agenda, <span>en armonía.</span></h1>
        <p class="heading-subtitle">
          Cada encuentro importa. Ten tu día bajo control.
        </p>
      </div>
      <button
        class="primary create-appointment"
        type="button"
        @click="openCreate()"
      >
        <LumiiIcon name="plus" label="Nueva cita" /> Nueva cita
      </button>
    </header>

    <section class="agenda-overview" aria-label="Resumen del día">
      <div class="overview-date">
        <span class="date-icon" aria-hidden="true"
          ><LumiiIcon name="clock"
        /></span>
        <div>
          <span>AGENDA DEL DÍA</span
          ><strong>{{ formatDayHeading(selectedDate) }}</strong>
        </div>
      </div>
      <div class="overview-stat">
        <strong>{{ dailyAppointments.length }}</strong
        ><span>{{ dailyAppointments.length === 1 ? "cita" : "citas" }}</span>
      </div>
      <div class="overview-stat confirmed-stat">
        <strong>{{
          dailyAppointments.filter((item) => item.status === "confirmed").length
        }}</strong
        ><span>confirmadas</span>
      </div>
    </section>

    <section class="agenda-filters" aria-label="Filtros de agenda">
      <div class="filters-intro">
        <span class="filter-icon" aria-hidden="true"><LumiiIcon name="filter" /></span>
        <div>
          <strong>Filtrar agenda</strong>
          <small>Encuentra citas por profesional, servicio o estado.</small>
        </div>
      </div>
      <label class="filter-field">
        <span>Profesional</span>
        <MainDropdown
          v-model="filters.professional_ids"
          placeholder="Todos los profesionales"
          :options="professionalFilterOptions"
          multiple
          show-clear
          @update:model-value="filtersChanged"
        />
      </label>
      <label class="filter-field">
        <span>Servicio</span>
        <MainDropdown
          v-model="filters.service_id"
          placeholder="Todos los servicios"
          :options="serviceFilterOptions"
          @update:model-value="filtersChanged"
        />
      </label>
      <label class="filter-field">
        <span>Estado</span>
        <MainDropdown
          v-model="filters.status"
          placeholder="Todos los estados"
          :options="statusFilterOptions"
          @update:model-value="filtersChanged"
        />
      </label>
    </section>

    <section class="agenda-mobile-day" aria-label="Citas del día">
      <div class="mobile-day-heading">
        <h2>{{ formatDayHeading(selectedDate) }}</h2>
        <label
          >Elegir día<MainDatePicker
            v-model="selectedDate"
            name="selectedDate"
            @update:model-value="selectedDateChanged"
        /></label>
      </div>
      <StateMessage
        v-if="dailyLoading"
        kind="loading"
        message="Cargando citas..."
      />
      <div v-else class="daily-appointments">
        <article
          v-for="appointment in dailyAppointments"
          :key="appointment.id"
          class="daily-card"
          :data-appointment-id="appointment.id"
        >
          <button
            type="button"
            class="daily-card-main"
            @click="openDetail(appointment)"
          >
            <time
              >{{ formatTime(appointment.starts_at) }}–{{
                formatTime(appointment.ends_at)
              }}</time
            >
            <strong>{{ patientName(appointment.patient) }}</strong>
            <span
              >{{ relationName(appointment.service) }} ·
              {{ relationName(appointment.professional) }}</span
            >
          </button>
          <span class="status-pill" :class="`status-${appointment.status}`">{{
            statusLabel(appointment.status)
          }}</span>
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

    <section class="calendar-stack" aria-label="Calendarios de profesionales">
      <section
        v-for="panel in calendarPanels"
        :key="panel.key"
        class="calendar-panel"
        :data-professional-id="panel.professional ? String(panel.professional.id) : 'all'"
        :aria-label="
          panel.professional
            ? `Calendario de ${panel.professional.name}`
            : 'Calendario de citas'
        "
      >
        <h2 v-if="panel.professional" class="calendar-professional-title">
          {{ panel.professional.name }}
        </h2>
        <FullCalendar
          ref="calendars"
          :options="calendarOptionsByPanel[panel.key]"
        />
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
      :patient-history-loading="patientHistoryLoading"
      :patient-history-error="patientHistoryError"
      @close="detailOpen = false"
      @edit="handleDetailEdit"
      @reschedule="handleDetailReschedule"
      @status="updateStatus"
      @cancel="openCancel"
      @select-appointment="selectHistoryAppointment"
      @start-encounter="startEncounter"
      :starting-encounter="startingEncounter"
      :encounter-start-error="encounterStartError"
      :timezone="businessTimezone"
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
import AgendaAppointmentDetail from "@/views/ortho/components/AgendaAppointmentDetail.vue";
import AgendaAppointmentForm from "@/views/ortho/components/AgendaAppointmentForm.vue";
import AgendaCancelAppointment from "@/views/ortho/components/AgendaCancelAppointment.vue";
import FullCalendar from "@fullcalendar/vue3";
import MainDatePicker from "@/components/MainDatePicker.vue";
import MainDropdown from "@/components/MainDropdown.vue";
import StateMessage from "@/components/StateMessage.vue";
import appointmentApi from "api/agenda/index.js";
import encountersApi from "api/encounters/index.js";
import businessApi from "api/business/index.js";
import dayGridPlugin from "@fullcalendar/daygrid";
import esLocale from "@fullcalendar/core/locales/es";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import luxonPlugin from "@fullcalendar/luxon3";
import professionalApi from "api/professional/index.js";
import serviceApi from "api/service/index.js";
import timeGridPlugin from "@fullcalendar/timegrid";
import { DateTime } from "luxon";
import { showErrorToast } from "api/errors.js";

const TIME_ZONE = "America/Bogota";
const responseList = (response) => response?.data?.data || response?.data || [];
const responseItem = (response) =>
  response?.data?.data || response?.data || response || {};
const PROFESSIONAL_COLORS = [
  "#3d8f74",
  "#557cc2",
  "#ad6d9b",
  "#c27b42",
  "#6f8b43",
  "#8067b1",
  "#bd5b60",
  "#448d9a",
];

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
      businessTimezone: TIME_ZONE,
      businessHours: null,
      calendarHeight: "auto",
      loading: false,
      dailyLoading: false,
      timezoneWarning: "",
      formOpen: false,
      detailOpen: false,
      cancelOpen: false,
      detailLoading: false,
      detailError: "",
      patientHistoryLoading: false,
      patientHistoryError: "",
      startingEncounter: false,
      encounterStartError: "",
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
      return Array.isArray(this.filters.professional_ids)
        ? this.filters.professional_ids
        : [];
    },
    calendarPanels() {
      const selected = this.selectedProfessionalIds
        .map((id) =>
          this.professionals.find(
            (professional) => String(professional.id) === String(id),
          ),
        )
        .filter(Boolean);
      if (selected.length > 0) {
        return selected.map((professional) => ({
          key: String(professional.id),
          professional,
        }));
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
      return this.professionals.map((professional) => ({
        label: professional.name,
        value: String(professional.id),
      }));
    },
    serviceFilterOptions() {
      return [
        { label: "Todos los servicios", value: "" },
        ...this.services.map((s) => ({ label: s.name, value: String(s.id) })),
      ];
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
  mounted() {
    this.updateCalendarHeight();
    window.addEventListener("resize", this.updateCalendarHeight);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.updateCalendarHeight);
  },
  methods: {
    updateCalendarHeight() {
      const desktopCalendarFits = window.matchMedia(
        "(min-width: 1101px) and (min-height: 700px)",
      ).matches;
      const nextHeight = desktopCalendarFits ? "100%" : "auto";
      if (this.calendarHeight !== nextHeight) this.calendarHeight = nextHeight;
    },
    buildCalendarOptions(panel) {
      const weekdayNames = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      const businessHours = this.businessHours
        ? Object.entries(this.businessHours)
            .filter(([, h]) => h.enabled && h.open && h.close)
            .map(([day, h]) => ({
              daysOfWeek: [weekdayNames.indexOf(day)],
              startTime: h.open,
              endTime: h.close,
            }))
        : [];
      return {
        plugins: [
          dayGridPlugin,
          timeGridPlugin,
          listPlugin,
          interactionPlugin,
          luxonPlugin,
        ],
        timeZone: TIME_ZONE,
        locale: esLocale,
        initialDate: this.selectedDate,
        initialView: "timeGridDay",
        headerToolbar: {
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay,listDay",
        },
        buttonText: {
          today: "Hoy",
          month: "Mes",
          week: "Semana",
          day: "Día",
          list: "Lista",
        },
        slotLabelFormat: { hour: "numeric", minute: "2-digit", hour12: true },
        eventTimeFormat: { hour: "numeric", minute: "2-digit", hour12: true },
        allDaySlot: false,
        businessHours,
        scrollTime: this.calendarScrollTime(),
        height: this.calendarHeight,
        nowIndicator: true,
        navLinks: true,
        editable: true,
        eventDurationEditable: false,
        events: (info, success, failure) =>
          this.fetchCalendarEvents(info, success, failure, panel.professional),
        eventContent: ({ event }) => this.calendarEventContent(event),
        eventDidMount: ({ el, event }) => {
          el.setAttribute("aria-label", event.title);
          el.title = event.title;
          if (event.extendedProps.availability) return;
          el.dataset.appointmentId = event.id;
          const durationMinutes =
            event.end && event.start ? (event.end - event.start) / 60000 : 0;
          el.classList.toggle(
            "event-compact",
            durationMinutes <= 30 || el.getBoundingClientRect().width < 150,
          );
        },
        dateClick: (info) => this.onCalendarDateClick(info, panel.professional),
        eventClick: ({ event }) => {
          if (!event.extendedProps.availability)
            this.openDetail(event.extendedProps.appointment);
        },
        eventDrop: (info) => this.calendarEventDrop(info),
        datesSet: (info) => this.calendarDatesSet(info),
        eventClassNames: ({ event }) =>
          event.extendedProps.availability
            ? ["professional-availability-event"]
            : [
                `status-${
                  event.extendedProps.appointment?.status || "scheduled"
                }`,
              ],
      };
    },
    async loadOptions() {
      try {
        const [professionalResponse, serviceResponse] = await Promise.all([
          professionalApi.getProfessionals({ per_page: 100 }),
          serviceApi.getServices({ per_page: 100 }),
        ]);
        this.professionals = responseList(professionalResponse);
        this.services = responseList(serviceResponse);
        this.$nextTick(this.refreshCalendars);
      } catch (error) {
        showErrorToast(
          error,
          "No fue posible cargar profesionales y servicios.",
        );
      }
    },
    async loadBusinessSettings() {
      this.timezoneWarning = "";
      try {
        const response = await businessApi.list();
        const businesses = response.data?.data || response.data || [];
        const businessId = localStorage.getItem("active_business_id");
        const business =
          businesses.find((item) => String(item.id) === String(businessId)) ||
          businesses[0];
        if (business) {
          this.businessTimezone = business.timezone || TIME_ZONE;
          this.businessHours = business.business_hours || null;
          this.selectedDate = DateTime.now()
            .setZone(this.businessTimezone)
            .toISODate();
          this.$nextTick(() => {
            this.selectedDateChanged();
            this.scrollCalendarsToOpening();
          });
        } else {
          this.timezoneWarning = "No se encontró la clínica activa; se usará America/Bogota.";
        }
      } catch (error) {
        this.businessHours = null;
        this.timezoneWarning = `${
          error.userMessage ||
          error.response?.data?.message ||
          "No fue posible leer la zona horaria de la clínica."
        } Se usará America/Bogota.`;
      }
    },
    queryFilters(professional = null) {
      return {
        professional_id:
          professional?.id ||
          (this.selectedProfessionalIds.length === 1
            ? this.selectedProfessionalIds[0]
            : ""),
        service_id: this.filters.service_id,
        status: this.filters.status,
      };
    },
    refreshCalendars() {
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach((calendar) =>
        calendar?.getApi().refetchEvents(),
      );
    },
    scrollCalendarsToOpening() {
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach(
        (calendar) => {
          const api = calendar?.getApi();
          if (api?.view.type.startsWith("timeGrid"))
            api.scrollToTime(this.calendarScrollTime());
        },
      );
    },
    selectedDateChanged() {
      this.loadDailyAppointments();
      const date = DateTime.fromISO(this.selectedDate, {
        zone: TIME_ZONE,
      }).toJSDate();
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach((calendar) =>
        calendar?.getApi().gotoDate(date),
      );
    },
    calendarDatesSet(info) {
      const { type, currentStart } = info.view;
      if (type.startsWith("timeGrid")) this.scrollCalendarsToOpening();
      const date = DateTime.fromJSDate(currentStart, { zone: TIME_ZONE });
      if (type === "timeGridDay" || type === "listDay") {
        const dateString = date.toISODate();
        if (dateString !== this.selectedDate) {
          this.selectedDate = dateString;
          this.loadDailyAppointments();
        }
      }
      const calendars = this.$refs.calendars || [];
      (Array.isArray(calendars) ? calendars : [calendars]).forEach(
        (calendar) => {
          const api = calendar?.getApi();
          if (
            !api ||
            (api.view.type === type &&
              api.view.currentStart.getTime() === currentStart.getTime())
          )
            return;
          api.changeView(type, currentStart);
        },
      );
    },
    calendarScrollTime() {
      const openingMinutes = Object.values(this.businessHours || {})
        .filter((hours) => hours?.enabled && hours.open)
        .map((hours) => {
          const [hour = 0, minute = 0] = String(hours.open)
            .slice(0, 5)
            .split(":")
            .map(Number);
          return hour * 60 + minute;
        });
      const firstOpening = openingMinutes.length
        ? Math.min(...openingMinutes)
        : 9 * 60;
      const scrollMinutes = Math.max(0, firstOpening - 60);
      const hour = String(Math.floor(scrollMinutes / 60)).padStart(2, "0");
      const minute = String(scrollMinutes % 60).padStart(2, "0");
      return `${hour}:${minute}:00`;
    },
    professionalCalendarColor(professional) {
      const index = this.professionals.findIndex(
        (item) => String(item.id) === String(professional.id),
      );
      return PROFESSIONAL_COLORS[
        (index < 0 ? 0 : index) % PROFESSIONAL_COLORS.length
      ];
    },
    availabilityEvents(info, professionals) {
      const events = [];
      const firstDay = DateTime.fromJSDate(info.start, {
        zone: TIME_ZONE,
      }).startOf("day");
      const lastDay = DateTime.fromJSDate(info.end, {
        zone: TIME_ZONE,
      }).startOf("day");
      professionals.forEach((professional) => {
        const color = this.professionalCalendarColor(professional);
        (professional.availabilities || []).forEach((slot, slotIndex) => {
          const weekday = Number(slot.day_of_week);
          if (weekday < 1 || weekday > 7 || !slot.start_time || !slot.end_time)
            return;
          for (let day = firstDay; day < lastDay; day = day.plus({ days: 1 })) {
            if (day.weekday !== weekday) continue;
            events.push({
              id: `availability-${
                professional.id
              }-${slotIndex}-${day.toISODate()}`,
              title: `Disponible · ${professional.name}`,
              start: `${day.toISODate()}T${String(slot.start_time).slice(
                0,
                8,
              )}`,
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
    async fetchCalendarEvents(
      info,
      successCallback,
      failureCallback,
      professional = null,
    ) {
      try {
        const response = await appointmentApi.getAppointments({
          start: info.start.toISOString(),
          end: info.end.toISOString(),
          ...this.queryFilters(professional),
        });
        let appointments = responseList(response);
        if (professional) {
          appointments = appointments.filter(
            (appointment) =>
              String(
                appointment.professional_id || appointment.professional?.id,
              ) === String(professional.id),
          );
        }
        const appointmentEvents = appointments.map((appointment) => {
          const title = [
            this.patientFullName(appointment.patient),
            `${this.formatTime(appointment.starts_at)}–${this.formatTime(
              appointment.ends_at,
            )}`,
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
        const professionals = professional
          ? [professional]
          : this.professionals;
        successCallback([
          ...appointmentEvents,
          ...this.availabilityEvents(info, professionals),
        ]);
      } catch (error) {
        showErrorToast(
          error,
          "No fue posible cargar las citas del calendario.",
        );
        failureCallback(error);
      }
    },
    async loadDailyAppointments() {
      this.dailyLoading = true;
      try {
        const day = DateTime.fromISO(this.selectedDate, { zone: TIME_ZONE });
        const response = await appointmentApi.getAppointments({
          start: day.startOf("day").toUTC().toISO(),
          end: day.plus({ days: 1 }).startOf("day").toUTC().toISO(),
          ...this.queryFilters(),
        });
        const professionalIds = this.selectedProfessionalIds.map(String);
        this.dailyAppointments = responseList(response).filter(
          (appointment) =>
            professionalIds.length === 0 ||
            professionalIds.includes(
              String(
                appointment.professional_id || appointment.professional?.id,
              ),
            ),
        );
      } catch (error) {
        showErrorToast(error, "No fue posible cargar las citas de este día.");
      } finally {
        this.dailyLoading = false;
      }
    },
    filtersChanged() {
      this.refreshCalendars();
      this.loadDailyAppointments();
    },
    onCalendarDateClick(info, closureProfessional) {
      let professional = closureProfessional || null;
      if (!professional) {
        const panelEl = info.dayEl?.closest?.(".calendar-panel");
        const professionalId = panelEl?.dataset?.professionalId;
        if (professionalId && professionalId !== "all") {
          professional = this.professionals.find((p) => String(p.id) === String(professionalId)) || null;
        }
      }
      if (!professional && this.selectedProfessionalIds.length === 1) {
        professional =
          this.professionals.find(
            (p) => String(p.id) === String(this.selectedProfessionalIds[0]),
          ) || null;
      }
      if (!professional) {
        const clicked = DateTime.fromISO(info.dateStr, { setZone: true }).setZone(TIME_ZONE);
        const available = this.professionals.filter((p) => this.isProfessionalAvailable(p, clicked));
        if (available.length > 0) professional = available[0];
      }
      this.calendarDateClick(info, professional);
    },
    calendarDateClick(info, professional = null) {
      const clicked = DateTime.fromISO(info.dateStr, {
        setZone: true,
      }).setZone(TIME_ZONE);
      const dayKey = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ][clicked.weekday % 7];
      const dayHours = this.businessHours?.[dayKey] || null;
      if (!dayHours || !dayHours.enabled || !dayHours.open || !dayHours.close)
        return;
      const clickedTime = clicked.toFormat("HH:mm");
      if (clickedTime < dayHours.open || clickedTime >= dayHours.close) return;
      if (professional && !this.isProfessionalAvailable(professional, clicked))
        return;
      this.openCreate(clicked.toISO(), professional);
    },
    isProfessionalAvailable(professional, dateTime) {
      return (professional.availabilities || []).some((slot) => {
        const weekday = Number(slot.day_of_week);
        const start = String(slot.start_time || "").slice(0, 5);
        const end = String(slot.end_time || "").slice(0, 5);
        const time = dateTime.toFormat("HH:mm");
        return (
          weekday === dateTime.weekday &&
          start &&
          end &&
          time >= start &&
          time < end
        );
      });
    },
    async calendarEventDrop(info) {
      const appointment = info.event.extendedProps.appointment;
      const startsAt = DateTime.fromJSDate(info.event.start, {
        zone: TIME_ZONE,
      })
        .toUTC()
        .toISO();
      const duration = info.event.end
        ? DateTime.fromJSDate(info.event.end, { zone: TIME_ZONE }).diff(
            DateTime.fromJSDate(info.event.start, { zone: TIME_ZONE }),
            "minutes",
          ).minutes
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
      
      const [datePart, timePart] = date.split("T");
      
      this.editingAppointment = {
        starts_at: `${datePart}T${timePart.slice(0, 5)}`,
        professional_id: professional?.id || "",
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
        this.showSuccessToast(
          result.mode === "reschedule"
            ? "Cita reprogramada correctamente."
            : result.mode === "edit"
            ? "Cambios guardados."
            : "Cita creada correctamente.",
        );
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
      this.encounterStartError = "";
      this.detail = appointment || {};
      try {
        const response = await appointmentApi.getAppointment(appointment.id);
        if (requestSequence !== this.detailRequestSequence) return;
        this.detail = responseItem(response);
      } catch (error) {
        if (requestSequence !== this.detailRequestSequence) return;
        this.detailError = this.errorMessage(
          error,
          "No fue posible cargar el detalle de la cita.",
        );
        showErrorToast(error, "No fue posible cargar el detalle de la cita.");
      } finally {
        if (requestSequence === this.detailRequestSequence) {
          this.detailLoading = false;
          if (loadPatientHistory) this.patientHistoryLoading = false;
        }
      }
    },
    async startEncounter() {
      if (!this.detail?.id || this.startingEncounter) return;
      this.startingEncounter = true;
      this.encounterStartError = "";
      try {
        const response = await encountersApi.startFromAppointment(this.detail.id);
        const encounter = responseItem(response);
        if (!encounter?.id) throw new Error("El servidor no devolvió la visita iniciada.");
        const date = this.detail.starts_at
          ? DateTime.fromISO(this.detail.starts_at, { setZone: true })
              .setZone(this.businessTimezone)
              .toISODate()
          : this.selectedDate;
        this.detailOpen = false;
        await this.$router.push({
          path: `/ortho/encounters/${encounter.id}`,
          query: { date },
        });
        this.showSuccessToast(
          response?.data?.message || "Consulta iniciada o visita existente recuperada.",
        );
      } catch (error) {
        this.encounterStartError = this.errorMessage(
          error,
          "No fue posible iniciar la consulta. La cita permanece abierta.",
        );
        showErrorToast(error, "No fue posible iniciar la consulta.");
      } finally {
        this.startingEncounter = false;
      }
    },
    selectHistoryAppointment(appointment) {
      this.openDetail(appointment, false);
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
        this.detail = responseItem(
          await appointmentApi.getAppointment(this.detail.id),
        );
        this.showSuccessToast(
          `Estado actualizado: ${this.statusLabel(status).toLowerCase()}.`,
        );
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
        this.detail = responseItem(
          await appointmentApi.getAppointment(this.detail.id),
        );
        this.cancelOpen = false;
        this.showSuccessToast("La cita fue cancelada.");
        await this.reloadAppointments();
      } catch (error) {
        this.cancelError = this.errorMessage(
          error,
          "No fue posible cancelar la cita.",
        );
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
      this.$toast.add({
        severity: "success",
        summary: "Agenda",
        detail: message,
        life: 3000,
      });
    },
    errorMessage(error, fallback) {
      const data = error.response?.data;
      if (data?.errors) return Object.values(data.errors).flat().join(" ");
      return data?.message || fallback;
    },
    relationName(relation) {
      if (!relation) return "Sin asignar";
      if (typeof relation === "string") return relation;
      return (
        relation.name ||
        relation.full_name ||
        [relation.first_name, relation.last_name].filter(Boolean).join(" ") ||
        "Sin asignar"
      );
    },
    patientFullName(patient) {
      if (!patient) return "Paciente";
      if (typeof patient === "string") return patient;
      return (
        patient.full_name ||
        [patient.first_name, patient.last_name].filter(Boolean).join(" ") ||
        patient.name ||
        "Paciente"
      );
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
      time.textContent = `${this.formatTime(
        appointment.starts_at,
      )}–${this.formatTime(appointment.ends_at)}`;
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
      return DateTime.fromISO(value, { setZone: true })
        .setZone(TIME_ZONE)
        .setLocale("es-CO")
        .toFormat("h:mm a");
    },
    formatDateTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true })
        .setZone(TIME_ZONE)
        .setLocale("es-CO")
        .toFormat("dd/LL/yyyy h:mm a");
    },
    formatDayHeading(value) {
      return DateTime.fromISO(value, { zone: TIME_ZONE })
        .setLocale("es")
        .toFormat("cccc, d 'de' LLLL");
    },
    statusLabel(status) {
      return (
        {
          scheduled: "Programada",
          confirmed: "Confirmada",
          completed: "Completada",
          cancelled: "Cancelada",
          no_show: "No asistió",
        }[status] ||
        status ||
        "Sin estado"
      );
    },
    eventLabel(type) {
      return (
        {
          create: "Cita creada",
          edit: "Datos de la cita actualizados",
          professional: "Profesional modificado",
          time: "Horario modificado",
          status: "Estado actualizado",
          cancel: "Cita cancelada",
          completion: "Cita completada",
          no_show: "Paciente ausente",
          reschedule: "Cita reprogramada",
        }[type] || "Cita actualizada"
      );
    },
    eventChanges(event) {
      const previous = event.old_values || {};
      const next = event.new_values || {};
      const changes = [];
      const value = (key, formatter = (item) => item ?? "Sin asignar") =>
        `${formatter(previous[key])} → ${formatter(next[key])}`;
      const changed = (key) => previous[key] !== next[key];

      if (!event.old_values) {
        changes.push(
          `Paciente: ${this.resourceLabel("patient", next.patient_id)}`,
        );
        changes.push(
          `Profesional: ${this.resourceLabel(
            "professional",
            next.professional_id,
          )}`,
        );
        changes.push(
          `Servicio: ${this.resourceLabel("service", next.service_id)}`,
        );
        if (next.starts_at)
          changes.push(
            `Horario: ${this.formatDateTime(next.starts_at)}–${this.formatTime(
              next.ends_at,
            )}`,
          );
        if (next.status)
          changes.push(`Estado: ${this.statusLabel(next.status)}`);
        return changes;
      }

      if (changed("patient_id"))
        changes.push(
          `Paciente: ${value("patient_id", (id) =>
            this.resourceLabel("patient", id),
          )}`,
        );
      if (changed("professional_id"))
        changes.push(
          `Profesional: ${value("professional_id", (id) =>
            this.resourceLabel("professional", id),
          )}`,
        );
      if (changed("service_id"))
        changes.push(
          `Servicio: ${value("service_id", (id) =>
            this.resourceLabel("service", id),
          )}`,
        );
      if (changed("starts_at") || changed("ends_at")) {
        const interval = (start, end) =>
          start
            ? `${this.formatDateTime(start)}–${this.formatTime(end)}`
            : "Sin horario";
        changes.push(
          `Horario: ${interval(
            previous.starts_at,
            previous.ends_at,
          )} → ${interval(next.starts_at, next.ends_at)}`,
        );
      }
      if (changed("status"))
        changes.push(
          `Estado: ${this.statusLabel(previous.status)} → ${this.statusLabel(
            next.status,
          )}`,
        );
      if (changed("notes")) changes.push("Notas administrativas actualizadas");
      return changes;
    },
    resourceLabel(type, id) {
      if (!id) return "Sin asignar";
      const current = this.detail[type];
      if (current && String(current.id) === String(id))
        return this.relationName(current);
      const collection =
        type === "patient"
          ? this.patients
          : type === "professional"
          ? this.professionals
          : this.services;
      const match = collection.find((item) => String(item.id) === String(id));
      return match ? this.relationName(match) : `ID ${id}`;
    },
  },
};
</script>

<style src="styles/agendaStyles.css" scoped></style>
