<template>
  <main class="encounters-page">
    <header class="page-heading">
      <div>
        <p class="eyebrow">LUMII · Módulo clínico</p>
        <h1>Visitas clínicas</h1>
        <p>Consulta las atenciones registradas para tu clínica.</p>
      </div>
      <button type="button" class="walk-in-button" @click="openWalkIn">
        Iniciar visita walk-in
      </button>
    </header>

    <div v-if="walkInOpen" class="walk-in-backdrop" @click.self="closeWalkIn">
      <section
        class="walk-in-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="walk-in-title"
      >
        <header class="walk-in-modal__header">
          <div>
            <p class="eyebrow">NUEVA ATENCIÓN</p>
            <h2 id="walk-in-title">Iniciar visita walk-in</h2>
          </div>
          <button type="button" aria-label="Cerrar" @click="closeWalkIn">×</button>
        </header>
        <form class="walk-in-form" @submit.prevent="submitWalkIn">
          <label>
            <span>Buscar paciente</span>
            <div class="patient-search">
              <input
                v-model.trim="walkInPatientSearch"
                type="search"
                placeholder="Nombre o identificación"
                @keyup.enter.prevent="searchWalkInPatients"
              >
              <button type="button" :disabled="walkInPatientsLoading" @click="searchWalkInPatients">
                {{ walkInPatientsLoading ? "Buscando..." : "Buscar" }}
              </button>
            </div>
          </label>
          <label>
            <span>Paciente</span>
            <select v-model.number="walkInForm.patient_id" required>
              <option value="">Selecciona un paciente</option>
              <option v-for="patient in walkInPatients" :key="patient.id" :value="patient.id">
                {{ walkInPatientName(patient) }}
                <template v-if="patient.identification_number"> · {{ patient.identification_number }}</template>
              </option>
            </select>
          </label>
          <label v-if="businessRole !== 'professional'">
            <span>Profesional <template v-if="businessRole !== 'professional'">(opcional)</template></span>
            <select v-model.number="walkInForm.professional_id">
              <option value="">Sin asignar (opcional)</option>
              <option v-for="person in walkInProfessionals" :key="person.id" :value="person.id">
                {{ person.name }}
              </option>
            </select>
          </label>
          <p v-else class="walk-in-assignment">
            Se asignará a tu ficha profesional activa.
          </p>
          <label>
            <span>Tipo de visita</span>
            <select v-model.number="walkInForm.encounter_type_id" required>
              <option value="">Selecciona un tipo</option>
              <option v-for="type in types" :key="type.id" :value="type.id">
                {{ type.name }}
              </option>
            </select>
          </label>
          <p v-if="walkInPatientsError" class="walk-in-error" role="alert">{{ walkInPatientsError }}</p>
          <p v-if="walkInError" class="walk-in-error" role="alert">{{ walkInError }}</p>
          <footer class="walk-in-actions">
            <button type="button" class="secondary-button" :disabled="walkInSaving" @click="closeWalkIn">
              Cancelar
            </button>
            <button
              type="submit"
              :disabled="walkInSaving || !walkInForm.patient_id || !walkInForm.encounter_type_id"
            >
              {{ walkInSaving ? "Iniciando..." : "Iniciar consulta" }}
            </button>
          </footer>
        </form>
      </section>
    </div>

    <section class="date-navigation" aria-label="Fecha de visitas">
      <button type="button" aria-label="Día anterior" @click="moveDate(-1)">‹</button>
      <label>
        <span>Visitas del día</span>
        <input v-model="filters.date" type="date" @change="applyFilters">
      </label>
      <button type="button" aria-label="Día siguiente" @click="moveDate(1)">›</button>
      <button type="button" class="today-button" @click="goToday">Hoy</button>
    </section>

    <p v-if="timezoneWarning || optionsError" class="warning-message" role="status">
      {{ timezoneWarning || optionsError }}
    </p>
    <p v-if="selectedEncounterId" class="selected-notice" role="status">
      La visita iniciada desde agenda está resaltada en la lista.
    </p>

    <section class="filters" aria-label="Filtros de visitas">
      <label>
        <span>Buscar paciente</span>
        <input
          v-model.trim="filters.search"
          type="search"
          placeholder="Nombre o identificación"
          @keyup.enter="applyFilters"
        >
      </label>
      <label>
        <span>Profesional</span>
        <select v-model="filters.professional_id" @change="applyFilters">
          <option value="">Todos</option>
          <option v-for="person in professionals" :key="person.id" :value="String(person.id)">
            {{ person.name }}
          </option>
        </select>
      </label>
      <label>
        <span>Tipo</span>
        <select v-model="filters.encounter_type_id" @change="applyFilters">
          <option value="">Todos</option>
          <option v-for="type in types" :key="type.id" :value="String(type.id)">
            {{ type.name }}
          </option>
        </select>
      </label>
      <label>
        <span>Estado</span>
        <select v-model="filters.status" @change="applyFilters">
          <option value="">Todos</option>
          <option v-for="status in statuses" :key="status.value" :value="status.value">
            {{ status.label }}
          </option>
        </select>
      </label>
      <button type="button" class="filter-button" :disabled="loading" @click="applyFilters">
        Buscar
      </button>
    </section>

    <p v-if="error" class="state-message error" role="alert">{{ error }}</p>
    <p v-else-if="loading" class="state-message" role="status">Cargando visitas...</p>
    <p v-else-if="encounters.length === 0" class="state-message">
      No hay visitas para esta fecha y estos filtros.
    </p>

    <div v-else class="table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">Hora</th>
            <th scope="col">Paciente</th>
            <th scope="col">Profesional</th>
            <th scope="col">Tipo</th>
            <th scope="col">Estado</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="encounter in encounters"
            :key="encounter.id"
            :class="{ 'selected-row': String(encounter.id) === selectedEncounterId }"
          >
            <td data-label="Hora">{{ formatTime(encounter.starts_at) }}</td>
            <td data-label="Paciente">
              <router-link :to="`/ortho/encounters/${encounter.id}`">
                {{ patientName(encounter) }}
              </router-link>
              <small v-if="encounter.patient?.identification_number">
                {{ encounter.patient.identification_number }}
              </small>
            </td>
            <td data-label="Profesional">{{ encounter.professional?.name || "Sin asignar" }}</td>
            <td data-label="Tipo">{{ encounter.type?.name || "Sin tipo" }}</td>
            <td data-label="Estado">
              <span class="status-pill" :class="`status-${encounter.state?.name || 'unknown'}`">
                {{ statusLabel(encounter.state?.name) }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
      <nav class="pagination" aria-label="Paginación de visitas">
        <span>{{ total }} visitas · Página {{ currentPage }} de {{ lastPage }}</span>
        <div>
          <button type="button" :disabled="loading || currentPage <= 1" @click="changePage(-1)">
            Anterior
          </button>
          <button type="button" :disabled="loading || currentPage >= lastPage" @click="changePage(1)">
            Siguiente
          </button>
        </div>
      </nav>
    </div>
  </main>
</template>

<script>
import encountersApi from "api/encounters/index.js";
import businessApi from "api/business/index.js";
import professionalApi from "api/professional/index.js";
import patientApi from "api/patient/index.js";
import { getActiveBusinessId } from "auth_store/main.js";
import { getErrorMessage } from "api/errors.js";

const todayInTimezone = (timezone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const responseItems = (response) => {
  const data = response?.data?.data;
  return Array.isArray(data) ? data : data?.data || [];
};

export default {
  data() {
    return {
      encounters: [],
      currentPage: 1,
      lastPage: 1,
      total: 0,
      professionals: [],
      types: [],
      loading: false,
      error: "",
      optionsError: "",
      timezoneWarning: "",
      selectedEncounterId: "",
      businessRole: "",
      walkInOpen: false,
      walkInForm: { patient_id: "", professional_id: "", encounter_type_id: "" },
      walkInPatientSearch: "",
      walkInPatients: [],
      walkInPatientsLoading: false,
      walkInPatientsError: "",
      walkInSaving: false,
      walkInError: "",
      walkInIdempotencyKey: "",
      timezone: "America/Bogota",
      statuses: [
        { value: "programado", label: "Programado" },
        { value: "en_atencion", label: "En atención" },
        { value: "en_proceso", label: "En atención" },
        { value: "pendiente_completar", label: "Pendiente de completar" },
        { value: "finalizado", label: "Finalizado" },
        { value: "cancelado", label: "Cancelado" },
      ],
      filters: {
        date: todayInTimezone("America/Bogota"),
        search: "",
        professional_id: "",
        encounter_type_id: "",
        status: "",
      },
    };
  },
  async created() {
    await Promise.all([this.loadBusinessTimezone(), this.loadOptions()]);
    this.filters.date = /^\d{4}-\d{2}-\d{2}$/.test(this.$route.query.date || "")
      ? this.$route.query.date
      : todayInTimezone(this.timezone);
    this.selectedEncounterId = String(this.$route.query.encounter_id || "");
    await this.loadEncounters();
  },
  computed: {
    walkInProfessionals() {
      return this.professionals.filter((person) => person.status !== false);
    },
  },
  watch: {
    "walkInForm.patient_id"() {
      this.walkInIdempotencyKey = "";
    },
    "walkInForm.professional_id"() {
      this.walkInIdempotencyKey = "";
    },
    "walkInForm.encounter_type_id"() {
      this.walkInIdempotencyKey = "";
    },
  },
  methods: {
    async openWalkIn() {
      this.walkInOpen = true;
      this.walkInError = "";
      this.walkInPatientsError = "";
      this.walkInIdempotencyKey = "";
      this.walkInForm = { patient_id: "", professional_id: "", encounter_type_id: "" };
      this.walkInPatientSearch = "";
      await this.searchWalkInPatients();
    },
    closeWalkIn() {
      if (this.walkInSaving) return;
      this.walkInOpen = false;
    },
    async searchWalkInPatients() {
      this.walkInPatientsLoading = true;
      this.walkInPatientsError = "";
      try {
        const response = await patientApi.getPatients({
          search: this.walkInPatientSearch,
          status: true,
          per_page: 50,
        });
        const patients = responseItems(response);
        const selected = this.walkInPatients.find(
          (patient) => String(patient.id) === String(this.walkInForm.patient_id)
        );
        this.walkInPatients = selected &&
          !patients.some((patient) => String(patient.id) === String(selected.id))
          ? [selected, ...patients]
          : patients;
      } catch (error) {
        this.walkInPatients = [];
        this.walkInPatientsError = getErrorMessage(error);
      } finally {
        this.walkInPatientsLoading = false;
      }
    },
    walkInPatientName(patient) {
      return patient.full_name || [patient.first_name, patient.last_name].filter(Boolean).join(" ") || "Paciente";
    },
    async submitWalkIn() {
      if (this.walkInSaving || !this.walkInForm.patient_id || !this.walkInForm.encounter_type_id) return;
      if (!this.walkInIdempotencyKey) {
        this.walkInIdempotencyKey = window.crypto?.randomUUID
          ? window.crypto.randomUUID()
          : `walk-in-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      }
      this.walkInSaving = true;
      this.walkInError = "";
      try {
        const response = await encountersApi.startWalkIn({
          patient_id: Number(this.walkInForm.patient_id),
          ...(this.walkInForm.professional_id
            ? { professional_id: Number(this.walkInForm.professional_id) }
            : {}),
          encounter_type_id: Number(this.walkInForm.encounter_type_id),
        }, this.walkInIdempotencyKey);
        const encounter = response?.data?.data || response?.data || response;
        if (!encounter?.id) throw new Error("El servidor no devolvió la visita iniciada.");
        await this.$router.push({
          path: `/ortho/encounters/${encounter.id}`,
          query: { date: this.filters.date },
        });
      } catch (error) {
        this.walkInError = getErrorMessage(error);
      } finally {
        this.walkInSaving = false;
      }
    },
    async loadBusinessTimezone() {
      try {
        const response = await businessApi.list();
        const businesses = response?.data?.data || response?.data || [];
        const activeBusiness = businesses.find(
          (item) => String(item.id) === String(getActiveBusinessId())
        );
        if (activeBusiness?.timezone) this.timezone = activeBusiness.timezone;
        this.businessRole = activeBusiness?.pivot?.role || activeBusiness?.role || "";
      } catch (error) {
        this.timezoneWarning = `No se pudo leer la zona horaria de la clínica; se usará America/Bogota. ${getErrorMessage(error)}`;
      }
    },
    async loadOptions() {
      try {
        const [professionalsResponse, typesResponse] = await Promise.all([
          professionalApi.getProfessionals({ per_page: 100 }),
          encountersApi.getEncounterTypes({ status: true }),
        ]);
        this.professionals = responseItems(professionalsResponse);
        this.types = responseItems(typesResponse);
      } catch (error) {
        this.optionsError = getErrorMessage(error);
      }
    },
    async loadEncounters() {
      this.loading = true;
      this.error = "";
      try {
        const response = await encountersApi.getEncounters({
          ...this.filters,
          page: this.currentPage,
          per_page: 25,
        });
        const page = [
          response?.data?.data,
          response?.data,
          response,
        ].find((candidate) =>
          candidate &&
          !Array.isArray(candidate) &&
          Array.isArray(candidate.data) &&
          candidate.current_page !== undefined
        ) || {};
        this.encounters = page.data || [];
        this.currentPage = page.current_page || 1;
        this.lastPage = page.last_page || 1;
        this.total = page.total || 0;
      } catch (error) {
        this.encounters = [];
        this.currentPage = 1;
        this.lastPage = 1;
        this.total = 0;
        this.error = getErrorMessage(error);
      } finally {
        this.loading = false;
      }
    },
    applyFilters() {
      this.currentPage = 1;
      this.loadEncounters();
    },
    changePage(amount) {
      this.currentPage += amount;
      this.loadEncounters();
    },
    moveDate(amount) {
      const date = new Date(`${this.filters.date}T12:00:00`);
      date.setDate(date.getDate() + amount);
      this.filters.date = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
      ].join("-");
      this.applyFilters();
    },
    goToday() {
      this.filters.date = todayInTimezone(this.timezone);
      this.applyFilters();
    },
    patientName(encounter) {
      const patient = encounter.patient;
      return patient?.full_name || [patient?.first_name, patient?.last_name].filter(Boolean).join(" ") || "Paciente";
    },
    formatTime(value) {
      if (!value) return "—";
      return new Intl.DateTimeFormat("es-CO", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: this.timezone,
      }).format(new Date(value));
    },
    statusLabel(value) {
      return this.statuses.find((item) => item.value === value)?.label || value || "Sin estado";
    },
  },
};
</script>

<style scoped>
.encounters-page {
  width: min(1200px, 100%);
  margin: 0 auto;
  padding: var(--space-5);
}

.page-heading h1 {
  margin: 0;
  font-size: clamp(1.7rem, 3vw, 2.25rem);
}

.page-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.walk-in-button,
.walk-in-actions button {
  min-height: 2.75rem;
  padding: 0 var(--space-4);
}

.walk-in-button,
.walk-in-actions button[type="submit"] {
  border: 0;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #fff;
  font-weight: 600;
}

.walk-in-backdrop {
  position: fixed;
  z-index: 1000;
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--space-4);
  background: rgb(17 24 39 / 55%);
}

.walk-in-modal {
  width: min(34rem, 100%);
  max-height: min(90vh, 48rem);
  overflow: auto;
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-lg);
}

.walk-in-modal__header,
.walk-in-actions,
.patient-search {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.walk-in-modal__header h2 {
  margin: 0;
  font-size: var(--text-lg);
}

.walk-in-modal__header > button {
  min-width: 2.5rem;
  min-height: 2.5rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  font-size: 1.4rem;
}

.walk-in-form {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-4);
}

.walk-in-form label {
  display: grid;
  gap: var(--space-2);
}

.walk-in-form label > span {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 600;
}

.patient-search input {
  min-width: 0;
  flex: 1;
}

.patient-search button {
  min-height: 2.5rem;
  padding: 0 var(--space-3);
}

.walk-in-error {
  margin: 0;
  color: var(--color-danger, #a52828);
}

.walk-in-actions {
  justify-content: flex-end;
  margin-top: var(--space-2);
}

.walk-in-actions .secondary-button {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.page-heading p:not(.eyebrow) {
  color: var(--color-text-secondary);
}

.eyebrow {
  color: var(--color-primary);
  font-size: var(--text-sm);
  font-weight: 700;
}

.date-navigation {
  display: flex;
  align-items: end;
  gap: var(--space-2);
  margin: var(--space-5) 0 var(--space-4);
}

.date-navigation label,
.filters label {
  display: grid;
  flex: 1;
  gap: var(--space-2);
}

.date-navigation label span,
.filters label span {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.date-navigation button,
.filters button {
  min-height: 2.75rem;
  padding: 0 var(--space-3);
}

.today-button,
.filter-button {
  white-space: nowrap;
}

.filters {
  display: grid;
  grid-template-columns: minmax(200px, 2fr) repeat(3, minmax(130px, 1fr)) auto;
  align-items: end;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.state-message {
  padding: var(--space-4);
  color: var(--color-text-secondary);
}

.selected-notice {
  color: var(--color-primary);
  font-weight: 600;
}

.selected-row {
  background: var(--color-secondary);
}

.error {
  color: var(--color-danger, #a52828);
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-top: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.pagination div {
  display: flex;
  gap: var(--space-2);
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

th,
td {
  padding: var(--space-3) var(--space-4);
  border-bottom: 1px solid var(--color-border);
}

th {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 600;
}

tbody tr:last-child td {
  border-bottom: 0;
}

td strong,
td small {
  display: block;
}

td a {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

td small {
  margin-top: 0.2rem;
  color: var(--color-text-muted);
}

.status-pill {
  display: inline-flex;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.status-en_atencion,
.status-en_proceso {
  background: var(--color-secondary);
  color: var(--color-primary);
}

.status-finalizado {
  color: var(--color-success, #26734d);
}

@media (max-width: 760px) {
  .encounters-page {
    padding: var(--space-3);
  }

  .filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .page-heading {
    flex-direction: column;
  }

  .walk-in-button {
    width: 100%;
  }

  .filters label:first-child {
    grid-column: 1 / -1;
  }

  .filter-button {
    grid-column: 1 / -1;
  }

  .table-wrap {
    overflow: visible;
    border: 0;
  }

  table,
  tbody,
  tr,
  td {
    display: block;
    width: 100%;
  }

  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
  }

  tbody {
    display: grid;
    gap: var(--space-3);
  }

  tbody tr {
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
  }

  td {
    display: grid;
    grid-template-columns: 7rem 1fr;
    gap: var(--space-2);
    padding: var(--space-2) 0;
    border: 0;
  }

  td::before {
    content: attr(data-label);
    color: var(--color-text-muted);
    font-size: var(--text-sm);
  }
}
</style>
