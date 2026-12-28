<template>
  <div
    v-if="showModal"
    class="modal-container"
    @click="closeModalOutside"
    @keydown.esc="closeModal"
  >
    <MainCard
      ref="dialog"
      class="modal"
      :class="modalClass"
      :style="{ width: modalWidth }"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      @click.stop
      @keydown.tab="trapFocus"
    >
      <Button
        v-if="showCloseButton"
        aria-label="Cerrar modal"
        class="modal-close-button"
        @click="closeModal"
      ><LumiiIcon name="close" :size="20" /></Button>

      <slot />

      <div v-if="defaultButton">
        <hr />
        <button class="b-block ptb-1 mb-1" @click="closeModal">Ok</button>
      </div>
    </MainCard>
  </div>
</template>

<script>
import LumiiIcon from "./LumiiIcon.vue";
import MainCard from "./MainCard.vue";

export default {
  components: {
    MainCard, LumiiIcon,
  },
  props: {
    showModal: {
      type: Boolean,
      required: true,
    },
    defaultButton: {
      type: Boolean,
      required: false,
      default: true,
    },
    showCloseButton: {
      type: Boolean,
      default: false
    },
    modalClass: {
      type: String,
      default: "",
    },
    modalWidth: {
      type: String,
      default: "min(44rem, calc(100vw - 2rem))",
    },
  },
  watch: {
    showModal(open) {
      document.body.style.overflow = open ? "hidden" : "";
      if (open) this.$nextTick(() => this.$refs.dialog?.$el?.focus());
    },
  },
  beforeUnmount() {
    document.body.style.overflow = "";
  },
  methods: {
    trapFocus(event) {
      const items = [
        ...this.$refs.dialog.$el.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]',
        ),
      ];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    closeModal() {
      // Aquí puedes emitir un evento para indicar al componente padre que se cierre el modal
      this.$emit("close-modal", false);
    },
    closeModalOutside(event) {
      // Detiene la propagación del evento de clic fuera del modal
      event.stopPropagation();
      this.$emit("close-modal", false);
    },
  },
};
</script>

<style scoped>
.modal-container {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  padding: 1rem;
  box-sizing: border-box;
  z-index: var(--z-modal);
}

.modal {
  position: relative;
  display: block !important;
  flex: none;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-height: calc(100dvh - 2rem);
  overflow: auto !important;
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}

:deep(._layout-text) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  max-width: 100%;
}

:deep(.modal form) {
  box-sizing: border-box;
  width: 100%;
  min-width: 0 !important;
  max-width: 100%;
}

:deep(.modal img) {
  max-width: 100%;
  height: auto;
}

.modal-close-button {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 10;
  width: 2.5rem;
  height: 2.5rem;
  min-width: 2.5rem;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: transparent;
  color: var(--color-text);
  transition: background-color .16s ease, color .16s ease, border-color .16s ease;
}
.modal-close-button:focus-visible {
  outline: 3px solid #70bdb5;
  outline-offset: 2px;
}

@media (max-width: 600px) {
  .modal-close-button {
    top: 8px;
    right: 8px;
  }
}


@media (max-width: 600px) {
  .modal-container {
    align-items: flex-end;
    padding: 0 0 env(safe-area-inset-bottom);
  }
  .modal {
    width: 100% !important;
    max-width: 100%;
    max-height: 92dvh;
    overflow: auto !important;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }
}
</style>
