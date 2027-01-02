<template>
  <article class="content-card intervention-card">
    <div class="section-heading">
      <div>
        <p class="eyebrow">PROCEDIMIENTOS</p>
        <h2>Intervenciones</h2>
      </div>
      <button v-if="manageable" type="button" @click="openCreate">
        Registrar intervención
      </button>
    </div>

    <p v-if="optionsError" class="resource-error" role="alert">{{ optionsError }}</p>
    <p v-if="interventions.length === 0" class="muted">
      No hay intervenciones registradas.
    </p>
    <ul v-else class="intervention-list">
      <li v-for="intervention in interventions" :key="intervention.id">
        <div>
          <div class="intervention-title">
            <strong>{{ intervention.name }}</strong>
            <span>
              {{ intervention.source === "catalog" ? "Catálogo" :
                intervention.source === "custom" ? "Personalizado" : "Histórico sin catálogo vinculado" }}
            </span>
          </div>
          <p v-if="intervention.description" class="intervention-description">
            {{ intervention.description }}
          </p>
          <p v-if="intervention.notes" class="intervention-notes">{{ intervention.notes }}</p>
          <small>
            {{ formatDateTime(intervention.performed_at) }}
            <span aria-hidden="true"> · </span>
            Responsable: {{ intervention.professional?.name || "No registrado" }}
          </small>
        </div>
        <button
          v-if="manageable"
          type="button"
          :aria-label="`Editar intervención ${intervention.name}`"
          @click="openEdit(intervention)"
        >
          Editar
        </button>
      </li>
    </ul>

    <form v-if="formOpen" class="intervention-form" @submit.prevent="save">
      <h3>{{ editingId ? "Editar intervención" : "Nueva intervención" }}</h3>
      <label>
        Origen del procedimiento
        <select v-model="form.source" :disabled="saving">
          <option value="catalog">Catálogo de la clínica</option>
          <option value="custom">Procedimiento personalizado</option>
        </select>
      </label>

      <label v-if="form.source === 'catalog'">
        Procedimiento
        <select v-model="form.procedureId" required :disabled="saving || loadingOptions">
          <option value="">Seleccionar procedimiento</option>
          <option
            v-for="procedure in procedures"
            :key="procedure.id"
            :value="String(procedure.id)"
            :disabled="procedure.status === false"
          >
            {{ procedure.name }}{{ procedure.status === false ? " · inactivo (snapshot)" : "" }}
          </option>
        </select>
      </label>

      <template v-else>
        <label>
          Nombre del procedimiento
          <input v-model="form.name" required maxlength="150" :disabled="saving" />
        </label>
        <label>
          Descripción
          <textarea v-model="form.description" maxlength="5000" rows="2" :disabled="saving"></textarea>
        </label>
      </template>

      <label>
        Profesional responsable
        <select v-model="form.professionalId" required :disabled="saving || Boolean(lockedProfessionalId)">
          <option value="">Seleccionar profesional</option>
          <option
            v-for="professional in professionals"
            :key="professional.id"
            :value="String(professional.id)"
            :disabled="professional.status === false"
          >
            {{ professional.name }}{{ professional.status === false ? " · inactivo" : "" }}
          </option>
        </select>
      </label>

      <label>
        Fecha y hora de realización
        <input v-model="form.performedAt" type="datetime-local" required :disabled="saving" />
      </label>
      <label>
        Observaciones
        <textarea v-model="form.notes" maxlength="10000" rows="3" :disabled="saving"></textarea>
      </label>

      <p v-if="formError" class="resource-error" role="alert">{{ formError }}</p>
      <div class="form-actions">
        <button type="submit" :disabled="saving || loadingOptions">
          {{ saving ? "Guardando..." : "Guardar intervención" }}
        </button>
        <button type="button" :disabled="saving" @click="cancel">Cancelar</button>
      </div>
    </form>
  </article>
</template>

<script>
import { DateTime } from "luxon";
import encountersApi from "api/encounters/index.js";
import proceduresApi from "api/procedures/index.js";
import professionalsApi from "api/professional/index.js";
import { getErrorMessage } from "api/errors.js";

const responseData = (response) => response?.data?.data || response?.data || response;
const responseItems = (response) => {
  const data = responseData(response);
  return Array.isArray(data) ? data : data?.data || [];
};

const blankForm = () => ({
  source: "catalog",
  procedureId: "",
  professionalId: "",
  name: "",
  description: "",
  performedAt: "",
  notes: "",
});

export default {
  name: "EncounterInterventionsPanel",
  props: {
    encounterId: { type: [String, Number], required: true },
    interventions: { type: Array, default: () => [] },
    manageable: { type: Boolean, default: false },
    timezone: { type: String, default: "America/Bogota" },
    defaultProfessionalId: { type: [String, Number], default: null },
    defaultProfessionalName: { type: String, default: "" },
    lockedProfessionalId: { type: [String, Number], default: null },
  },
  data() {
    return {
      procedures: [],
      professionals: [],
      form: blankForm(),
      formOpen: false,
      editingId: null,
      loadingOptions: false,
      saving: false,
      optionsError: "",
      formError: "",
      savePromise: null,
      beforeUnloadHandler: null,
    };
  },
  mounted() {
    this.beforeUnloadHandler = (event) => {
      if (!this.formOpen && !this.saving) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", this.beforeUnloadHandler);
  },
  beforeUnmount() {
    window.removeEventListener("beforeunload", this.beforeUnloadHandler);
  },
  methods: {
    newLocalDateTime() {
      const now = DateTime.now().setZone(this.timezone);
      return (now.isValid ? now : DateTime.now()).toFormat("yyyy-MM-dd'T'HH:mm");
    },
    toLocalDateTime(value) {
      if (!value) return "";
      const date = DateTime.fromISO(value, { setZone: true }).setZone(this.timezone);
      return date.isValid ? date.toFormat("yyyy-MM-dd'T'HH:mm") : "";
    },
    formatDateTime(value) {
      if (!value) return "Fecha no registrada";
      const date = DateTime.fromISO(value, { setZone: true }).setZone(this.timezone);
      return date.isValid ? date.setLocale("es-CO").toLocaleString(DateTime.DATETIME_MED) : "Fecha no válida";
    },
    async loadOptions() {
      this.loadingOptions = true;
      this.optionsError = "";
      const [proceduresResult, professionalsResult] = await Promise.allSettled([
        proceduresApi.getProcedures({ status: "true", per_page: 100 }),
        professionalsApi.getProfessionals({ status: "true", per_page: 100 }),
      ]);

      if (proceduresResult.status === "fulfilled") {
        this.procedures = responseItems(proceduresResult.value);
      } else {
        this.optionsError = getErrorMessage(proceduresResult.reason);
      }
      if (professionalsResult.status === "fulfilled") {
        this.professionals = responseItems(professionalsResult.value);
      } else {
        this.optionsError = [this.optionsError, getErrorMessage(professionalsResult.reason)]
          .filter(Boolean)
          .join(" ");
      }
      this.loadingOptions = false;
    },
    async openCreate() {
      this.form = blankForm();
      this.form.professionalId = String(this.lockedProfessionalId || this.defaultProfessionalId || "");
      this.form.performedAt = this.newLocalDateTime();
      this.editingId = null;
      this.formError = "";
      this.formOpen = true;
      await this.loadOptions();
      this.ensureSelectedProfessional();
    },
    async openEdit(intervention) {
      this.form = {
        source: intervention.procedure_id ? "catalog" : "custom",
        procedureId: intervention.procedure_id ? String(intervention.procedure_id) : "",
        professionalId: String(
          intervention.professional_id || this.lockedProfessionalId || this.defaultProfessionalId || ""
        ),
        name: intervention.procedure_id ? "" : intervention.name,
        description: intervention.procedure_id ? "" : (intervention.description || ""),
        performedAt: this.toLocalDateTime(intervention.performed_at),
        notes: intervention.notes || "",
      };
      this.editingId = intervention.id;
      this.formError = "";
      this.formOpen = true;
      await this.loadOptions();
      if (intervention.procedure_id &&
        !this.procedures.some((procedure) => String(procedure.id) === String(intervention.procedure_id))) {
        this.procedures.unshift({
          id: intervention.procedure_id,
          name: intervention.name,
          status: false,
        });
      }
      if (intervention.professional_id &&
        !this.professionals.some((professional) => String(professional.id) === String(intervention.professional_id))) {
        this.professionals.unshift({
          id: intervention.professional_id,
          name: intervention.professional?.name || "Profesional histórico",
          status: false,
        });
      }
      this.ensureSelectedProfessional();
    },
    ensureSelectedProfessional() {
      if (!this.form.professionalId ||
        this.professionals.some((item) => String(item.id) === this.form.professionalId)) return;
      if (String(this.defaultProfessionalId) === this.form.professionalId) {
        this.professionals.unshift({
          id: this.defaultProfessionalId,
          name: this.defaultProfessionalName || "Profesional asignado a la visita",
          status: true,
        });
      }
    },
    cancel() {
      this.formOpen = false;
      this.formError = "";
      this.form = blankForm();
    },
    save() {
      if (this.savePromise) return this.savePromise;
      this.savePromise = this.persist().finally(() => {
        this.savePromise = null;
      });
      return this.savePromise;
    },
    async persist() {
      this.formError = "";
      const performedAt = DateTime.fromISO(this.form.performedAt, { zone: this.timezone });
      if (!performedAt.isValid) {
        this.formError = "Indica una fecha y hora de realización válidas.";
        return false;
      }
      if (this.form.source === "catalog" && !this.form.procedureId) {
        this.formError = "Selecciona un procedimiento del catálogo.";
        return false;
      }
      if (this.form.source === "custom" && !this.form.name.trim()) {
        this.formError = "Indica el nombre del procedimiento personalizado.";
        return false;
      }
      if (!this.form.professionalId) {
        this.formError = "Selecciona el profesional responsable.";
        return false;
      }

      const payload = {
        professional_id: Number(this.form.professionalId),
        performed_at: performedAt.toUTC().toISO(),
        notes: this.form.notes.trim() || null,
      };
      if (this.form.source === "catalog") {
        payload.procedure_id = Number(this.form.procedureId);
      } else {
        payload.procedure_id = null;
        payload.name = this.form.name.trim();
        payload.description = this.form.description.trim() || null;
      }

      this.saving = true;
      try {
        if (this.editingId) {
          await encountersApi.updateEncounterIntervention(this.encounterId, this.editingId, payload);
        } else {
          await encountersApi.addEncounterIntervention(this.encounterId, payload);
        }
        this.formOpen = false;
        this.$emit("updated");
        return true;
      } catch (error) {
        this.formError = getErrorMessage(error);
        return false;
      } finally {
        this.saving = false;
      }
    },
    async prepareForLeave() {
      if (this.savePromise) {
        const saved = await this.savePromise;
        if (saved && !this.formOpen) return true;
      }
      if (!this.formOpen) return true;
      return window.confirm("Hay una intervención sin guardar. Si sales, se descartarán los cambios. ¿Continuar?");
    },
  },
};
</script>

<style scoped>
.section-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
}

.section-heading h2 {
  margin: 0;
  font-size: var(--text-lg);
}

.section-heading .eyebrow {
  margin-bottom: 0.25rem;
}

.intervention-list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.intervention-list li {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.intervention-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.intervention-title span {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.intervention-description,
.intervention-notes {
  margin: var(--space-2) 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.intervention-list small {
  color: var(--color-text-muted);
}

.intervention-form {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.intervention-form h3 {
  margin: 0;
}

.intervention-form label {
  display: grid;
  gap: var(--space-2);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 600;
}

.intervention-form input,
.intervention-form select,
.intervention-form textarea {
  width: 100%;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
</style>
