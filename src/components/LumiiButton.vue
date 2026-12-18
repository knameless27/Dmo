<template>
  <button :type="type" class="lumii-button" :class="[`button-${variant}`, `button-${size}`]" :disabled="disabled || loading" :aria-busy="loading">
    <span v-if="loading" class="button-spinner" aria-hidden="true"></span><slot />
  </button>
</template>
<script>
export default {
  props: {
    type: { type: String, default: "button", validator: (value) => ["button", "submit", "reset"].includes(value) },
    variant: { type: String, default: "primary", validator: (value) => ["primary", "secondary", "quiet", "danger"].includes(value) },
    size: { type: String, default: "md", validator: (value) => ["sm", "md", "lg"].includes(value) },
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
  },
};
</script>
<style scoped>
.lumii-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 14px;border:1px solid transparent;border-radius:var(--radius-md);font-weight:600;transition:background .16s ease,border-color .16s ease,transform .16s ease}.lumii-button:active:not(:disabled){transform:translateY(1px)}.button-primary{background:var(--color-brand-700);color:white}.button-primary:hover{background:var(--color-brand-800)}.button-secondary{background:var(--color-surface);color:var(--color-text-primary);border-color:var(--color-border)}.button-secondary:hover{background:var(--color-surface-secondary)}.button-quiet{background:transparent;color:var(--color-brand-700)}.button-quiet:hover{background:var(--color-surface-secondary)}.button-danger{background:var(--color-danger);color:white}.button-sm{min-height:32px;padding-inline:10px;font-size:12px}.button-lg{min-height:48px;padding-inline:18px}.button-spinner{width:15px;height:15px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:spin .7s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
</style>
