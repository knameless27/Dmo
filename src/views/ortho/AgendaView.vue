<template>
  <main class="agenda-page">
    <header class="agenda-heading">
      <div>
        <p class="eyebrow">LUMII Ortho</p>
        <h1>Agenda</h1>
      </div>
      <button class="primary" type="button" @click="openCreate()">Nueva cita</button>
    </header>

    <section class="agenda-filters" aria-label="Filtros de agenda">
      <label>Profesional
        <select v-model="filters.professional_id" aria-label="Filtrar por profesional" @change="filtersChanged">
          <option value="">Todos los profesionales</option>
          <option v-for="professional in professionals" :key="professional.id" :value="String(professional.id)">
            {{ professional.name }}
          </option>
        </select>
      </label>
      <label>Servicio
        <select v-model="filters.service_id" aria-label="Filtrar por servicio" @change="filtersChanged">
          <option value="">Todos los servicios</option>
          <option v-for="service in services" :key="service.id" :value="String(service.id)">
            {{ service.name }}
          </option>
        </select>
      </label>
      <label>Estado
        <select v-model="filters.status" aria-label="Filtrar por estado" @change="filtersChanged">
          <option value="">Todos los estados</option>
          <option value="scheduled">Programada</option>
          <option value="confirmed">Confirmada</option>
          <option value="completed">Completada</option>
          <option value="cancelled">Cancelada</option>
          <option value="no_show">No asistió</option>
        </select>
      </label>
    </section>

    <p v-if="feedback" class="agenda-feedback" :class="{ 'agenda-feedback-error': feedbackError }" role="status">{{ feedback }}</p>
    <p v-if="optionsError" class="agenda-error" role="alert">{{ optionsError }}</p>

    <section class="agenda-mobile-day" aria-label="Citas del día">
      <div class="mobile-day-heading">
        <h2>{{ formatDayHeading(selectedDate) }}</h2>
        <label>Elegir día<input v-model="selectedDate" type="date" aria-label="Elegir día de agenda" @change="loadDailyAppointments" /></label>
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

    <MainModal :showModal="formOpen" :defaultButton="false" @close-modal="closeForm">
      <div class="agenda-modal">
        <h2>{{ formHeading }}</h2>
        <form class="appointment-form" @submit.prevent="saveAppointment">
          <label v-if="formMode !== 'reschedule'">Buscar paciente
            <input
              v-model="patientSearch"
              type="search"
              placeholder="Buscar por nombre, identificación o teléfono"
              aria-label="Buscar paciente"
              @input="schedulePatientSearch"
            />
          </label>
          <StateMessage v-if="patientSearchLoading" kind="loading" message="Buscando pacientes..." />
          <StateMessage v-else-if="patientSearchError" kind="error" :message="patientSearchError" />
          <StateMessage v-else-if="patientSearch && patients.length === 0" kind="empty" message="No se encontraron pacientes." />
          <label v-if="formMode !== 'reschedule'">Paciente
            <select v-model="form.patient_id" required aria-label="Paciente">
              <option value="" disabled>Selecciona un paciente</option>
              <option v-for="patient in patients" :key="patient.id" :value="String(patient.id)">{{ patientName(patient) }}</option>
            </select>
          </label>
          <label>Profesional
            <select v-model="form.professional_id" required aria-label="Profesional" @change="loadSlots(true)">
              <option value="" disabled>Selecciona un profesional</option>
              <option v-for="professional in professionals" :key="professional.id" :value="String(professional.id)">
                {{ professional.name }}
              </option>
            </select>
          </label>
          <label>Servicio
            <select v-model="form.service_id" required aria-label="Servicio" @change="serviceChanged">
              <option value="" disabled>Selecciona un servicio</option>
              <option v-for="service in services" :key="service.id" :value="String(service.id)">
                {{ service.name }} · {{ service.duration_minutes }} min
              </option>
            </select>
          </label>
          <label>Fecha
            <input v-model="form.date" type="date" required aria-label="Fecha de la cita" @change="loadSlots(true)" />
          </label>
          <label>Horario disponible
            <select v-model="form.slotStart" required aria-label="Horario disponible" :disabled="slotsLoading || !form.professional_id || !form.service_id || !form.date">
              <option value="" disabled>{{ slotsLoading ? "Buscando horarios..." : "Selecciona un horario" }}</option>
              <option v-for="slot in slots" :key="slot.starts_at" :value="slot.starts_at">
                {{ slot.local_start }}–{{ slot.local_end }}
              </option>
            </select>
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
          <StateMessage v-if="slotsError" kind="error" :message="slotsError" />
          <StateMessage v-else-if="slotsLoading" kind="loading" message="Consultando horarios..." />
          <StateMessage v-else-if="slotsRequested && slots.length === 0" kind="empty" message="No hay horarios disponibles para esta combinación." />
          <label v-if="formMode === 'reschedule'">Motivo de reprogramación
            <input v-model.trim="form.reason" maxlength="1000" aria-label="Motivo de reprogramación" />
          </label>
          <label v-if="formMode !== 'reschedule'">Notas
            <textarea v-model.trim="form.notes" maxlength="5000" aria-label="Notas de la cita"></textarea>
          </label>
          <p v-if="formError" class="agenda-error" role="alert">{{ formError }}</p>
          <div class="modal-actions">
            <button type="button" @click="closeForm">Cerrar</button>
            <button class="primary" type="submit" :disabled="saving || !form.slotStart || slotsLoading">
              {{ saving ? "Guardando..." : formMode === "reschedule" ? "Reprogramar cita" : "Guardar cita" }}
            </button>
          </div>
        </form>
      </div>
    </MainModal>

    <MainModal :showModal="detailOpen" :defaultButton="false" @close-modal="detailOpen = false">
      <div class="agenda-modal">
        <h2>Detalle de la cita</h2>
        <StateMessage v-if="detailLoading" kind="loading" message="Cargando detalle..." />
        <StateMessage v-else-if="detailError" kind="error" :message="detailError" />
        <template v-else-if="detail.id">
          <p><strong>Paciente:</strong> {{ patientName(detail.patient) }}</p>
          <p><strong>Profesional:</strong> {{ relationName(detail.professional) }}</p>
          <p><strong>Servicio:</strong> {{ relationName(detail.service) }}</p>
          <p><strong>Fecha:</strong> {{ formatDateTime(detail.starts_at) }}–{{ formatTime(detail.ends_at) }}</p>
          <p><strong>Estado:</strong> <span class="status-pill" :class="`status-${detail.status}`">{{ statusLabel(detail.status) }}</span></p>
          <p><strong>Notas:</strong> {{ detail.notes || "Sin notas" }}</p>
          <p v-if="detail.reason"><strong>Motivo:</strong> {{ detail.reason }}</p>
          <section v-if="detail.events?.length" class="appointment-history" aria-label="Historial de cambios">
            <h3>Historial de cambios</h3>
            <ol>
              <li v-for="event in detail.events" :key="event.id">
                <p>
                  <strong>{{ eventLabel(event.event_type) }}</strong>
                  <span> · {{ event.actor?.name || "Usuario del negocio" }}</span>
                  <time :datetime="event.created_at"> · {{ formatDateTime(event.created_at) }}</time>
                </p>
                <ul v-if="eventChanges(event).length">
                  <li v-for="change in eventChanges(event)" :key="change">{{ change }}</li>
                </ul>
                <p v-if="event.reason"><strong>Motivo:</strong> {{ event.reason }}</p>
              </li>
            </ol>
          </section>
          <div v-if="['scheduled', 'confirmed'].includes(detail.status)" class="detail-actions">
            <button type="button" @click="openEdit(detail)">Editar</button>
            <button type="button" @click="openReschedule(detail)">Reprogramar</button>
            <button v-if="detail.status === 'scheduled'" type="button" @click="updateStatus('confirmed')">Confirmar</button>
            <button v-if="detail.status === 'scheduled' || detail.status === 'confirmed'" type="button" @click="updateStatus('completed')">Completar</button>
            <button v-if="detail.status === 'scheduled' || detail.status === 'confirmed'" type="button" @click="updateStatus('no_show')">No asistió</button>
            <button type="button" class="danger" @click="openCancel">Cancelar cita</button>
          </div>
          <button type="button" @click="detailOpen = false">Cerrar</button>
        </template>
      </div>
    </MainModal>

    <MainModal :showModal="cancelOpen" :defaultButton="false" @close-modal="cancelOpen = false">
      <div class="agenda-modal">
        <h2>Cancelar cita</h2>
        <p>Esta acción no se puede deshacer.</p>
        <label>Motivo (opcional)<textarea v-model.trim="cancelReason" maxlength="1000" aria-label="Motivo de cancelación"></textarea></label>
        <p v-if="cancelError" class="agenda-error" role="alert">{{ cancelError }}</p>
        <div class="modal-actions">
          <button type="button" @click="cancelOpen = false">Volver</button>
          <button type="button" class="danger" :disabled="saving" @click="cancelAppointment">{{ saving ? "Cancelando..." : "Confirmar cancelación" }}</button>
        </div>
      </div>
    </MainModal>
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
import patientApi from "api/patient/index.js";
import professionalApi from "api/professional/index.js";
import serviceApi from "api/service/index.js";
import MainModal from "@/components/MainModal.vue";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";

const TIME_ZONE = "America/Bogota";
const emptyForm = () => ({
  patient_id: "",
  professional_id: "",
  service_id: "",
  duration_minutes: null,
  date: DateTime.now().setZone(TIME_ZONE).toISODate(),
  slotStart: "",
  notes: "",
  reason: "",
});

const responseList = (response) => response?.data?.data || response?.data || [];
const responseItem = (response) => response?.data?.data || response?.data || response || {};

export default {
  name: "AgendaView",
  components: { FullCalendar, MainModal, StateMessage },
  data() {
    return {
      appointments: [],
      dailyAppointments: [],
      patients: [],
      patientSearch: "",
      patientSearchLoading: false,
      patientSearchError: "",
      patientSearchTimer: null,
      patientSearchSequence: 0,
      professionals: [],
      services: [],
      filters: { professional_id: "", service_id: "", status: "" },
      selectedDate: DateTime.now().setZone(TIME_ZONE).toISODate(),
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
      formError: "",
      slotsError: "",
      slotsLoading: false,
      slotsRequested: false,
      slotsRequestSequence: 0,
      slots: [],
      formMode: "create",
      form: emptyForm(),
      detail: {},
      cancelReason: "",
      cancelError: "",
      feedback: "",
      feedbackError: false,
      feedbackTimer: null,
    };
  },
  computed: {
    formHeading() {
      if (this.formMode === "edit") return "Editar cita";
      if (this.formMode === "reschedule") return "Reprogramar cita";
      return "Nueva cita";
    },
    calendarOptions() {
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
        allDaySlot: false,
        slotMinTime: "06:00:00",
        slotMaxTime: "22:00:00",
        height: "auto",
        nowIndicator: true,
        navLinks: true,
        editable: true,
        eventDurationEditable: false,
        events: this.fetchCalendarEvents,
        eventDidMount: ({ el, event }) => {
          el.dataset.appointmentId = event.id;
        },
        dateClick: this.calendarDateClick,
        eventClick: ({ event }) => this.openDetail(event.extendedProps.appointment),
        eventDrop: this.calendarEventDrop,
        eventClassNames: ({ event }) => [`status-${event.extendedProps.appointment?.status || "scheduled"}`],
      };
    },
  },
  created() {
    this.loadOptions();
    this.loadDailyAppointments();
  },
  beforeUnmount() {
    clearTimeout(this.feedbackTimer);
    clearTimeout(this.patientSearchTimer);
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
        successCallback(this.appointments.map((appointment) => ({
          id: String(appointment.id),
          title: `${this.patientName(appointment.patient)} · ${this.relationName(appointment.service)}`,
          start: appointment.starts_at,
          end: appointment.ends_at,
          editable: ["scheduled", "confirmed"].includes(appointment.status),
          extendedProps: { appointment },
        })));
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
      const date = DateTime.fromISO(info.dateStr, { zone: TIME_ZONE });
      this.openCreate(date.toISODate());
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
      this.form = { ...emptyForm(), date };
      this.patientSearch = "";
      this.slots = [];
      this.slotsRequested = false;
      this.formError = "";
      this.formOpen = true;
      this.searchPatients();
    },
    async openEdit(appointment) {
      this.detailOpen = false;
      this.formMode = "edit";
      const item = appointment?.id ? appointment : {};
      this.form = {
        patient_id: String(item.patient_id || item.patient?.id || ""),
        professional_id: String(item.professional_id || item.professional?.id || ""),
        service_id: String(item.service_id || item.service?.id || ""),
        duration_minutes: Number(item.duration_minutes) || null,
        date: DateTime.fromISO(item.starts_at, { setZone: true }).setZone(TIME_ZONE).toISODate(),
        slotStart: item.starts_at,
        notes: item.notes || "",
        reason: "",
      };
      this.detail = item;
      this.patientSearch = item.patient ? this.patientName(item.patient) : "";
      this.patients = item.patient ? [item.patient] : [];
      this.formError = "";
      this.formOpen = true;
      this.searchPatients();
      await this.loadSlots();
      this.keepCurrentSlot(item);
    },
    async openReschedule(appointment) {
      this.detailOpen = false;
      const item = appointment?.id ? appointment : {};
      this.formMode = "reschedule";
      this.form = {
        patient_id: String(item.patient_id || item.patient?.id || ""),
        professional_id: String(item.professional_id || item.professional?.id || ""),
        service_id: String(item.service_id || item.service?.id || ""),
        duration_minutes: Number(item.duration_minutes) || null,
        date: DateTime.fromISO(item.starts_at, { setZone: true }).setZone(TIME_ZONE).toISODate(),
        slotStart: "",
        notes: item.notes || "",
        reason: "",
      };
      this.detail = item;
      this.formError = "";
      this.formOpen = true;
      await this.loadSlots();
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
        if (this.formMode === "edit" && this.detail.patient &&
            !this.patients.some((patient) => String(patient.id) === String(this.detail.patient.id))) {
          this.patients.unshift(this.detail.patient);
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
    serviceChanged() {
      const selectedService = this.services.find((service) => String(service.id) === String(this.form.service_id));
      this.form.duration_minutes = Number(selectedService?.duration_minutes) || null;
      this.loadSlots(true);
    },
    closeForm() {
      this.formOpen = false;
    },
    async loadSlots(resetSelection = false) {
      const requestSequence = ++this.slotsRequestSequence;
      this.slots = [];
      this.slotsLoading = false;
      if (resetSelection) this.form.slotStart = "";
      this.slotsError = "";
      this.slotsRequested = false;
      if (!this.form.professional_id || !this.form.service_id || !this.form.date) return;
      this.slotsLoading = true;
      this.slotsRequested = true;
      try {
        const response = await appointmentApi.getAvailabilitySlots({
          professional_id: this.form.professional_id,
          service_id: this.form.service_id,
          date: this.form.date,
        });
        if (requestSequence !== this.slotsRequestSequence) return;
        this.slots = responseList(response);
        if (this.formMode === "edit") this.keepCurrentSlot(this.detail);
      } catch (error) {
        if (requestSequence === this.slotsRequestSequence) {
          this.slotsError = error.userMessage || error.response?.data?.message || "No fue posible consultar los horarios disponibles.";
          showErrorToast(error, "No fue posible consultar los horarios disponibles.");
        }
      } finally {
        if (requestSequence === this.slotsRequestSequence) this.slotsLoading = false;
      }
    },
    keepCurrentSlot(appointment) {
      if (!appointment?.starts_at || this.slots.some((slot) => slot.starts_at === appointment.starts_at)) return;
      const localStart = DateTime.fromISO(appointment.starts_at, { setZone: true }).setZone(TIME_ZONE);
      const localEnd = DateTime.fromISO(appointment.ends_at, { setZone: true }).setZone(TIME_ZONE);
      this.slots.unshift({
        starts_at: appointment.starts_at,
        ends_at: appointment.ends_at,
        local_start: localStart.toFormat("HH:mm"),
        local_end: localEnd.toFormat("HH:mm"),
      });
    },
    async saveAppointment() {
      const slot = this.slots.find((item) => item.starts_at === this.form.slotStart);
      if (!slot) {
        this.formError = "Selecciona un horario disponible.";
        return;
      }
      this.saving = true;
      this.formError = "";
      const startsAt = DateTime.fromISO(slot.starts_at, { setZone: true }).toUTC().toISO();
      const durationMinutes = Number(this.form.duration_minutes);
      const hasDuration = Number.isFinite(durationMinutes) && durationMinutes > 0;
      try {
        if (this.formMode === "reschedule") {
          const payload = {
            starts_at: startsAt,
            professional_id: this.form.professional_id,
            service_id: this.form.service_id,
            reason: this.form.reason || undefined,
          };
          if (hasDuration) payload.duration_minutes = durationMinutes;
          await appointmentApi.rescheduleAppointment(this.detail.id, payload);
        } else {
          const payload = {
            patient_id: this.form.patient_id,
            professional_id: this.form.professional_id,
            service_id: this.form.service_id,
            starts_at: startsAt,
            notes: this.form.notes,
          };
          if (hasDuration) payload.duration_minutes = durationMinutes;
          if (this.formMode === "edit") await appointmentApi.updateAppointment(this.detail.id, payload);
          else await appointmentApi.createAppointment(payload);
        }
        const savedMode = this.formMode;
        this.selectedDate = this.form.date;
        this.closeForm();
        this.showFeedback(savedMode === "reschedule" ? "Cita reprogramada correctamente." : savedMode === "edit" ? "Cambios guardados." : "Cita creada correctamente.");
        await this.reloadAppointments();
      } catch (error) {
        this.formError = this.errorMessage(error, "No fue posible guardar la cita. Verifica que el horario esté disponible.");
        showErrorToast(error, "No fue posible guardar la cita. Verifica que el horario esté disponible.");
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
    async cancelAppointment() {
      this.saving = true;
      this.cancelError = "";
      try {
        await appointmentApi.cancelAppointment(this.detail.id, this.cancelReason);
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
    patientName(patient) {
      return this.relationName(patient) || "Paciente";
    },
    formatTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).toFormat("HH:mm");
    },
    formatDateTime(value) {
      if (!value) return "";
      return DateTime.fromISO(value, { setZone: true }).setZone(TIME_ZONE).toFormat("dd/LL/yyyy HH:mm");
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
  width: min(1200px, 100%);
  box-sizing: border-box;
  margin: 0 auto;
  padding: 2rem clamp(1rem, 3vw, 2.5rem);
  gap: 1rem;
  color: var(--color-text-primary);
}
.agenda-heading, .mobile-day-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
.agenda-heading h1, .mobile-day-heading h2 { margin: 0; color: var(--color-text-primary); }
.eyebrow { margin: 0 0 .25rem; color: var(--color-primary); font-size: .8rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
.primary { padding: .7rem 1rem; background: var(--color-primary); color: var(--color-surface); font-size: 1rem; font-weight: 700; }
.agenda-filters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .75rem; }
.agenda-filters label, .appointment-form label, .mobile-day-heading label, .agenda-modal > label {
  display: grid; gap: .4rem; color: var(--color-text-primary); font-size: .9rem; font-weight: 600;
}
.agenda-filters select, .appointment-form select, .appointment-form input, .appointment-form textarea, .mobile-day-heading input, .agenda-modal textarea {
  box-sizing: border-box; width: 100%; min-height: 2.8rem; padding: .65rem .75rem; border: 1px solid var(--color-border); border-radius: .5rem; background: var(--color-surface); color: var(--color-text-primary); font: inherit;
}
.appointment-form textarea, .agenda-modal textarea { min-height: 5rem; resize: vertical; }
.agenda-mobile-day { display: none; }
.calendar-panel { padding: 1rem; border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); }
.agenda-feedback, .agenda-state, .agenda-error { margin: .5rem 0; padding: .8rem 1rem; border-radius: .5rem; background: var(--color-info-soft); color: var(--color-brand-950); }
.agenda-feedback-error { background: var(--color-danger-soft); color: var(--color-danger); }
.agenda-error { background: var(--color-danger-soft); color: var(--color-danger); }
.calendar-error { margin-bottom: .75rem; }
.agenda-modal { width: min(540px, 85vw); color: var(--color-text-primary); }
.agenda-modal h2 { margin-top: 0; color: var(--color-text-primary); }
.appointment-history { margin-top: 1rem; padding-top: .75rem; border-top: 1px solid var(--color-border); }
.appointment-history h3 { margin: 0 0 .5rem; font-size: 1rem; }
.appointment-history ol, .appointment-history ul { display: grid; gap: .45rem; padding-left: 1.25rem; }
.appointment-history p { margin: .25rem 0; }
.appointment-history time { color: var(--color-text-secondary); font-size: .85rem; }
.appointment-form { display: grid; gap: .85rem; }
.modal-actions, .detail-actions { display: flex; flex-wrap: wrap; gap: .6rem; justify-content: flex-end; margin-top: .5rem; }
.modal-actions button, .detail-actions button, .agenda-modal > button { padding: .65rem .85rem; font-size: .95rem; }
.danger { background: var(--color-danger-soft); color: var(--color-danger); }
.status-pill { display: inline-flex; width: fit-content; padding: .22rem .55rem; border-radius: 2rem; background: var(--color-surface-secondary); color: var(--color-text-secondary); font-size: .78rem; font-weight: 700; }
.status-confirmed { background: var(--color-success-soft); color: var(--color-success); }
.status-completed { background: var(--color-info-soft); color: var(--color-info); }
.status-cancelled { background: var(--color-danger-soft); color: var(--color-danger); }
.status-no_show { background: var(--color-warning-soft); color: #80590d; }
.status-scheduled { background: var(--color-info-soft); color: var(--color-info); }
:deep(.fc .fc-button-primary) { background: var(--color-primary); border-color: var(--color-primary); }
:deep(.fc .fc-button-primary:disabled) { background: var(--color-brand-300); border-color: var(--color-brand-300); }
:deep(.fc .fc-event) { border: 0; padding: 2px 4px; cursor: pointer; }
:deep(.fc .status-confirmed) { background: var(--color-success); }
:deep(.fc .status-completed) { background: var(--color-info); }
:deep(.fc .status-cancelled) { background: var(--color-danger); }
:deep(.fc .status-no_show) { background: var(--color-warning); }
@media (max-width: 700px) {
  .agenda-page { padding: 1.25rem .85rem; }
  .agenda-heading { align-items: flex-start; }
  .agenda-heading h1 { font-size: 1.7rem; }
  .agenda-heading .primary { font-size: .95rem; }
  .agenda-filters { grid-template-columns: 1fr; gap: .5rem; }
  .agenda-mobile-day { display: block; padding: 1rem; border-radius: var(--radius-lg); background: var(--color-surface); border: 1px solid var(--color-border); box-shadow: var(--shadow-sm); }
  .mobile-day-heading { align-items: flex-start; flex-direction: column; }
  .mobile-day-heading h2 { font-size: 1.15rem; text-transform: capitalize; }
  .mobile-day-heading label { display: flex; align-items: center; gap: .5rem; }
  .mobile-day-heading input { width: auto; min-height: 2.4rem; }
  .daily-appointments { display: grid; gap: .7rem; margin-top: .75rem; }
  .daily-card { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .55rem; padding: .8rem; border-left: 4px solid var(--color-primary); border-radius: .45rem; background: var(--color-surface-secondary); }
  .daily-card-main { display: grid; justify-items: start; gap: .2rem; padding: 0; background: transparent; color: var(--color-text-primary); text-align: left; font-size: .9rem; }
  .daily-card-main time { color: var(--color-primary); font-size: .84rem; font-weight: 700; }
  .daily-card-main span { color: var(--color-text-secondary); }
  .quiet-action { grid-column: 1 / -1; width: fit-content; padding: .35rem .6rem; background: transparent; color: var(--color-brand-700); font-size: .85rem; }
  .calendar-panel { display: none; }
  .agenda-modal { width: min(540px, 82vw); }
  .detail-actions { justify-content: flex-start; }
}
</style>
