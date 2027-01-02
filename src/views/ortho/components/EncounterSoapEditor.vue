<template>
  <section class="soap-card content-card" aria-labelledby="soap-title">
    <div class="soap-heading">
      <div>
        <p class="eyebrow">REGISTRO CLÍNICO</p>
        <h2 id="soap-title">Nota SOAP</h2>
      </div>
      <div class="save-indicator" role="status" aria-live="polite">
        <span>{{ saveStatus }}</span>
        <button
          v-if="editable && hasUnsavedChanges && !conflict"
          type="button"
          :disabled="saving"
          @click="saveNow"
        >
          {{ saving ? "Guardando..." : "Guardar ahora" }}
        </button>
      </div>
    </div>

    <p v-if="loading" class="muted" role="status">Cargando nota clínica...</p>
    <div v-else-if="loadError" class="soap-error" role="alert">
      <p>{{ loadError }}</p>
      <button type="button" @click="loadNote">Reintentar carga</button>
    </div>
    <template v-else>
      <p v-if="!editable" class="soap-readonly-note">
        Nota en modo de solo lectura.
      </p>
      <p v-if="validationError" class="soap-validation" role="status">{{ validationError }}</p>
      <p v-if="saveError" class="soap-error" role="alert">{{ saveError }}</p>
      <p v-if="templatesError" class="soap-error" role="alert">{{ templatesError }}</p>
      <p v-if="templatesMessage" class="soap-readonly-note" role="status">{{ templatesMessage }}</p>

      <div class="soap-sections">
        <article v-for="section in sectionDefinitions" :key="section.key" class="soap-section">
          <div class="soap-section-heading">
            <h3>{{ section.label }}</h3>
            <label>
              <span class="sr-only">Estado de {{ section.label }}</span>
              <select
                v-if="editable"
                v-model="draft[section.key].status"
                :disabled="saving || conflict"
                @change="scheduleSave"
              >
                <option v-for="status in statusOptions" :key="status.value" :value="status.value">
                  {{ status.label }}
                </option>
              </select>
              <span v-else class="soap-status">{{ statusLabel(draft[section.key].status) }}</span>
            </label>
          </div>

          <div v-if="editable" class="soap-template-actions">
            <label>
              <span class="sr-only">Texto frecuente para {{ section.label }}</span>
              <select v-model="templateSelections[section.key]" :disabled="saving || conflict">
                <option value="">Mis textos frecuentes</option>
                <option
                  v-for="template in templatesFor(section.key)"
                  :key="template.id"
                  :value="String(template.id)"
                >
                  {{ template.name }}
                </option>
              </select>
            </label>
            <button
              type="button"
              :disabled="!templateSelections[section.key] || saving || conflict"
              @click="insertTemplate(section.key)"
            >
              Insertar
            </button>
            <button
              v-if="draft[section.key].status === 'documented' && draft[section.key].content?.trim()"
              type="button"
              :disabled="saving || conflict"
              @click="saveTemplate(section.key)"
            >
              Guardar como frecuente
            </button>
            <button
              v-if="selectedTemplate(section.key)"
              type="button"
              :disabled="saving || conflict"
              @click="deleteTemplate(section.key)"
            >
              Eliminar texto
            </button>
          </div>

          <textarea
            v-if="editable && draft[section.key].status === 'documented'"
            v-model="draft[section.key].content"
            :aria-label="`Contenido de ${section.label}`"
            :disabled="saving || conflict"
            rows="4"
            maxlength="20000"
            placeholder="Registra únicamente la información observada o comunicada."
            @input="scheduleSave"
          ></textarea>
          <p v-else-if="draft[section.key].status === 'documented'" class="soap-content">
            {{ draft[section.key].content || "No hay contenido registrado." }}
          </p>
        </article>
      </div>
      <p v-if="editable" class="template-privacy-note">
        Los textos frecuentes son privados de tu usuario. No guardes información identificable de pacientes.
      </p>

      <section v-if="conflict" class="soap-conflict" role="alert">
        <div>
          <strong>Hay una versión más reciente de esta nota.</strong>
          <p>
            Elige usar la versión del servidor o conservar tus cambios locales por sección.
            No se guardará nada hasta que confirmes una opción.
          </p>
        </div>
        <div class="soap-conflict-actions">
          <button type="button" :disabled="saving" @click="refreshConflict">
            Actualizar versión del servidor
          </button>
          <button
            v-if="remoteSnapshot"
            type="button"
            :disabled="saving"
            @click="useServerVersion"
          >
            Usar versión del servidor
          </button>
          <button
            v-if="remoteSnapshot"
            type="button"
            :disabled="saving"
            @click="keepLocalChanges"
          >
            Conservar mis cambios
          </button>
        </div>
      </section>

      <form
        v-if="addendumAllowed"
        class="soap-addendum-form"
        @submit.prevent="addAddendum"
      >
        <div>
          <p class="eyebrow">REGISTRO INMUTABLE</p>
          <h3>Agregar adenda clínica</h3>
          <p class="soap-readonly-note">
            La nota finalizada no se modifica. La adenda quedará registrada con autor y fecha.
          </p>
        </div>
        <label>
          Motivo de la adenda
          <input v-model="addendumReason" required maxlength="1000" :disabled="addendumSaving" />
        </label>
        <label>
          Contenido
          <textarea
            v-model="addendumContent"
            required
            maxlength="20000"
            rows="4"
            :disabled="addendumSaving"
          ></textarea>
        </label>
        <p v-if="addendumError" class="soap-error" role="alert">{{ addendumError }}</p>
        <button type="submit" :disabled="addendumSaving">
          {{ addendumSaving ? "Registrando..." : "Registrar adenda" }}
        </button>
      </form>
    </template>
  </section>
</template>

<script>
import encountersApi from "api/encounters/index.js";
import { getErrorMessage } from "api/errors.js";

const sectionDefinitions = [
  { key: "subjective", label: "Subjetivo" },
  { key: "objective", label: "Objetivo" },
  { key: "assessment", label: "Evaluación" },
  { key: "plan", label: "Plan" },
];

const emptySections = () => Object.fromEntries(
  sectionDefinitions.map(({ key }) => [key, { status: "not_assessed", content: null }])
);

const normalizeSections = (sections = {}) => Object.fromEntries(
  sectionDefinitions.map(({ key }) => [
    key,
    {
      status: sections?.[key]?.status || "not_assessed",
      content: sections?.[key]?.content ?? null,
    },
  ])
);

const cloneSections = (sections) => JSON.parse(JSON.stringify(sections));
const responseData = (response) => response?.data?.data || response?.data || response;

export default {
  name: "EncounterSoapEditor",
  props: {
    encounterId: { type: [String, Number], required: true },
    editable: { type: Boolean, default: false },
    addendumAllowed: { type: Boolean, default: false },
  },
  data() {
    return {
      sectionDefinitions,
      statusOptions: [
        { value: "not_applicable", label: "No aplica" },
        { value: "not_assessed", label: "No evaluado" },
        { value: "assessed_none", label: "Evaluado, sin hallazgos" },
        { value: "documented", label: "Documentado" },
      ],
      draft: emptySections(),
      baseSections: emptySections(),
      version: 0,
      templates: [],
      templateSelections: {
        subjective: "",
        objective: "",
        assessment: "",
        plan: "",
      },
      templatesError: "",
      templatesMessage: "",
      loading: true,
      loadError: "",
      saveError: "",
      saveStatus: "Sin guardar",
      saving: false,
      conflict: false,
      remoteSnapshot: null,
      timer: null,
      requestSequence: 0,
      savePromise: null,
      beforeUnloadHandler: null,
      addendumReason: "",
      addendumContent: "",
      addendumError: "",
      addendumSaving: false,
      addendumPromise: null,
    };
  },
  computed: {
    changedSections() {
      return this.sectionDefinitions
        .filter(({ key }) => JSON.stringify(this.draft[key]) !== JSON.stringify(this.baseSections[key]))
        .map(({ key }) => key);
    },
    hasUnsavedChanges() {
      return this.changedSections.length > 0;
    },
    hasUnsavedAddendum() {
      return Boolean(this.addendumReason.trim() || this.addendumContent.trim());
    },
    validationError() {
      const invalidDocumentedSection = this.sectionDefinitions.find(({ key }) =>
        this.draft[key].status === "documented" &&
        (
          !this.draft[key].content ||
          !this.draft[key].content.trim() ||
          this.draft[key].content.length > 20000
        )
      );
      if (!invalidDocumentedSection) return "";
      return this.draft[invalidDocumentedSection.key].content?.length > 20000
        ? `El contenido de “${invalidDocumentedSection.label}” supera el máximo de 20000 caracteres.`
        : `Agrega contenido en “${invalidDocumentedSection.label}” antes de guardar.`;
    },
  },
  mounted() {
    this.beforeUnloadHandler = (event) => {
      if (!this.hasUnsavedChanges && !this.saving && !this.conflict &&
        !this.hasUnsavedAddendum && !this.addendumSaving) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", this.beforeUnloadHandler);
    this.loadNote();
  },
  beforeUnmount() {
    clearTimeout(this.timer);
    window.removeEventListener("beforeunload", this.beforeUnloadHandler);
  },
  watch: {
    encounterId() {
      clearTimeout(this.timer);
      this.loadNote();
    },
  },
  methods: {
    statusLabel(value) {
      return this.statusOptions.find((status) => status.value === value)?.label || value;
    },
    templatesFor(section) {
      return this.templates.filter((template) => template.section === section);
    },
    selectedTemplate(section) {
      return this.templatesFor(section).find(
        (template) => String(template.id) === this.templateSelections[section]
      );
    },
    insertTemplate(section) {
      const template = this.selectedTemplate(section);
      if (!template) return;
      const current = this.draft[section].content || "";
      const separator = current && !current.endsWith("\n") ? "\n" : "";
      this.draft[section].status = "documented";
      this.draft[section].content = `${current}${separator}${template.content}`;
      this.templatesMessage = "";
      this.scheduleSave();
    },
    async saveTemplate(section) {
      const content = (this.draft[section].content || "").trim();
      if (!content || content.length > 2000) {
        this.templatesError = "El texto frecuente debe contener entre 1 y 2000 caracteres.";
        return;
      }
      const nameInput = window.prompt("Nombre del texto frecuente (no incluyas datos del paciente):");
      if (nameInput === null) return;
      const name = nameInput.trim();
      if (!name || name.length > 80) {
        this.templatesError = "El nombre debe contener entre 1 y 80 caracteres.";
        return;
      }

      this.templatesError = "";
      this.templatesMessage = "";
      try {
        const response = await encountersApi.createEncounterSoapTemplate({
          section,
          name,
          content,
        });
        const template = responseData(response);
        if (!template?.id) throw new Error("El servidor no devolvió el texto frecuente creado.");
        this.templates.push(template);
        this.templateSelections[section] = String(template.id);
        this.templatesMessage = "Texto frecuente guardado para tu usuario.";
      } catch (error) {
        this.templatesError = getErrorMessage(error);
      }
    },
    async deleteTemplate(section) {
      const template = this.selectedTemplate(section);
      if (!template || !window.confirm(`¿Eliminar el texto frecuente “${template.name}”?`)) return;
      this.templatesError = "";
      this.templatesMessage = "";
      try {
        await encountersApi.deleteEncounterSoapTemplate(template.id);
        this.templates = this.templates.filter((item) => item.id !== template.id);
        this.templateSelections[section] = "";
        this.templatesMessage = "Texto frecuente eliminado.";
      } catch (error) {
        this.templatesError = getErrorMessage(error);
      }
    },
    async loadNote() {
      const requestId = ++this.requestSequence;
      this.loading = true;
      this.loadError = "";
      this.templates = [];
      this.templatesError = "";
      this.templatesMessage = "";
      this.templateSelections = {
        subjective: "",
        objective: "",
        assessment: "",
        plan: "",
      };
      try {
        const [noteResult, templatesResult] = await Promise.allSettled([
          encountersApi.getEncounterSoap(this.encounterId),
          encountersApi.getEncounterSoapTemplates(),
        ]);
        if (requestId !== this.requestSequence) return;
        if (noteResult.status === "rejected") throw noteResult.reason;
        const note = responseData(noteResult.value);
        if (!note || !Number.isInteger(Number(note.version)) || !note.sections) {
          throw new Error("La respuesta no contiene una versión válida de la nota SOAP.");
        }
        if (templatesResult.status === "fulfilled") {
          const templates = responseData(templatesResult.value);
          this.templates = Array.isArray(templates) ? templates : [];
          this.templatesError = "";
        } else {
          this.templatesError = `No se pudieron cargar tus textos frecuentes. ${getErrorMessage(templatesResult.reason)}`;
        }
        this.version = Number(note.version);
        this.baseSections = normalizeSections(note.sections);
        this.draft = cloneSections(this.baseSections);
        this.conflict = false;
        this.remoteSnapshot = null;
        this.saveError = "";
        this.saveStatus = "Guardado";
      } catch (error) {
        if (requestId === this.requestSequence) this.loadError = getErrorMessage(error);
      } finally {
        if (requestId === this.requestSequence) this.loading = false;
      }
    },
    scheduleSave() {
      if (!this.editable || this.loading || this.conflict) return;
      clearTimeout(this.timer);
      this.saveError = "";
      if (!this.hasUnsavedChanges) {
        this.saveStatus = "Guardado";
        return;
      }
      this.saveStatus = this.validationError ? "Completa el contenido" : "Cambios pendientes";
      if (this.validationError) return;
      this.timer = setTimeout(() => this.saveNow(), 700);
    },
    payloadForChanges() {
      return Object.fromEntries(this.changedSections.map((key) => {
        const changes = {};
        if (this.draft[key].status !== this.baseSections[key].status) {
          changes.status = this.draft[key].status;
        }
        if (this.draft[key].content !== this.baseSections[key].content) {
          changes.content = this.draft[key].content;
        }
        return [key, changes];
      }));
    },
    saveNow() {
      clearTimeout(this.timer);
      if (this.savePromise) return this.savePromise;
      this.savePromise = this.persistChanges().finally(() => {
        this.savePromise = null;
      });
      return this.savePromise;
    },
    async persistChanges() {
      if (!this.editable || this.conflict) return false;
      if (!this.hasUnsavedChanges) return true;
      if (this.validationError) {
        this.saveStatus = "Completa el contenido";
        return false;
      }

      this.saving = true;
      this.saveError = "";
      this.saveStatus = "Guardando...";
      try {
        const response = await encountersApi.updateEncounterSoap(this.encounterId, {
          version: this.version,
          sections: this.payloadForChanges(),
        });
        const note = responseData(response);
        if (!note || !Number.isInteger(Number(note.version)) || !note.sections) {
          throw new Error("El servidor no devolvió la versión guardada de la nota SOAP.");
        }
        this.version = Number(note.version);
        this.baseSections = normalizeSections(note.sections);
        this.draft = cloneSections(this.baseSections);
        this.saveStatus = "Guardado";
        this.$emit("saved");
        return true;
      } catch (error) {
        if (Number(error?.response?.status) === 409) {
          await this.refreshConflict();
        } else {
          this.saveError = getErrorMessage(error);
          this.saveStatus = "Error al guardar";
        }
        return false;
      } finally {
        this.saving = false;
      }
    },
    async refreshConflict() {
      try {
        const response = await encountersApi.getEncounterSoap(this.encounterId);
        const note = responseData(response);
        if (!note || !Number.isInteger(Number(note.version)) || !note.sections) {
          throw new Error("La respuesta no contiene una versión válida de la nota SOAP.");
        }
        this.remoteSnapshot = {
          version: Number(note.version),
          sections: normalizeSections(note.sections),
        };
        this.conflict = true;
        this.saveStatus = "Conflicto de versión";
        this.saveError = "";
      } catch (error) {
        this.conflict = true;
        this.remoteSnapshot = null;
        this.saveError = `No se pudo cargar la versión actual del servidor. ${getErrorMessage(error)}`;
      }
    },
    useServerVersion() {
      if (!this.remoteSnapshot) return;
      this.version = this.remoteSnapshot.version;
      this.baseSections = cloneSections(this.remoteSnapshot.sections);
      this.draft = cloneSections(this.remoteSnapshot.sections);
      this.remoteSnapshot = null;
      this.conflict = false;
      this.saveError = "";
      this.saveStatus = "Versión del servidor cargada";
    },
    async keepLocalChanges() {
      if (!this.remoteSnapshot) return;
      const localChanges = this.changedSections;
      const merged = cloneSections(this.remoteSnapshot.sections);
      for (const key of localChanges) merged[key] = cloneSections({ [key]: this.draft[key] })[key];
      this.version = this.remoteSnapshot.version;
      this.baseSections = cloneSections(this.remoteSnapshot.sections);
      this.draft = merged;
      this.remoteSnapshot = null;
      this.conflict = false;
      this.saveError = "";
      await this.saveNow();
    },
    addAddendum() {
      if (!this.addendumReason.trim() || !this.addendumContent.trim()) {
        this.addendumError = "El motivo y el contenido de la adenda son obligatorios.";
        return Promise.resolve(false);
      }
      if (this.addendumPromise) return this.addendumPromise;
      this.addendumPromise = this.persistAddendum().finally(() => {
        this.addendumPromise = null;
      });
      return this.addendumPromise;
    },
    async persistAddendum() {
      this.addendumSaving = true;
      this.addendumError = "";
      try {
        await encountersApi.addEncounterAddendum(this.encounterId, {
          reason: this.addendumReason.trim(),
          content: this.addendumContent.trim(),
        });
        this.addendumReason = "";
        this.addendumContent = "";
        this.$emit("addendum-created");
        return true;
      } catch (error) {
        this.addendumError = getErrorMessage(error);
        return false;
      } finally {
        this.addendumSaving = false;
      }
    },
    async prepareForLeave() {
      if (this.addendumPromise) await this.addendumPromise;
      if (this.savePromise) {
        await this.savePromise;
      }
      if (this.conflict) {
        return window.confirm("Hay cambios SOAP sin resolver. Si sales, se descartarán los cambios locales y cualquier adenda sin registrar. ¿Continuar?");
      }

      if (this.hasUnsavedChanges) {
        clearTimeout(this.timer);
        const saved = await this.saveNow();
        if (!saved || this.hasUnsavedChanges) {
          return window.confirm("No se pudieron guardar todos los cambios SOAP. Salir descartará esos cambios y cualquier adenda sin registrar. ¿Continuar?");
        }
      }
      if (this.hasUnsavedAddendum) {
        return window.confirm("Hay una adenda sin registrar. Si sales, se descartará. ¿Continuar?");
      }
      return true;
    },
  },
};
</script>

<style scoped>
.soap-heading,
.soap-section-heading,
.save-indicator,
.soap-conflict-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.soap-addendum-form {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid var(--color-border);
}

.soap-addendum-form h3,
.soap-addendum-form p {
  margin-bottom: var(--space-2);
}

.soap-addendum-form label {
  display: grid;
  gap: var(--space-2);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 600;
}

.soap-addendum-form input,
.soap-addendum-form textarea {
  width: 100%;
}

.soap-heading {
  margin-bottom: var(--space-4);
}

.soap-heading h2 {
  margin: 0;
  font-size: var(--text-lg);
}

.soap-heading .eyebrow {
  margin-bottom: 0.25rem;
}

.save-indicator {
  flex-wrap: wrap;
  justify-content: flex-end;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.soap-sections {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.soap-section {
  min-width: 0;
  padding: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.soap-section-heading {
  align-items: flex-start;
  margin-bottom: var(--space-3);
}

.soap-section-heading h3 {
  margin: 0;
  font-size: 1rem;
}

.soap-section select,
.soap-section textarea {
  width: 100%;
}

.soap-template-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
}

.soap-template-actions label {
  flex: 1 1 12rem;
}

.soap-section select {
  max-width: 14rem;
}

.soap-section textarea {
  min-height: 7rem;
  resize: vertical;
}

.soap-content {
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.soap-status,
.soap-readonly-note {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.template-privacy-note {
  margin: var(--space-3) 0 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.soap-conflict,
.soap-error,
.soap-validation {
  margin-top: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  background: var(--color-secondary);
}

.soap-conflict p,
.soap-error p {
  margin: var(--space-2) 0 0;
}

.soap-conflict-actions {
  flex-wrap: wrap;
  justify-content: flex-start;
  margin-top: var(--space-3);
}

.soap-error {
  color: var(--color-danger, #a32626);
}

.soap-validation {
  color: var(--color-text-secondary);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 720px) {
  .soap-sections {
    grid-template-columns: minmax(0, 1fr);
  }

  .soap-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .save-indicator {
    justify-content: flex-start;
  }
}
</style>
