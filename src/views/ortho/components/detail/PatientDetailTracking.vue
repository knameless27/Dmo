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
      <div class="patient-detail-tracking__type-bar">
        <span class="patient-detail-tracking__type-label">Tipo de registro</span>
        <div class="patient-detail-tracking__type-pills" role="group" aria-label="Tipo de documento">
          <button
            v-for="opt in documentTypes"
            :key="opt.value"
            type="button"
            :class="[
              'type-pill',
              { 'type-pill--active': documentType === opt.value },
            ]"
            :disabled="submitting"
            @click="documentType = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
      </div>

      <textarea
        v-model="newNote"
        placeholder="Escribir nota o evolución clínica del paciente..."
        rows="3"
        class="patient-detail-tracking__textarea"
        :disabled="submitting"
      ></textarea>

      <div v-if="selectedFiles.length" class="patient-detail-tracking__selected">
        <span v-for="(f, idx) in selectedFiles" :key="f.name + idx" class="file-chip">
          <LumiiIcon name="procedure" :size="12" label="Archivo" />
          <span>{{ f.name }}</span>
          <button
            type="button"
            class="file-chip__remove"
            aria-label="Quitar archivo"
            :disabled="submitting"
            @click="removeFile(idx)"
          >
            ×
          </button>
        </span>
      </div>

      <div class="patient-detail-tracking__actions">
        <label class="patient-detail-tracking__file-label">
          <input
            ref="fileInput"
            type="file"
            multiple
            accept="image/png,image/jpeg,application/pdf,.png,.jpg,.jpeg,.pdf,.txt,.doc,.docx"
            :disabled="submitting"
            @change="onFilesChange"
          />
          <LumiiIcon name="upload" :size="14" label="Subir" />
          <span>Adjuntar imágenes / radiografías</span>
        </label>

        <button
          type="button"
          class="patient-detail-tracking__submit"
          :disabled="submitting || !selectedFiles.length || !patient?.id"
          @click="addNote"
        >
          <LumiiIcon name="plus" :size="14" label="Guardar" />
          <span>{{ submitting ? "Subiendo..." : "Guardar evolución" }}</span>
        </button>
      </div>

      <p
        v-if="newNote.trim() && !selectedFiles.length"
        class="patient-detail-tracking__hint"
      >
        Adjunta al menos una imagen o documento (PNG, JPG, PDF, DOC, TXT) para guardar el registro.
      </p>
    </div>

    <div v-if="loading" class="patient-detail-tracking__empty">
      <strong>Cargando historial clínico...</strong>
    </div>

    <div v-else-if="error" class="patient-detail-tracking__empty">
      <strong>{{ error }}</strong>
      <button type="button" class="patient-detail-tracking__retry" @click="loadDocuments">
        Reintentar
      </button>
    </div>

    <div v-else-if="groupedEntries.length" class="patient-detail-tracking__list">
      <article
        v-for="entry in groupedEntries"
        :key="entry.key"
        class="patient-detail-tracking__item"
      >
        <div class="patient-detail-tracking__media">
          <template v-if="isImageMime(activeDoc(entry).mime_type)">
            <button
              v-if="previewUrls[activeDoc(entry).id]"
              type="button"
              class="media-zoom-trigger"
              aria-label="Ampliar imagen"
              @click="openLightbox(entry, activeIndex(entry))"
            >
              <img
                :src="previewUrls[activeDoc(entry).id]"
                :alt="activeDoc(entry).title || activeDoc(entry).file_name"
              />
              <span class="media-zoom-badge">Ampliar</span>
            </button>
            <div v-else class="media-placeholder">
              <span>Cargando imagen...</span>
            </div>
          </template>

          <template v-else-if="isPdfDoc(activeDoc(entry))">
            <button
              v-if="previewUrls[activeDoc(entry).id]"
              type="button"
              class="media-zoom-trigger media-zoom-trigger--doc"
              aria-label="Ampliar PDF"
              @click="openLightbox(entry, activeIndex(entry))"
            >
              <iframe
                :src="`${previewUrls[activeDoc(entry).id]}#toolbar=0&navpanes=0&scrollbar=0`"
                class="media-pdf-frame"
                :title="activeDoc(entry).title || activeDoc(entry).file_name"
                tabindex="-1"
              ></iframe>
              <span class="media-zoom-badge">Ver PDF</span>
            </button>
            <div v-else class="media-placeholder">
              <span>Cargando PDF...</span>
            </div>
          </template>

          <template v-else-if="isTextDoc(activeDoc(entry))">
            <button
              type="button"
              class="media-zoom-trigger media-zoom-trigger--doc"
              aria-label="Ver archivo de texto"
              @click="openLightbox(entry, activeIndex(entry))"
            >
              <pre
                v-if="typeof textPreviews[activeDoc(entry).id] === 'string'"
                class="media-text-snippet"
              >{{ textPreviews[activeDoc(entry).id] }}</pre>
              <div v-else class="media-file-fallback">
                <LumiiIcon name="procedure" :size="28" label="Archivo de texto" />
                <strong>{{ activeDoc(entry).file_name }}</strong>
                <span>Haz clic para abrir el texto</span>
              </div>
              <span class="media-zoom-badge">Ver texto</span>
            </button>
          </template>

          <button
            v-else
            type="button"
            class="media-zoom-trigger media-zoom-trigger--doc"
            aria-label="Ver detalles del documento"
            @click="openLightbox(entry, activeIndex(entry))"
          >
            <div class="media-file-fallback">
              <LumiiIcon name="procedure" :size="28" label="Documento" />
              <strong>{{ activeDoc(entry).file_name }}</strong>
              <span>{{ formatFileSize(activeDoc(entry).file_size) }}</span>
            </div>
            <span class="media-zoom-badge">Abrir</span>
          </button>

          <template v-if="entry.docs.length > 1">
            <button
              type="button"
              class="carousel-nav carousel-nav--prev"
              aria-label="Archivo anterior"
              @click.stop="stepCarousel(entry, -1)"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            <button
              type="button"
              class="carousel-nav carousel-nav--next"
              aria-label="Siguiente archivo"
              @click.stop="stepCarousel(entry, 1)"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
            <div class="carousel-counter">
              {{ activeIndex(entry) + 1 }} / {{ entry.docs.length }}
            </div>
            <div class="carousel-dots">
              <button
                v-for="(slide, idx) in entry.docs"
                :key="slide.id"
                type="button"
                :class="['carousel-dot', { 'carousel-dot--active': idx === activeIndex(entry) }]"
                :aria-label="`Ir a archivo ${idx + 1}`"
                @click.stop="setCarouselIndex(entry.key, idx)"
              ></button>
            </div>
          </template>
        </div>

        <div class="patient-detail-tracking__content">
          <div class="patient-detail-tracking__item-head">
            <span class="note-dot"></span>
            <span class="patient-detail-tracking__item-date">
              {{ formatDate(entry.primary.created_at) }}
            </span>
            <span class="note-type-badge">
              {{ formatDocumentType(entry.primary.document_type) }}
            </span>
          </div>

          <div class="patient-detail-tracking__item-title">
            {{ entry.primary.title }}
          </div>
          <div
            v-if="entry.primary.description && entry.primary.description !== entry.primary.title"
            class="patient-detail-tracking__item-body"
          >
            {{ entry.primary.description }}
          </div>

          <div class="patient-detail-tracking__item-footer">
            <span class="patient-detail-tracking__meta">
              {{ activeDoc(entry).file_name }} · {{ formatFileSize(activeDoc(entry).file_size) }}
              <template v-if="(activeDoc(entry).version || 1) > 1">
                · v{{ activeDoc(entry).version }}
              </template>
            </span>

            <div class="patient-detail-tracking__item-actions">
              <button
                type="button"
                class="doc-action-btn"
                :disabled="loadingActionId === activeDoc(entry).id"
                @click="downloadDocument(activeDoc(entry))"
              >
                Descargar
              </button>
              <button
                v-if="canDeleteDocuments"
                type="button"
                class="doc-action-btn doc-action-btn--danger"
                :disabled="loadingActionId === activeDoc(entry).id"
                @click="removeDocument(activeDoc(entry))"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <div v-else class="patient-detail-tracking__empty">
      <div class="empty-icon">
        <LumiiIcon name="encounter" :size="24" label="Sin evoluciones" />
      </div>
      <strong>Sin notas clínicas registradas</strong>
      <span>Agrega la primera evolución o imagen usando el formulario superior.</span>
    </div>

    <DocumentViewerModal
      :open="lightbox.open"
      :items="lightboxItems"
      :initial-index="lightbox.index"
      @close="closeLightbox"
      @download="downloadDocument"
    />
  </div>
</template>

<script>
import LumiiIcon from "@/components/LumiiIcon.vue";
import clinicalDocumentsApi from "api/clinical-documents/index.js";
import businessApi from "api/business/index.js";
import { initializeBusinessContext } from "api/business/context.js";
import { useNotify } from "@/composables/useNotify.js";

const DOCUMENT_TYPES = [
  { value: "tracking_image", label: "Imagen clínica" },
  { value: "radiograph", label: "Radiografía" },
  { value: "clinical_document", label: "Documento clínico" },
];

const DOCUMENT_TYPE_LABELS = Object.fromEntries(
  DOCUMENT_TYPES.map((item) => [item.value, item.label])
);

const createNoteGroupId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `evo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default {
  name: "PatientDetailTracking",
  components: { LumiiIcon },
  props: {
    patient: { type: Object, default: () => ({}) },
  },
  data() {
    return {
      newNote: "",
      documentType: "tracking_image",
      documentTypes: DOCUMENT_TYPES,
      selectedFiles: [],
      documents: [],
      loading: false,
      submitting: false,
      loadingActionId: null,
      error: "",
      previewUrls: {},
      textPreviews: {},
      carouselIndex: {},
      canDeleteDocuments: false,
      lightbox: {
        open: false,
        docs: [],
        index: 0,
      },
      notify: useNotify(),
    };
  },
  computed: {
    groupedEntries() {
      const groups = new Map();
      for (const doc of this.documents) {
        const groupKey = doc?.metadata?.note_group
          ? `group-${doc.metadata.note_group}`
          : `doc-${doc.id}`;
        if (!groups.has(groupKey)) {
          groups.set(groupKey, []);
        }
        groups.get(groupKey).push(doc);
      }

      return Array.from(groups.entries()).map(([key, docs]) => {
        const sortedDocs = [...docs].sort(
          (a, b) => Number(a?.metadata?.file_index ?? 0) - Number(b?.metadata?.file_index ?? 0)
        );
        return {
          key,
          docs: sortedDocs,
          primary: sortedDocs[0],
        };
      });
    },
    lightboxItems() {
      return this.lightbox.docs.map((doc) => ({
        ...doc,
        url: this.previewUrls[doc.id] || "",
        textContent:
          typeof this.textPreviews[doc.id] === "string" ? this.textPreviews[doc.id] : undefined,
      }));
    },
  },
  watch: {
    "patient.id": {
      immediate: true,
      handler(newId) {
        if (newId) {
          this.loadDocuments();
        } else {
          this.documents = [];
        }
      },
    },
  },
  mounted() {
    this.loadPermissions();
  },
  methods: {
    async loadPermissions() {
      try {
        const { activeBusiness } = await initializeBusinessContext();
        if (!activeBusiness?.id) {
          this.canDeleteDocuments = false;
          return;
        }
        const role = activeBusiness.pivot?.role || activeBusiness.role || "";
        try {
          const res = await businessApi.capabilities(activeBusiness.id);
          const capabilities = res?.data?.data || res?.data || {};
          if (role && Array.isArray(capabilities[role])) {
            this.canDeleteDocuments = capabilities[role].includes("clinical_documents.manage");
            return;
          }
        } catch {
          // Fallback to role check if capabilities endpoint fails
        }
        this.canDeleteDocuments = ["business_owner", "business_admin"].includes(role);
      } catch {
        this.canDeleteDocuments = false;
      }
    },
    onFilesChange(event) {
      this.selectedFiles = Array.from(event.target.files || []);
    },
    removeFile(index) {
      this.selectedFiles.splice(index, 1);
    },
    async loadDocuments() {
      if (!this.patient?.id) return;
      this.loading = true;
      this.error = "";
      try {
        const response = await clinicalDocumentsApi.getClinicalDocuments({
          patient_id: this.patient.id,
          latest: false,
          per_page: 100,
        });
        const data = response?.data?.data ?? response?.data ?? response;
        const list = Array.isArray(data) ? data : data?.data || [];
        this.documents = list;
        this.loadMediaPreviews(this.documents);
      } catch (err) {
        this.error = err?.userMessage || "No fue posible cargar los documentos clínicos.";
      } finally {
        this.loading = false;
      }
    },
    async loadMediaPreviews(docs) {
      const pending = docs.filter(
        (doc) =>
          (this.isImageMime(doc.mime_type) || this.isPdfDoc(doc) || this.isTextDoc(doc)) &&
          !this.previewUrls[doc.id]
      );
      if (!pending.length) return;

      await Promise.allSettled(
        pending.map(async (doc) => {
          try {
            const url = await this.fetchSignedUrl(doc);
            this.previewUrls = { ...this.previewUrls, [doc.id]: url };
            if (this.isTextDoc(doc)) {
              try {
                const res = await fetch(url);
                if (res.ok) {
                  const content = await res.text();
                  this.textPreviews = { ...this.textPreviews, [doc.id]: content };
                }
              } catch {
                // Fallback handled in viewer
              }
            }
          } catch {
            // Ignore individual preview errors so other items still render
          }
        })
      );
    },
    async addNote() {
      if (!this.patient?.id || !this.selectedFiles.length || this.submitting) return;
      this.submitting = true;
      const trimmedNote = this.newNote.trim();
      const noteGroup = createNoteGroupId();
      const totalFiles = this.selectedFiles.length;

      try {
        for (let idx = 0; idx < totalFiles; idx += 1) {
          const file = this.selectedFiles[idx];
          const title = trimmedNote ? trimmedNote.slice(0, 200) : file.name;
          await clinicalDocumentsApi.uploadClinicalDocument({
            file,
            patientId: this.patient.id,
            title,
            description: trimmedNote,
            documentType: this.documentType,
            metadata: {
              note_group: noteGroup,
              file_index: idx,
              file_count: totalFiles,
            },
          });
        }
        this.newNote = "";
        this.selectedFiles = [];
        if (this.$refs.fileInput) {
          this.$refs.fileInput.value = "";
        }
        this.notify.success("Archivo(s) guardado(s) en el historial clínico.");
        await this.loadDocuments();
      } catch (err) {
        this.notify.error(err?.userMessage || "No se pudo subir el archivo.");
      } finally {
        this.submitting = false;
      }
    },
    activeIndex(entry) {
      const current = this.carouselIndex[entry.key] ?? 0;
      if (current < 0) return 0;
      if (current >= entry.docs.length) return entry.docs.length - 1;
      return current;
    },
    activeDoc(entry) {
      return entry.docs[this.activeIndex(entry)] || entry.primary;
    },
    setCarouselIndex(key, idx) {
      this.carouselIndex = { ...this.carouselIndex, [key]: idx };
    },
    stepCarousel(entry, delta) {
      const total = entry.docs.length;
      if (total <= 1) return;
      const next = (this.activeIndex(entry) + delta + total) % total;
      this.setCarouselIndex(entry.key, next);
    },
    openLightbox(entry, startIndex = 0) {
      if (!entry.docs.length) return;
      this.lightbox = {
        open: true,
        docs: entry.docs,
        index: startIndex,
      };
    },
    closeLightbox() {
      this.lightbox = { open: false, docs: [], index: 0 };
    },
    async fetchSignedUrl(doc) {
      const response = await clinicalDocumentsApi.getClinicalDocumentDownloadUrl(doc.id);
      const data = response?.data ?? response;
      if (!data?.download_url) {
        throw new Error("URL de descarga no disponible");
      }
      return data.download_url;
    },
    async downloadDocument(doc) {
      this.loadingActionId = doc.id;
      try {
        const url = this.previewUrls[doc.id] || (await this.fetchSignedUrl(doc));
        window.open(url, "_blank", "noopener,noreferrer");
      } catch (err) {
        this.notify.error(err?.userMessage || "No se pudo obtener el enlace de descarga.");
      } finally {
        this.loadingActionId = null;
      }
    },
    async removeDocument(doc) {
      if (!this.canDeleteDocuments) return;
      this.loadingActionId = doc.id;
      try {
        await clinicalDocumentsApi.deleteClinicalDocument(doc.id);
        const updatedPreviews = { ...this.previewUrls };
        delete updatedPreviews[doc.id];
        this.previewUrls = updatedPreviews;
        this.documents = this.documents.filter((item) => item.id !== doc.id);
        this.notify.success("Documento eliminado.");
      } catch (err) {
        this.notify.error(err?.userMessage || "No se pudo eliminar el documento.");
      } finally {
        this.loadingActionId = null;
      }
    },
    isImageMime(mimeType) {
      return typeof mimeType === "string" && mimeType.startsWith("image/");
    },
    isPdfDoc(doc) {
      const mime = (doc?.mime_type || "").toLowerCase();
      const name = (doc?.file_name || "").toLowerCase();
      return mime === "application/pdf" || name.endsWith(".pdf");
    },
    isTextDoc(doc) {
      const mime = (doc?.mime_type || "").toLowerCase();
      const name = (doc?.file_name || "").toLowerCase();
      return mime.startsWith("text/") || /\.(txt|csv|log|md|json)$/.test(name);
    },
    formatDocumentType(type) {
      return DOCUMENT_TYPE_LABELS[type] || type || "Documento";
    },
    formatDate(raw) {
      if (!raw) return "-";
      const date = new Date(raw);
      if (Number.isNaN(date.getTime())) return raw;
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    },
    formatFileSize(bytes) {
      if (!bytes && bytes !== 0) return "";
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

.patient-detail-tracking__type-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.patient-detail-tracking__type-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--color-text-muted);
}

.patient-detail-tracking__type-pills {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: var(--radius-md);
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
}

.type-pill {
  min-height: 28px;
  padding: 4px 10px;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-secondary);
  font-size: 0.76rem;
  font-weight: 600;
  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.type-pill:hover:not(:disabled) {
  background: transparent;
  color: var(--color-primary);
}

.type-pill--active,
.type-pill--active:hover:not(:disabled) {
  background: var(--color-surface);
  color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}

.patient-detail-tracking__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.patient-detail-tracking__hint {
  margin: 0;
  font-size: 0.78rem;
  color: var(--color-text-muted);
}

.patient-detail-tracking__retry {
  margin-top: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-primary);
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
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
  gap: 14px;
}

.patient-detail-tracking__item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.patient-detail-tracking__media {
  position: relative;
  min-height: 220px;
  height: 100%;
  background: var(--color-surface-secondary);
  border-right: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.media-zoom-trigger {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 220px;
  padding: 0;
  border: none;
  border-radius: 0;
  background: transparent;
  cursor: zoom-in;
  display: block;
}

.media-zoom-trigger:hover {
  background: transparent;
}

.media-zoom-trigger img {
  display: block;
  width: 100%;
  height: 220px;
  object-fit: cover;
  transition: transform 0.25s ease;
}

.media-zoom-trigger:hover img {
  transform: scale(1.03);
}

.media-zoom-badge {
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 4px 9px;
  border-radius: var(--radius-full);
  background: rgba(15, 23, 28, 0.72);
  color: #ffffff;
  font-size: 0.72rem;
  font-weight: 600;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.media-zoom-trigger:hover .media-zoom-badge {
  opacity: 1;
}

.media-zoom-trigger--doc {
  cursor: pointer;
}

.media-pdf-frame {
  width: 100%;
  height: 220px;
  border: none;
  display: block;
  pointer-events: none;
  background: #ffffff;
}

.media-text-snippet {
  margin: 0;
  width: 100%;
  height: 220px;
  padding: 14px;
  overflow: hidden;
  text-align: left;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.74rem;
  line-height: 1.5;
  color: var(--color-text-primary);
  background: var(--color-surface-secondary);
  white-space: pre-wrap;
  word-break: break-word;
}

.media-placeholder,
.media-file-fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 20px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 0.8rem;
}

.media-file-fallback strong {
  color: var(--color-text-primary);
  word-break: break-word;
}

.carousel-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  min-height: 30px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: rgba(15, 23, 28, 0.65);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;
}

.carousel-nav:hover {
  background: rgba(15, 23, 28, 0.88);
}

.carousel-nav--prev {
  left: 10px;
}

.carousel-nav--next {
  right: 10px;
}

.carousel-counter {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 3px 8px;
  border-radius: var(--radius-full);
  background: rgba(15, 23, 28, 0.7);
  color: #ffffff;
  font-size: 0.7rem;
  font-weight: 600;
  z-index: 2;
}

.carousel-dots {
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  border-radius: var(--radius-full);
  background: rgba(15, 23, 28, 0.55);
  z-index: 2;
}

.carousel-dot {
  width: 7px;
  height: 7px;
  min-height: 7px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.45);
}

.carousel-dot:hover {
  background: rgba(255, 255, 255, 0.8);
}

.carousel-dot--active {
  background: #ffffff;
  transform: scale(1.2);
}

.patient-detail-tracking__content {
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.patient-detail-tracking__item-head {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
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

.patient-detail-tracking__item-body {
  color: var(--color-text-secondary);
  font-size: 0.84rem;
  line-height: 1.5;
  white-space: pre-wrap;
  word-break: break-word;
}

.patient-detail-tracking__item-title {
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--color-text-primary);
  margin-bottom: 6px;
  word-break: break-word;
}

.note-type-badge {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: var(--radius-full);
  background: var(--color-secondary);
  color: var(--color-primary);
  font-size: 0.72rem;
  font-weight: 600;
}

.patient-detail-tracking__item-footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.patient-detail-tracking__meta {
  font-size: 0.74rem;
  color: var(--color-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}

.patient-detail-tracking__item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.doc-action-btn {
  min-height: 30px;
  padding: 4px 10px;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}

.doc-action-btn:hover:not(:disabled) {
  background: var(--color-surface-secondary);
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.doc-action-btn--danger:hover:not(:disabled) {
  background: var(--color-surface-secondary);
  border-color: #dc2626;
  color: #dc2626;
}

@media (max-width: 680px) {
  .patient-detail-tracking__item {
    grid-template-columns: 1fr;
  }

  .patient-detail-tracking__media {
    border-right: none;
    border-bottom: 1px solid var(--color-border);
  }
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
