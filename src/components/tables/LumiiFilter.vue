<template>
  <div class="lumii-filter">
    <div class="lumii-filter__bar">
      <LumiiButton
        type="button"
        size="sm"
        :variant="open || activeCount > 0 ? 'primary' : 'secondary'"
        :loading="loading"
        :aria-expanded="open"
        @click="open = !open"
      >
        <LumiiIcon
          :name="open ? 'close' : 'filter'"
          :size="14"
          :label="open ? 'Ocultar filtros' : 'Filtros'"
        />
        <span>{{ open ? "Ocultar filtros" : "Filtros" }}</span>
        <span v-if="activeCount > 0" class="lumii-filter__badge">{{ activeCount }}</span>
      </LumiiButton>

      <button
        v-if="activeCount > 0"
        type="button"
        class="lumii-filter__clear-chip"
        @click="onCancel"
      >
        <LumiiIcon name="close" :size="12" label="Limpiar filtros" />
        <span>Limpiar filtros</span>
      </button>
    </div>

    <div v-if="open" class="lumii-filter__panel">
      <div class="lumii-filter__panel-head">
        <span class="lumii-filter__panel-title">Filtrar registros</span>
        <span class="lumii-filter__panel-hint">Ajusta los criterios para refinar la búsqueda</span>
      </div>
      <LumiiForm
        :fields="fields"
        :values="activeFilter"
        :loading="loading"
        submit-label="Aplicar filtros"
        cancel-label="Limpiar"
        @submit="onSubmit"
        @cancel="onCancel"
      />
    </div>
  </div>
</template>

<script>
import LumiiButton from "@/components/LumiiButton.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";
import LumiiForm from "@/components/forms/LumiiForm.vue";

export default {
  name: "LumiiFilter",
  components: { LumiiButton, LumiiIcon, LumiiForm },
  props: {
    fields: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
  },
  emits: ["create-filter", "clear-filter"],
  data() {
    return {
      open: false,
      activeFilter: {},
    };
  },
  computed: {
    activeCount() {
      return Object.keys(this.activeFilter).length;
    },
  },
  methods: {
    onSubmit(values) {
      const filter = {};
      (this.fields || []).forEach((f) => {
        const v = values[f.key];
        if (v !== "" && v !== null && v !== undefined) filter[f.key] = v;
      });
      this.activeFilter = filter;
      this.$emit("create-filter", Object.keys(filter).length ? filter : null);
      this.open = false;
    },
    onCancel() {
      this.activeFilter = {};
      this.$emit("create-filter", null);
      this.$emit("clear-filter");
      this.open = false;
    },
  },
};
</script>

<style scoped>
.lumii-filter {
  margin-bottom: 14px;
}

.lumii-filter__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.lumii-filter__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.24);
  font-size: 11px;
  font-weight: 700;
}

.lumii-filter__clear-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 32px;
  padding: 4px 11px;
  border-radius: var(--radius-full);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  font-size: 12px;
  font-weight: 600;
}

.lumii-filter__clear-chip:hover {
  background: var(--color-danger-soft);
  border-color: var(--color-danger);
  color: var(--color-danger);
}

.lumii-filter__panel {
  margin-top: 12px;
  padding: 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.lumii-filter__panel-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--color-border);
}

.lumii-filter__panel-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.lumii-filter__panel-hint {
  font-size: 0.78rem;
  color: var(--color-text-muted);
}
</style>
