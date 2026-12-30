<template>
  <div class="patient-detail-tracking">
    <div class="patient-detail-tracking__header">
      <div>
        <h3>Seguimiento / Historia clínica</h3>
        <p class="patient-detail-tracking__subtitle">
          Registra evoluciones clínicas y adjunta imágenes o radiografías
        </p>
      </div>
    </div>

    <div class="patient-detail-tracking__composer">
      <textarea
        v-model="newNote"
        placeholder="Escribir nota o evolución clínica del paciente..."
        rows="3"
        class="patient-detail-tracking__textarea"
      ></textarea>

      <div v-if="selectedFiles.length" class="patient-detail-tracking__selected">
        <span v-for="(f, idx) in selectedFiles" :key="f.name + idx" class="file-chip">
          <LumiiIcon name="procedure" :size="12" label="Archivo" />
          <span>{{ f.name }}</span>
          <button
            type="button"
            class="file-chip__remove"
            aria-label="Quitar archivo"
            @click="removeFile(idx)"
          >
            ×
          </button>
        </span>
      </div>

      <div class="patient-detail-tracking__actions">
        <label class="patient-detail-tracking__file-label">
          <input type="file" multiple accept="image/*,.pdf" @change="onFilesChange" />
          <LumiiIcon name="upload" :size="14" label="Subir" />
          <span>Adjuntar imágenes / radiografías</span>
        </label>

        <button
          type="button"
          class="patient-detail-tracking__submit"
          :disabled="!newNote.trim()"
          @click="addNote"
        >
          <LumiiIcon name="plus" :size="14" label="Guardar" />
          <span>Guardar evolución</span>
        </button>
      </div>
    </div>

    <div v-if="notes.length" class="patient-detail-tracking__list">
      <article v-for="(note, i) in notes" :key="i" class="patient-detail-tracking__item">
        <div class="patient-detail-tracking__item-head">
          <span class="note-dot"></span>
          <span class="patient-detail-tracking__item-date">{{ note.date }}</span>
          <span v-if="note.files.length" class="note-files-badge">
            {{ note.files.length }} {{ note.files.length === 1 ? "archivo" : "archivos" }}
          </span>
        </div>
        <div class="patient-detail-tracking__item-body">{{ note.text }}</div>
      </article>
    </div>

    <div v-else class="patient-detail-tracking__empty">
      <div class="empty-icon">
        <LumiiIcon name="encounter" :size="24" label="Sin evoluciones" />
      </div>
      <strong>Sin notas clínicas registradas</strong>
      <span>Agrega la primera evolución usando el formulario superior.</span>
    </div>
  </div>
</template>

<script>
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientDetailTracking",
  components: { LumiiIcon },
  props: {
    patient: { type: Object, default: () => ({}) },
  },
  data() {
    return {
      newNote: "",
      selectedFiles: [],
      notes: [],
    };
  },
  methods: {
    onFilesChange(event) {
      this.selectedFiles = Array.from(event.target.files || []);
    },
    removeFile(index) {
      this.selectedFiles.splice(index, 1);
    },
    addNote() {
      if (!this.newNote.trim()) return;
      this.notes.unshift({
        text: this.newNote.trim(),
        files: [...this.selectedFiles],
        date: new Date().toLocaleString("es-CO"),
      });
      this.newNote = "";
      this.selectedFiles = [];
    },
  },
};
</script>

<style scoped>
.patient-detail-tracking__header {
  margin-bottom: 14px;
}

.patient-detail-tracking__header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.patient-detail-tracking__subtitle {
  margin: 3px 0 0;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.patient-detail-tracking__composer {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
  box-shadow: var(--shadow-sm);
}

.patient-detail-tracking__textarea {
  width: 100%;
  min-height: 86px;
  resize: vertical;
  font: inherit;
  font-size: 0.88rem;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-secondary);
  color: var(--color-text-primary);
}

.patient-detail-tracking__textarea:focus {
  background: var(--color-surface);
  border-color: var(--color-primary);
}

.patient-detail-tracking__selected {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.file-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--color-secondary);
  color: var(--color-primary);
  font-size: 0.76rem;
  font-weight: 600;
}

.file-chip__remove {
  min-height: 0;
  padding: 0 2px;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 1rem;
  line-height: 1;
}

.file-chip__remove:hover {
  background: transparent;
  opacity: 0.7;
}

.patient-detail-tracking__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.patient-detail-tracking__file-label {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.8rem;
  font-weight: 600;
  transition: border-color 0.15s ease, color 0.15s ease;
}

.patient-detail-tracking__file-label:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.patient-detail-tracking__file-label input[type="file"] {
  display: none;
}

.patient-detail-tracking__submit {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #ffffff;
  font-size: 0.84rem;
  font-weight: 600;
}

.patient-detail-tracking__submit:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.patient-detail-tracking__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.patient-detail-tracking__item {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 13px 15px;
  background: var(--color-surface);
}

.patient-detail-tracking__item-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.note-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-primary);
}

.patient-detail-tracking__item-date {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.note-files-badge {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.72rem;
  font-weight: 600;
}

.patient-detail-tracking__item-body {
  color: var(--color-text-primary);
  font-size: 0.88rem;
  line-height: 1.5;
  white-space: pre-wrap;
}

.patient-detail-tracking__empty {
  padding: 32px 20px;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  color: var(--color-text-muted);
}

.empty-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--color-surface);
  color: var(--color-primary);
  margin-bottom: 4px;
}

.patient-detail-tracking__empty strong {
  color: var(--color-text-primary);
  font-size: 0.92rem;
}

.patient-detail-tracking__empty span {
  font-size: 0.82rem;
}
</style>
