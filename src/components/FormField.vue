<template>
  <div class="form-field" :class="{ 'has-error': Boolean(error) }">
    <label :for="inputId">{{ label }}<span v-if="required" class="required" aria-hidden="true">*</span></label>
    <slot :input-id="inputId" :described-by="describedBy" :invalid="Boolean(error)" />
    <small v-if="hint && !error" :id="`${inputId}-hint`" class="hint">{{ hint }}</small>
    <small v-if="error" :id="`${inputId}-error`" class="error" role="alert">{{ error }}</small>
  </div>
</template>
<script>
let fieldSequence = 0;
export default {
  props: {
    label: { type: String, required: true },
    name: { type: String, required: true },
    error: { type: String, default: "" },
    hint: { type: String, default: "" },
    required: { type: Boolean, default: false },
  },
  data() { fieldSequence += 1; return { inputId: `lumii-field-${this.name}-${fieldSequence}` }; },
  computed: { describedBy() { return this.error ? `${this.inputId}-error` : this.hint ? `${this.inputId}-hint` : undefined; } },
};
</script>
<style scoped>
.form-field{display:grid;gap:6px;min-width:0}.form-field>label{font-size:12px;font-weight:600;color:var(--color-text-primary)}.required{margin-left:3px;color:var(--color-danger)}.hint,.error{font-size:11px}.hint{color:var(--color-text-secondary)}.error{color:var(--color-danger)}.has-error :slotted(input),.has-error :slotted(select),.has-error :slotted(textarea){border-color:var(--color-danger)}
</style>
