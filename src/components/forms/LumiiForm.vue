<template>
  <form @submit.prevent="onSubmit" class="lumii-form">
    <div class="lumii-form__grid">
      <div
        v-for="field in fields"
        :key="field.key"
        v-show="field.visible !== false"
        class="lumii-form__field"
        :class="{ 'is-full': field.type === 'textarea' || field.fullWidth }"
      >
        <LumiiField
          :field-key="field.key"
          :label="field.label"
          :type="field.type"
          :placeholder="field.placeholder"
          :options="field.options || []"
          :option-label="field.optionLabel || 'label'"
          :option-value="field.optionValue || 'value'"
          v-model="internalValues[field.key]"
          :disabled="field.disabled"
          :required="field.required"
          :hint="field.hint"
          :error="errors[field.key]"
        />
      </div>
    </div>
    <div class="lumii-form__actions">
      <LumiiButton type="button" variant="secondary" @click="$emit('cancel')">
        {{ cancelLabel }}
      </LumiiButton>
      <LumiiButton type="submit" :loading="loading">
        {{ submitLabel }}
      </LumiiButton>
    </div>
  </form>
</template>

<script>
import LumiiField from "@/components/forms/LumiiField.vue";
import LumiiButton from "@/components/LumiiButton.vue";

export default {
  name: "LumiiForm",
  components: { LumiiField, LumiiButton },
  props: {
    fields: { type: Array, default: () => [] },
    values: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false },
    submitLabel: { type: String, default: "Guardar" },
    cancelLabel: { type: String, default: "Cancelar" },
  },
  emits: ["submit", "cancel"],
  data() {
    return {
      internalValues: this.buildInitialValues(this.fields, this.values),
      errors: {},
    };
  },
  watch: {
    values: {
      deep: true,
      handler(v) {
        this.errors = {};
        this.internalValues = this.buildInitialValues(this.fields, v);
      },
    },
    fields: {
      deep: true,
      handler(newFields) {
        const next = { ...this.internalValues };
        (newFields || []).forEach((f) => {
          if (next[f.key] === undefined) next[f.key] = f.modelValue ?? "";
        });
        this.internalValues = next;
      },
    },
  },
  methods: {
    buildInitialValues(fields, values) {
      const defaults = {};
      (fields || []).forEach((f) => {
        defaults[f.key] = f.modelValue ?? "";
      });
      return { ...defaults, ...(values || {}) };
    },
    setValues(values) {
      this.internalValues = { ...this.internalValues, ...values };
    },
    async onSubmit() {
      this.errors = {};
      let valid = true;
      (this.fields || []).forEach((f) => {
        const val = this.internalValues[f.key];
        const isEmpty = val === "" || val === null || val === undefined;
        if (f.required && isEmpty) {
          this.errors[f.key] = "Este campo es obligatorio";
          valid = false;
        }
      });
      if (!valid) return;
      this.$emit("submit", { ...this.internalValues });
    },
  },
};
</script>

<style scoped>
.lumii-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.lumii-form__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.lumii-form__field.is-full {
  grid-column: 1 / -1;
}

.lumii-form__actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}

@media (max-width: 600px) {
  .lumii-form__grid {
    grid-template-columns: 1fr;
  }
}
</style>
