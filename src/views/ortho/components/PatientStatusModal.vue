<template>
  <MainModal :showModal="show" :defaultButton="false" @close-modal="$emit('close')">
    <h2>{{ target?.status ? "Desactivar paciente" : "Activar paciente" }}</h2>
    <p>El paciente conserva su historial administrativo.</p>
    <div class="confirm-actions">
      <button type="button" @click="$emit('close')">Cancelar</button>
      <button type="button" class="danger" @click="$emit('confirm')">Confirmar</button>
    </div>
  </MainModal>
</template>
<script>
import MainModal from "@/components/MainModal.vue";
export default {
  name: "PatientStatusModal",
  components: { MainModal },
  props: { show: Boolean, target: Object },
  emits: ["close", "confirm"],
};
</script>
