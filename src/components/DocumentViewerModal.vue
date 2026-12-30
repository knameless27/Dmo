<template>
  <Teleport to="body">
    <div
      v-if="open && currentItem"
      class="viewer-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Visor de documento"
      @click.self="close"
    >
      <div class="viewer-modal__topbar">
        <span v-if="items.length > 1" class="viewer-modal__counter">
          {{ activeIndex + 1 }} / {{ items.length }}
        </span>
        <span v-else></span>

        <button
          type="button"
          class="viewer-modal__close"
          aria-label="Cerrar visor"
          @click="close"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
      </div>

      <div class="viewer-modal__body">
        <button
          v-if="items.length > 1"
          type="button"
          class="viewer-modal__nav viewer-modal__nav--prev viewer-modal__nav--desktop"
          aria-label="Archivo anterior"
          @click.stop="step(-1)"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div class="viewer-modal__stage">
          <!-- Image -->
          <template v-if="viewerKind === 'image'">
            <img
              v-if="currentItem.url"
              :src="currentItem.url"
              :alt="currentItem.title || currentItem.file_name"
              class="viewer-modal__image"
            />
            <div v-else class="viewer-modal__status">Cargando imagen...</div>
          </template>

          <!-- PDF -->
          <template v-else-if="viewerKind === 'pdf'">
            <iframe
              v-if="currentItem.url"
              :src="currentItem.url"
              class="viewer-modal__pdf"
              :title="currentItem.title || currentItem.file_name || 'Vista previa PDF'"
            ></iframe>
            <div v-else class="viewer-modal__status">Cargando PDF...</div>
          </template>

          <!-- Plain Text -->
          <template v-else-if="viewerKind === 'text'">
            <div v-if="textLoading" class="viewer-modal__status">Cargando archivo de texto...</div>
            <pre v-else-if="resolvedText !== null" class="viewer-modal__text">{{ resolvedText }}</pre>
            <iframe
              v-else-if="currentItem.url"
              :src="currentItem.url"
              class="viewer-modal__pdf"
              :title="currentItem.title || currentItem.file_name || 'Vista previa de texto'"
            ></iframe>
            <div v-else class="viewer-modal__status">No se pudo cargar el archivo de texto.</div>
          </template>

          <!-- Other documents (doc, docx, etc.) -->
          <template v-else>
            <div class="viewer-modal__fallback">
              <LumiiIcon name="procedure" :size="36" label="Documento" />
              <strong>{{ currentItem.file_name || currentItem.title }}</strong>
              <span>Vista previa directa no disponible para este formato.</span>
              <button
                type="button"
                class="viewer-modal__download-btn"
                @click="$emit('download', currentItem)"
              >
                Descargar documento
              </button>
            </div>
          </template>
        </div>

        <button
          v-if="items.length > 1"
          type="button"
          class="viewer-modal__nav viewer-modal__nav--next viewer-modal__nav--desktop"
          aria-label="Archivo siguiente"
          @click.stop="step(1)"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div class="viewer-modal__footer">
        <div class="viewer-modal__caption">
          <div class="viewer-modal__caption-text">
            <strong>{{ currentItem.title || currentItem.file_name }}</strong>
            <span
              v-if="currentItem.description && currentItem.description !== currentItem.title"
            >
              {{ currentItem.description }}
            </span>
          </div>
          <button
            v-if="currentItem.url || viewerKind !== 'other'"
            type="button"
            class="viewer-modal__caption-btn"
            @click="$emit('download', currentItem)"
          >
            Descargar
          </button>
        </div>

        <div v-if="items.length > 1" class="viewer-modal__mobile-nav">
          <button
            type="button"
            class="viewer-modal__nav viewer-modal__nav--mobile"
            aria-label="Archivo anterior"
            @click.stop="step(-1)"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span>Anterior</span>
          </button>
          <button
            type="button"
            class="viewer-modal__nav viewer-modal__nav--mobile"
            aria-label="Archivo siguiente"
            @click.stop="step(1)"
          >
            <span>Siguiente</span>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script>
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "DocumentViewerModal",
  components: { LumiiIcon },
  props: {
    open: { type: Boolean, default: false },
    items: { type: Array, default: () => [] },
    initialIndex: { type: Number, default: 0 },
  },
  emits: ["close", "download"],
  data() {
    return {
      activeIndex: 0,
      textCache: {},
      textLoading: false,
    };
  },
  computed: {
    currentItem() {
      if (!this.open || !this.items.length) return null;
      return this.items[this.activeIndex] || this.items[0];
    },
    viewerKind() {
      const item = this.currentItem;
      if (!item) return "other";
      const mime = (item.mime_type || "").toLowerCase();
      const name = (item.file_name || "").toLowerCase();
      if (mime.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|svg)$/.test(name)) {
        return "image";
      }
      if (mime === "application/pdf" || name.endsWith(".pdf")) {
        return "pdf";
      }
      if (mime.startsWith("text/") || /\.(txt|csv|log|md|json)$/.test(name)) {
        return "text";
      }
      return "other";
    },
    resolvedText() {
      const item = this.currentItem;
      if (!item) return null;
      if (typeof item.textContent === "string") return item.textContent;
      const cached = this.textCache[item.id || item.url];
      return typeof cached === "string" ? cached : null;
    },
  },
  watch: {
    open(val) {
      if (val) {
        this.activeIndex = this.clampIndex(this.initialIndex);
        this.ensureTextLoaded();
      }
    },
    initialIndex(val) {
      if (this.open) {
        this.activeIndex = this.clampIndex(val);
        this.ensureTextLoaded();
      }
    },
    activeIndex() {
      if (this.open) {
        this.ensureTextLoaded();
      }
    },
  },
  mounted() {
    window.addEventListener("keydown", this.onKeydown);
  },
  beforeUnmount() {
    window.removeEventListener("keydown", this.onKeydown);
  },
  methods: {
    clampIndex(idx) {
      if (!this.items.length) return 0;
      return Math.max(0, Math.min(idx, this.items.length - 1));
    },
    close() {
      this.$emit("close");
    },
    step(delta) {
      if (this.items.length <= 1) return;
      this.activeIndex = (this.activeIndex + delta + this.items.length) % this.items.length;
    },
    onKeydown(event) {
      if (!this.open) return;
      if (event.key === "Escape") {
        this.close();
      } else if (event.key === "ArrowLeft") {
        this.step(-1);
      } else if (event.key === "ArrowRight") {
        this.step(1);
      }
    },
    async ensureTextLoaded() {
      if (this.viewerKind !== "text") return;
      const item = this.currentItem;
      if (!item || typeof item.textContent === "string" || !item.url) return;
      const cacheKey = item.id || item.url;
      if (typeof this.textCache[cacheKey] === "string") return;

      this.textLoading = true;
      try {
        const res = await fetch(item.url);
        if (res.ok) {
          const text = await res.text();
          this.textCache = { ...this.textCache, [cacheKey]: text };
        }
      } catch {
        // Fallback to iframe/download handled in template
      } finally {
        this.textLoading = false;
      }
    },
  },
};
</script>

<style scoped>
/* Mobile-first layout: topbar + content stage + bottom controls (zero overlap) */
.viewer-modal {
  position: fixed;
  inset: 0;
  z-index: 9999;
  background: rgba(10, 18, 22, 0.92);
  backdrop-filter: blur(4px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
}

.viewer-modal__topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex: 0 0 auto;
}

.viewer-modal__body {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.viewer-modal__stage {
  width: 100%;
  height: 100%;
  max-width: 100%;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-modal__image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: var(--radius-md);
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
}

.viewer-modal__pdf {
  width: 100%;
  height: 100%;
  min-height: 260px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-md);
  background: #ffffff;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
}

.viewer-modal__text {
  width: 100%;
  height: 100%;
  max-height: 100%;
  margin: 0;
  padding: 16px;
  overflow: auto;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-md);
  background: #182328;
  color: #e8f1ef;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.84rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
}

.viewer-modal__fallback {
  width: 100%;
  max-width: 420px;
  padding: 28px 20px;
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  color: var(--color-text-primary);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45);
}

.viewer-modal__fallback span {
  font-size: 0.82rem;
  color: var(--color-text-muted);
}

.viewer-modal__download-btn {
  margin-top: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: var(--color-primary);
  color: #ffffff;
}

.viewer-modal__status {
  color: #ffffff;
  font-size: 0.92rem;
  padding: 32px 16px;
  text-align: center;
}

.viewer-modal__footer {
  flex: 0 0 auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
}

.viewer-modal__caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  color: #e5eef0;
  font-size: 0.84rem;
}

.viewer-modal__caption-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.viewer-modal__caption-text strong {
  word-break: break-word;
}

.viewer-modal__caption-text span {
  color: #a3b4b8;
  font-size: 0.78rem;
  word-break: break-word;
}

.viewer-modal__counter {
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 600;
}

.viewer-modal__caption-btn {
  flex: 0 0 auto;
  min-height: 32px;
  padding: 4px 12px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.24);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 600;
}

.viewer-modal__caption-btn:hover {
  background: rgba(255, 255, 255, 0.24);
}

.viewer-modal__close {
  width: 38px;
  height: 38px;
  min-height: 38px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-modal__close:hover {
  background: rgba(255, 255, 255, 0.24);
}

.viewer-modal__nav {
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}

.viewer-modal__nav:hover {
  background: rgba(255, 255, 255, 0.24);
}

.viewer-modal__nav--desktop {
  display: none;
}

.viewer-modal__mobile-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.viewer-modal__nav--mobile {
  min-height: 38px;
  padding: 6px 12px;
  border-radius: var(--radius-md);
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 600;
}

@media (min-width: 768px) {
  .viewer-modal {
    padding: 20px 28px;
    gap: 14px;
  }

  .viewer-modal__stage {
    max-width: min(960px, calc(100vw - 170px));
  }

  .viewer-modal__text {
    padding: 22px 26px;
    font-size: 0.88rem;
  }

  .viewer-modal__mobile-nav {
    display: none;
  }

  .viewer-modal__nav--desktop {
    display: flex;
    flex: 0 0 auto;
    width: 44px;
    height: 44px;
    min-height: 44px;
    padding: 0;
    border-radius: 50%;
  }
}
</style>
