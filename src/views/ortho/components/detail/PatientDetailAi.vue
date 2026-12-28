<template>
  <div class="patient-detail-ai">
    <div class="patient-detail-ai__card">
      <div class="patient-detail-ai__badge">En desarrollo</div>
      <h3>Resumen inteligente</h3>
      <p>
        Esta sección mostrará un resumen generado por IA con los puntos clave del paciente:
        evolución, tratamientos, citas próximas y alertas relevantes.
      </p>
      <p class="patient-detail-ai__note">
        Próximamente: integración con modelo de lenguaje para resumen clínico automático.
      </p>
    </div>
  </div>
</template>
<script>
export default {
  name: "PatientDetailAi",
  props: {
    patient: { type: Object, default: () => ({}) },
    appointments: { type: Array, default: () => [] },
    treatments: { type: Array, default: () => [] },
  },
};
</script>
<style scoped>
.patient-detail-ai__card {
  background: var(--color-surface-secondary);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.patient-detail-ai__badge {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-warning);
  width: fit-content;
}
.patient-detail-ai__card h3 {
  margin: 4px 0 0 0;
  font-size: 1.1rem;
}
.patient-detail-ai__card p {
  margin: 6px 0;
  color: var(--color-text-secondary);
  line-height: 1.5;
}
.patient-detail-ai__note {
  font-size: 0.82rem;
  color: var(--color-text-muted);
  font-style: italic;
}
</style>
