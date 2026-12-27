<template>
  <MainModal :show-modal="showModal" :default-button="false" @close-modal="emitClose">
    <div class="agenda-modal">
      <h2>Cancelar cita</h2>
      <p>Esta acción no se puede deshacer.</p>
      <label>Motivo (opcional)<textarea v-model="cancelReasonLocal" maxlength="1000" aria-label="Motivo de cancelación"></textarea></label>
      <p v-if="cancelError" class="agenda-error" role="alert">{{ cancelError }}</p>
      <div class="modal-actions">
        <button type="button" @click="emitClose">Volver</button>
        <button type="button" class="danger" :disabled="saving" @click="emitConfirm">{{ saving ? "Cancelando..." : "Confirmar cancelación" }}</button>
      </div>
    </div>
  </MainModal>
</template>

<script>
import MainModal from "@/components/MainModal.vue";

export default {
  name: "AgendaCancelAppointment",
  components: { MainModal },
  props: {
    showModal: { type: Boolean, default: false },
    cancelReason: { type: String, default: "" },
    cancelError: { type: String, default: "" },
    saving: { type: Boolean, default: false },
  },
  emits: [
    "close",
    "confirm",
    "update:cancel-reason",
  ],
  computed: {
    cancelReasonLocal: {
      get() { return this.cancelReason; },
      set(val) { this.$emit("update:cancel-reason", val); },
    },
  },
  methods: {
    emitClose() {
      this.$emit("close");
    },
    emitConfirm() {
      this.$emit("confirm", this.cancelReason);
    },
  },
};
</script>

<style scoped>
.modal-actions { display:flex; flex-wrap:wrap; gap:.6rem; justify-content:flex-end; margin-top:.5rem; }
.modal-actions button { padding:.65rem .85rem; font-size:.95rem; }
.danger { background:#fff0ee; color:#a94343; }
</style>
