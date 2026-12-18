<template><span class="lumii-badge" :class="`badge-${variant}`"><slot /></span></template>
<script>
export default { props:{variant:{type:String,default:"neutral",validator:(v)=>["neutral","success","warning","danger","info","brand"].includes(v)}} };
</script>
<style scoped>
.lumii-badge{display:inline-flex;align-items:center;gap:5px;width:max-content;max-width:100%;min-height:22px;padding:2px 8px;border:1px solid transparent;border-radius:var(--radius-full);font-size:11px;font-weight:600;line-height:1.2}.badge-neutral{background:var(--color-surface-secondary);color:var(--color-text-secondary)}.badge-success{background:var(--color-success-soft);color:var(--color-success)}.badge-warning{background:var(--color-warning-soft);color:var(--color-warning)}.badge-danger{background:var(--color-danger-soft);color:var(--color-danger)}.badge-info{background:var(--color-info-soft);color:var(--color-info)}.badge-brand{background:var(--color-secondary);color:var(--color-brand-800)}
</style>
