<template>
  <form @submit.prevent="onSubmit" class="lumii-form">
    <div class="lumii-form__grid">
      <div
        v-for="field in fields"
        :key="field.key"
        class="lumii-form__field"
        v-show="field.visible !== false"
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
      <LumiiButton type="button" variant="secondary" @click="$emit('cancel')">Cancel</LumiiButton>
      <LumiiButton type="submit" :loading="loading">Submit</LumiiButton>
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
  },
  emits: ["submit", "cancel"],
  data() {
    const defaults = {};
    (this.fields || []).forEach((f) => { defaults[f.key] = f.modelValue ?? ""; });
    return { internalValues: { ...defaults, ...this.values }, errors: {} };
  },
  watch: {
    values: {
      deep: true,
      handler(v) {
        this.internalValues = { ...this.internalValues, ...v };
      },
    },
    fields: {
      deep: true,
      handler() {
        (this.fields || []).forEach((f) => { if (this.internalValues[f.key] === undefined) this.internalValues[f.key] = f.modelValue ?? ""; });
      },
    },
  },
  methods: {
    setValues(values) {
      this.internalValues = { ...this.internalValues, ...values };
    },
    async onSubmit() {
      this.errors = {};
      let valid = true;
      (this.fields || []).forEach((f) => {
        if (f.required && !this.internalValues[f.key]) { this.errors[f.key] = "Required"; valid = false; }
      });
      if (!valid) return;
      this.$emit("submit", { ...this.internalValues });
    },
  },
};
</script>
<style scoped>
.lumii-form__grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(220px,1fr)); gap:12px; }
.lumii-form__actions { display:flex; gap:8px; justify-content:flex-end; margin-top:16px; }
</style>
