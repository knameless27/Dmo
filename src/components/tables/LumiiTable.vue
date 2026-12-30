<template>
  <div class="lumii-table-card">
    <div v-if="title || $slots.actions" class="lumii-table__header">
      <div class="lumii-table__title-group">
        <h3 v-if="title">{{ title }}</h3>
        <span class="lumii-table__count">
          {{ items.length }} {{ items.length === 1 ? "registro" : "registros" }}
        </span>
      </div>
      <slot name="actions" />
    </div>

    <DataTable
      class="lumii-datatable"
      :value="items"
      :loading="loading"
      :paginator="paginator"
      :rows="rows"
      :totalRecords="totalRecords"
      :lazy="lazy"
      responsiveLayout="scroll"
      @page="onPage"
      @sort="onSort"
    >
      <Column
        v-for="col in columns"
        :key="col.field"
        :field="col.field"
        :header="col.header"
        :sortable="col.sortable"
      >
        <template #body="slotProps">
          <template v-if="col.custom && $slots[col.custom]">
            <slot :name="col.custom" :item="slotProps.data" :value="slotProps.data[col.field]" />
          </template>
          <template v-else-if="$slots[col.field]">
            <slot :name="col.field" :item="slotProps.data" :value="slotProps.data[col.field]" />
          </template>
          <template v-else>
            {{ slotProps.data[col.field] || "-" }}
          </template>
        </template>
      </Column>

      <Column v-if="showActions" header="Acciones" class="lumii-table__actions-col">
        <template #body="slotProps">
          <div class="lumii-table__actions">
            <slot name="additional-actions-prev" :item="slotProps.data" />
            <slot name="actions-cell" :item="slotProps.data">
              <button
                v-if="canEdit"
                type="button"
                class="lumii-table__action-btn"
                title="Editar"
                aria-label="Editar"
                @click="$emit('edit', slotProps.data)"
              >
                <LumiiIcon name="edit" :size="15" label="Editar" />
              </button>
              <button
                v-if="canDelete"
                type="button"
                class="lumii-table__action-btn is-danger"
                title="Eliminar"
                aria-label="Eliminar"
                @click="$emit('delete', slotProps.data)"
              >
                <LumiiIcon name="delete" :size="15" label="Eliminar" />
              </button>
            </slot>
            <slot name="additional-actions-next" :item="slotProps.data" />
          </div>
        </template>
      </Column>

      <template #empty>
        <div class="lumii-table__empty">
          <div class="lumii-table__empty-icon">
            <LumiiIcon name="patients" :size="24" label="Sin registros" />
          </div>
          <strong>Sin resultados</strong>
          <span>{{ emptyText }}</span>
        </div>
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
.lumii-table-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

.lumii-table__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.lumii-table__title-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.lumii-table__header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.lumii-table__count {
  padding: 3px 10px;
  border-radius: var(--radius-full);
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
  font-size: 0.75rem;
  font-weight: 600;
}

.lumii-table__actions {
  display: flex;
  gap: 6px;
  align-items: center;
}

.lumii-table__action-btn,
:deep(.lumii-table__action-btn),
:deep(.lumii-table__action-icon) {
  width: 32px;
  height: 32px;
  min-height: 32px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-secondary);
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.lumii-table__action-btn:hover,
:deep(.lumii-table__action-btn:hover),
:deep(.lumii-table__action-icon:hover) {
  background: var(--color-secondary);
  color: var(--color-primary);
  border-color: rgba(40, 125, 121, 0.2);
}

.lumii-table__action-btn.is-danger:hover {
  background: var(--color-danger-soft);
  color: var(--color-danger);
  border-color: rgba(214, 95, 99, 0.25);
}

.lumii-table__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  padding: 44px 20px;
  color: var(--color-text-muted);
}

.lumii-table__empty-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--color-surface-secondary);
  color: var(--color-primary);
  margin-bottom: 4px;
}

.lumii-table__empty strong {
  color: var(--color-text-primary);
  font-size: 0.95rem;
}

.lumii-table__empty span {
  font-size: 0.84rem;
}

/* PrimeVue DataTable Overrides */
:deep(.p-datatable) {
  font-family: inherit;
}

:deep(.p-datatable-thead > tr > th) {
  background: var(--color-surface-secondary);
  color: var(--color-text-muted);
  border-color: var(--color-border);
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  padding: 12px 16px;
}

:deep(.p-datatable-tbody > tr) {
  background: var(--color-surface);
  color: var(--color-text-primary);
  transition: background 0.14s ease;
}

:deep(.p-datatable-tbody > tr:hover) {
  background: var(--color-surface-secondary);
}

:deep(.p-datatable-tbody > tr > td) {
  border-color: var(--color-border);
  padding: 13px 16px;
  font-size: 0.88rem;
  vertical-align: middle;
}

:deep(.p-paginator) {
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  padding: 10px 16px;
  color: var(--color-text-secondary);
}

:deep(.p-paginator-page),
:deep(.p-paginator-next),
:deep(.p-paginator-prev),
:deep(.p-paginator-first),
:deep(.p-paginator-last) {
  min-width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  color: var(--color-text-secondary);
}

:deep(.p-paginator-page.p-paginator-page-selected) {
  background: var(--color-secondary);
  color: var(--color-primary);
  font-weight: 700;
}
</style>
