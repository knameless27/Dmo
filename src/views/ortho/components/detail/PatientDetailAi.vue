<template>
  <div class="patient-detail-ai">
    <div class="patient-detail-ai__card">
      <div class="patient-detail-ai__top">
        <div class="patient-detail-ai__icon">
          <LumiiIcon name="activity" :size="20" label="Resumen inteligente" />
        </div>
        <LumiiBadge variant="warning">Próximamente</LumiiBadge>
      </div>

      <h3>Resumen inteligente del paciente</h3>
      <p>
        Esta sección reunirá un análisis clínico asistido por IA con los puntos clave de la
        evolución del paciente, adherencia al tratamiento, próximas citas y alertas relevantes.
      </p>

      <div class="patient-detail-ai__preview">
        <div class="preview-pill">
          <LumiiIcon name="treatment" :size="14" label="Tratamiento" />
          <span>Progreso de tratamiento</span>
        </div>
        <div class="preview-pill">
          <LumiiIcon name="calendar" :size="14" label="Citas" />
          <span>Asistencia y controles</span>
        </div>
        <div class="preview-pill">
          <LumiiIcon name="info" :size="14" label="Alertas" />
          <span>Alertas clínicas</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import LumiiBadge from "@/components/LumiiBadge.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientDetailAi",
  components: { LumiiBadge, LumiiIcon },
  props: {
    patient: { type: Object, default: () => ({}) },
    appointments: { type: Array, default: () => [] },
    treatments: { type: Array, default: () => [] },
  },
};
</script>

<style scoped>
.patient-detail-ai__card {
  background: linear-gradient(135deg, var(--color-secondary) 0%, var(--color-surface) 75%);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.patient-detail-ai__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.patient-detail-ai__icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--color-surface);
  color: var(--color-primary);
  box-shadow: var(--shadow-sm);
}

.patient-detail-ai__card h3 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--color-text-primary);
}

.patient-detail-ai__card p {
  margin: 0;
  color: var(--color-text-secondary);
  line-height: 1.55;
  font-size: 0.9rem;
}

.patient-detail-ai__preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.preview-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: 0.78rem;
  font-weight: 600;
}
</style>
