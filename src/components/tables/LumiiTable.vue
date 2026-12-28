<template>
  <div class="lumii-table">
    <div v-if="title" class="lumii-table__header">
      <h3>{{ title }}</h3>
      <slot name="actions" />
    </div>
    <DataTable :value="items" :loading="loading" :paginator="paginator" :rows="rows" :totalRecords="totalRecords" :lazy="lazy" @page="onPage" @sort="onSort" responsiveLayout="scroll">
      <Column v-for="col in columns" :key="col.field" :field="col.field" :header="col.header" :sortable="col.sortable">
        <template #body="slotProps">
          <template v-if="col.custom && $slots[col.custom]">
            <slot :name="col.custom" :item="slotProps.data" :value="slotProps.data[col.field]" />
          </template>
          <template v-else-if="$slots[col.field]">
            <slot :name="col.field" :item="slotProps.data" :value="slotProps.data[col.field]" />
          </template>
          <template v-else>
            {{ slotProps.data[col.field] }}
          </template>
        </template>
      </Column>
      <Column v-if="showActions" header="Actions">
        <template #body="slotProps">
          <div class="lumii-table__actions">
            <slot name="additional-actions-prev" :item="slotProps.data" />
            <slot name="actions-cell" :item="slotProps.data">
              <LumiiIcon
                v-if="canEdit"
                name="edit"
                label="Editar"
                size="16"
                class="lumii-table__action-icon"
                @click="$emit('edit', slotProps.data)"
              />
              <LumiiIcon
                v-if="canDelete"
                name="delete"
                label="Eliminar"
                size="16"
                class="lumii-table__action-icon"
                @click="$emit('delete', slotProps.data)"
              />
            </slot>
            <slot name="additional-actions-next" :item="slotProps.data" />
          </div>
        </template>
      </Column>
      <template #empty>
        <div class="lumii-table__empty">{{ emptyText }}</div>
      </template>
    </DataTable>
  </div>
</template>
<script>
import DataTable from "primevue/datatable";
import Column from "primevue/column";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "LumiiTable",
  components: { DataTable, Column, LumiiIcon },
  props: {
    columns: { type: Array, default: () => [] },
    items: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    title: { type: String, default: "" },
    paginator: { type: Boolean, default: true },
    rows: { type: Number, default: 10 },
    totalRecords: { type: Number, default: 0 },
    lazy: { type: Boolean, default: false },
    showActions: { type: Boolean, default: true },
    canEdit: { type: Boolean, default: true },
    canDelete: { type: Boolean, default: true },
    emptyText: { type: String, default: "No records found." },
  },
  emits: ["page", "sort", "edit", "delete"],
  methods: {
    onPage(e) { this.$emit("page", e); },
    onSort(e) { this.$emit("sort", e); },
  },
};
</script>
<style scoped>
.lumii-table__header { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
.lumii-table__actions { display:flex; gap:6px; align-items:center; }
.lumii-table__action-icon { cursor: pointer; }
.lumii-table__action-icon .pi { color: var(--color-text-secondary); }
.lumii-table__action-icon:hover .pi { color: var(--color-primary); }
.lumii-table__empty { text-align:center; padding:24px; color:var(--color-text-secondary); }
</style>
