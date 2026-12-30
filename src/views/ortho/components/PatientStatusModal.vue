<template>
  <MainModal
    :show-modal="show"
    :default-button="false"
    :show-close-button="true"
    modal-width="min(28rem, calc(100vw - 2rem))"
    modal-class="patient-status-modal"
    @close-modal="$emit('close')"
  >
    <div class="status-modal">
      <div class="status-modal__icon" :class="target?.status ? 'is-warning' : 'is-success'">
        <LumiiIcon :name="target?.status ? 'warning' : 'success'" :size="24" label="Estado" />
      </div>
      <h2>{{ target?.status ? "Desactivar paciente" : "Activar paciente" }}</h2>
      <p>
        {{
          target?.status
            ? "El paciente pasará a estado inactivo, pero conservará todo su historial clínico y administrativo."
            : "El paciente volverá a estar activo para agendar citas y registrar evoluciones."
        }}
      </p>
      <div class="confirm-actions">
        <LumiiButton type="button" variant="secondary" @click="$emit('close')">
          Cancelar
        </LumiiButton>
        <LumiiButton
          type="button"
          :variant="target?.status ? 'danger' : 'primary'"
          @click="$emit('confirm')"
        >
          Confirmar
        </LumiiButton>
      </div>
    </div>
  </MainModal>
</template>

<script>
import MainModal from "@/components/MainModal.vue";
import LumiiButton from "@/components/LumiiButton.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientStatusModal",
  components: { MainModal, LumiiButton, LumiiIcon },
  props: { show: Boolean, target: Object },
  emits: ["close", "confirm"],
};
</script>

<style scoped>
.status-modal {
  padding: 24px 20px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.status-modal__icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  margin-bottom: 4px;
}

.status-modal__icon.is-warning {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.status-modal__icon.is-success {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.status-modal h2 {
  margin: 0;
  font-size: 1.15rem;
  color: var(--color-text-primary);
}

.status-modal p {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.confirm-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
}
</style>
