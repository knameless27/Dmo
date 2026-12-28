<template>
  <div class="patient-detail-tracking">
    <div class="patient-detail-tracking__header">
      <h3>Seguimiento / Historia clínica</h3>
    </div>

    <div class="patient-detail-tracking__new">
      <textarea
        v-model="newNote"
        placeholder="Escribir nota o evolución clínica..."
        rows="3"
        class="patient-detail-tracking__textarea"
      ></textarea>
      <div class="patient-detail-tracking__files">
        <label class="patient-detail-tracking__file-label">
          <input type="file" @change="onFilesChange" multiple accept="image/*,.pdf" />
          Subir imágenes / radiografías
        </label>
        <div v-if="selectedFiles.length" class="patient-detail-tracking__selected">
          <span v-for="f in selectedFiles" :key="f.name">{{ f.name }}</span>
        </div>
      </div>
      <button type="button" class="primary" :disabled="!newNote.trim()" @click="addNote">
        Guardar evolución
      </button>
    </div>

    <div class="patient-detail-tracking__list">
      <div
        v-for="(note, i) in notes"
        :key="i"
        class="patient-detail-tracking__item"
      >
        <div class="patient-detail-tracking__item-body">{{ note.text }}</div>
        <div class="patient-detail-tracking__item-meta">
          {{ note.date }} · {{ note.files.length }} archivo(s)
        </div>
      </div>
      <div v-if="notes.length === 0" class="patient-detail-tracking__empty">
        No hay notas ni evoluciones registradas.
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: "PatientDetailTracking",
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
    addNote() {
      if (!this.newNote.trim()) return;
      this.notes.unshift({
        text: this.newNote,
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
.patient-detail-tracking__new {
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}
.patient-detail-tracking__textarea {
  width: 100%;
  min-height: 80px;
  resize: vertical;
  font: inherit;
  padding: 8px 10px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  background: var(--color-background);
  color: var(--color-text-primary);
  box-sizing: border-box;
}
.patient-detail-tracking__files {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.88rem;
  color: var(--color-text-secondary);
}
.patient-detail-tracking__file-label {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
}
.patient-detail-tracking__file-label input[type="file"] {
  display: none;
}
.patient-detail-tracking__selected {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  font-size: 0.78rem;
  color: var(--color-primary);
}
.patient-detail-tracking__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.patient-detail-tracking__item {
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 12px;
  background: var(--color-background);
}
.patient-detail-tracking__item-body {
  margin-bottom: 6px;
  color: var(--color-text-primary);
}
.patient-detail-tracking__item-meta {
  font-size: 0.78rem;
  color: var(--color-text-muted);
}
.patient-detail-tracking__empty {
  padding: 24px;
  text-align: center;
  color: var(--color-text-muted);
}
.primary {
  background: var(--color-primary);
  color: white;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}
.primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
