<template>
  <div class="lumii-filter">
    <LumiiButton
      type="button"
      size="sm"
      variant="outlined"
      :loading="loading"
      @click="open = !open"
      :aria-expanded="open"
    >
      <LumiiIcon :name="open ? 'close' : 'filter'" :label="open ? 'Ocultar filtros' : 'Filtros'" />
      {{ open ? 'Ocultar filtros' : 'Filtros' }}
    </LumiiButton>

    <div v-if="open" class="lumii-filter__panel">
      <LumiiForm
        :fields="fields"
        :loading="loading"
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
    return { open: false };
  },
  methods: {
    onSubmit(values) {
      const filter = {};
      (this.fields || []).forEach((f) => {
        const v = values[f.key];
        if (v !== "" && v !== null && v !== undefined) filter[f.key] = v;
      });
      this.$emit("create-filter", Object.keys(filter).length ? filter : null);
      this.open = false;
    },
    onCancel() {
      this.$emit("create-filter", null);
      this.$emit("clear-filter");
      this.open = false;
    },
  },
};
</script>
<style scoped>
.lumii-filter__panel { margin-top: 10px; padding: 12px; border: 1px solid var(--color-border); border-radius: 6px; background: var(--color-surface); }
</style>
