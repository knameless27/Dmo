<template>
  <div class="state-message" :class="`state-${kind}`" :role="kind === 'error' ? 'alert' : 'status'" :aria-live="kind === 'loading' ? 'polite' : 'off'">
    <span v-if="kind === 'loading'" class="spinner" aria-hidden="true"></span>
    <strong v-if="title">{{ title }}</strong>
    <span>{{ message }}</span>
    <slot />
  </div>
</template>

<script>
export default {
  props: {
    kind: { type: String, default: "empty", validator: (value) => ["loading", "error", "empty", "success"].includes(value) },
    title: { type: String, default: "" },
    message: { type: String, required: true },
  },
};
</script>

<style scoped>
.state-message { display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-md); background: var(--color-surface); color: var(--color-text); }
.state-error { border-color: var(--color-danger); color: var(--color-danger); background: var(--color-danger-soft); }
.state-success { border-color: var(--color-success); color: var(--color-success); background: var(--color-success-soft); }
.state-empty { color: var(--color-text-muted); }
.spinner { width: 1rem; height: 1rem; flex: 0 0 1rem; border: 2px solid var(--color-border); border-top-color: var(--color-primary); border-radius: 50%; animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spinner { animation-duration: 2s; } }
</style>
