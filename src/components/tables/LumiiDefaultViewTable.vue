<template>
  <div class="lumii-default-view-table" :class="{ 'is-contained': contained && Boolean(pageTitle) }">
    <!-- Unified Page Hero -->
    <header v-if="pageTitle || $slots['header-actions']" class="lumii-view-hero">
      <div class="lumii-view-hero__copy">
        <p v-if="eyebrow" class="lumii-view-hero__eyebrow">{{ eyebrow }}</p>
        <h1 v-if="pageTitle">{{ pageTitle }}</h1>
        <p v-if="subtitle" class="lumii-view-hero__subtitle">{{ subtitle }}</p>
      </div>

      <div class="lumii-view-hero__actions">
        <slot name="header-actions" :open-create="openCreate" />
        <LumiiButton v-if="canCreate" type="button" @click="openCreate">
          <LumiiIcon name="plus" :size="15" :label="resolvedCreateLabel" />
          <span>{{ resolvedCreateLabel }}</span>
        </LumiiButton>
      </div>
    </header>

    <!-- Unified KPI Stats Strip -->
    <section
      v-if="(stats && stats.length) || $slots.stats"
      class="lumii-view-stats"
      aria-label="Resumen"
    >
      <slot name="stats">
        <div
          v-for="stat in stats"
          :key="stat.key || stat.label"
          class="lumii-stat-card"
        >
          <span class="lumii-stat-card__icon" :class="`is-${stat.tone || 'brand'}`">
            <LumiiIcon :name="stat.icon || 'activity'" :size="16" :label="stat.label" />
          </span>
          <div>
            <span class="lumii-stat-card__label">{{ stat.label }}</span>
            <strong class="lumii-stat-card__value">{{ stat.value }}</strong>
          </div>
        </div>
      </slot>
    </section>

    <LumiiFilter
      v-if="filterFields && filterFields.length"
      :fields="filterFields"
      :loading="loading"
      @create-filter="onCreateFilter"
      @clear-filter="onClearFilter"
    />

    <LumiiTable
      :columns="columns"
      :items="items"
      :loading="loading"
      :title="tableTitle || title"
      :show-actions="showActions"
      :can-edit="canEdit"
      :can-delete="canDelete"
      :empty-text="emptyText"
      @edit="openEdit"
      @delete="confirmDelete"
    >
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps" />
      </template>
    </LumiiTable>

    <!-- Create / Edit Modal -->
    <MainModal
      :show-modal="formOpen"
      :default-button="false"
      :show-close-button="true"
      modal-width="min(46rem, calc(100vw - 2rem))"
      modal-class="lumii-crud-modal"
      @close-modal="closeForm"
    >
      <div class="crud-modal__head">
        <div class="crud-modal__icon">
          <LumiiIcon :name="editingItem ? 'edit' : 'plus'" :size="18" :label="title" />
        </div>
        <div>
          <span class="crud-modal__eyebrow">
            {{ editingItem ? "Actualizar información" : "Nuevo registro" }}
          </span>
          <h2>{{ editingItem ? `Editar ${title}` : `Nuevo ${title}` }}</h2>
        </div>
      </div>

      <div class="crud-modal__body">
        <LumiiForm
          ref="crudForm"
          :fields="formFields"
          :values="formValues"
          :loading="formLoading"
          :submit-label="editingItem ? 'Guardar cambios' : `Crear ${title.toLowerCase()}`"
          @submit="saveForm"
          @cancel="closeForm"
        />
      </div>
    </MainModal>

    <!-- Delete Confirmation Modal -->
    <MainModal
      :show-modal="deleteOpen"
      :default-button="false"
      :show-close-button="true"
      modal-width="min(28rem, calc(100vw - 2rem))"
      modal-class="lumii-crud-modal"
      @close-modal="cancelDelete"
    >
      <div class="crud-modal__delete">
        <div class="crud-modal__delete-icon">
          <LumiiIcon name="warning" :size="24" label="Confirmar eliminación" />
        </div>
        <h2>{{ deleteTarget ? `Eliminar ${title}` : "Eliminar" }}</h2>
        <p>
          Esta acción eliminará el registro de forma permanente y no se puede deshacer.
        </p>
        <div class="lumii-default-view-table__confirm-actions">
          <LumiiButton type="button" variant="secondary" @click="cancelDelete">
            Cancelar
          </LumiiButton>
          <LumiiButton type="button" variant="danger" @click="executeDelete">
            Confirmar eliminación
          </LumiiButton>
        </div>
      </div>
    </MainModal>
  </div>
</template>

<script>
import LumiiFilter from "@/components/tables/LumiiFilter.vue";
import LumiiTable from "@/components/tables/LumiiTable.vue";
import LumiiForm from "@/components/forms/LumiiForm.vue";
import LumiiButton from "@/components/LumiiButton.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";
import MainModal from "@/components/MainModal.vue";

export default {
  name: "LumiiDefaultViewTable",
  components: { LumiiFilter, LumiiTable, LumiiForm, LumiiButton, LumiiIcon, MainModal },
  props: {
    columns: { type: Array, default: () => [] },
    items: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    title: { type: String, default: "Elemento" },
    eyebrow: { type: String, default: "" },
    pageTitle: { type: String, default: "" },
    subtitle: { type: String, default: "" },
    tableTitle: { type: String, default: "" },
    createLabel: { type: String, default: "" },
    stats: { type: Array, default: () => [] },
    contained: { type: Boolean, default: true },
    filterFields: { type: Array, default: () => [] },
    formFields: { type: Array, default: () => [] },
    listFunction: { type: Function, default: null },
    createFunction: { type: Function, default: null },
    editFunction: { type: Function, default: null },
    deleteFunction: { type: Function, default: null },
    showActions: { type: Boolean, default: true },
    canCreate: { type: Boolean, default: true },
    canEdit: { type: Boolean, default: true },
    canDelete: { type: Boolean, default: true },
    emptyText: { type: String, default: "No records found." },
  },
  emits: ["load", "refresh", "create", "update", "delete"],
  data() {
    return {
      formOpen: false,
      editingItem: null,
      formLoading: false,
      deleteOpen: false,
      deleteTarget: null,
      filterValues: {},
      formValues: {},
    };
  },
  computed: {
    resolvedCreateLabel() {
      return this.createLabel || `Nuevo ${this.title.toLowerCase()}`;
    },
  },
  methods: {
    onCreateFilter(filter) {
      this.filterValues = filter || {};
      this.$emit("load", this.filterValues);
    },
    onClearFilter() {
      this.filterValues = {};
      this.$emit("load", {});
    },
    openCreate() {
      this.editingItem = null;
      this.formValues = {};
      this.formOpen = true;
    },
    openEdit(item) {
      this.editingItem = item;
      const next = {};
      (this.formFields || []).forEach((f) => {
        next[f.key] = item[f.key] ?? f.modelValue ?? "";
      });
      this.formValues = next;
      this.formOpen = true;
    },
    closeForm() {
      this.formOpen = false;
      this.editingItem = null;
      this.formValues = {};
    },
    async saveForm(values) {
      this.formLoading = true;
      try {
        if (this.editingItem && this.editFunction) {
          await this.editFunction(this.editingItem, values);
          this.$emit("update", values);
        } else if (this.createFunction) {
          await this.createFunction(values);
          this.$emit("create", values);
        }
        this.closeForm();
        this.$emit("load", this.filterValues);
        this.$emit("refresh");
      } catch (error) {
        console.error("Error saving form:", error);
      } finally {
        this.formLoading = false;
      }
    },
    confirmDelete(item) {
      this.deleteTarget = item;
      this.deleteOpen = true;
    },
    cancelDelete() {
      this.deleteOpen = false;
      this.deleteTarget = null;
    },
    async executeDelete() {
      if (!this.deleteTarget || !this.deleteFunction) return;
      try {
        await this.deleteFunction(this.deleteTarget);
        this.$emit("delete", this.deleteTarget);
        this.cancelDelete();
        this.$emit("load", this.filterValues);
        this.$emit("refresh");
      } catch (error) {
        console.error("Error deleting:", error);
      }
    },
  },
  expose() {
    return {
      openEdit: this.openEdit,
      openCreate: this.openCreate,
      closeForm: this.closeForm,
    };
  },
};
</script>

<style scoped>
.lumii-default-view-table.is-contained {
  width: 100%;
  max-width: 1440px;
  box-sizing: border-box;
  padding: clamp(1rem, 2.2vw, 2rem);
  margin: 0 auto;
  color: var(--color-text);
}

/* Unified Page Hero */
.lumii-view-hero {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.lumii-view-hero__eyebrow {
  margin: 0;
  color: var(--color-primary);
  text-transform: uppercase;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.lumii-view-hero__copy h1 {
  margin: 4px 0 6px;
  font-size: clamp(1.65rem, 2.5vw, 2.1rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--color-text-primary);
}

.lumii-view-hero__subtitle {
  margin: 0;
  font-size: 0.9rem;
  color: var(--color-text-secondary);
}

.lumii-view-hero__actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

/* Unified KPI Stats Strip */
.lumii-view-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.lumii-stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.lumii-stat-card__icon {
  width: 38px;
  height: 38px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
}

.lumii-stat-card__icon.is-brand {
  background: var(--color-secondary);
  color: var(--color-primary);
}

.lumii-stat-card__icon.is-success {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.lumii-stat-card__icon.is-warning {
  background: var(--color-warning-soft);
  color: var(--color-warning);
}

.lumii-stat-card__icon.is-danger {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.lumii-stat-card__icon.is-info {
  background: var(--color-info-soft);
  color: var(--color-info);
}

.lumii-stat-card__icon.is-neutral {
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
}

.lumii-stat-card__label {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
}

.lumii-stat-card__value {
  display: block;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--color-text-primary);
  line-height: 1.2;
}

/* CRUD Modals */
:deep(.lumii-crud-modal ._layout-text) {
  padding: 0;
}

.crud-modal__head {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 20px 52px 18px 24px;
  background: linear-gradient(135deg, var(--color-secondary) 0%, var(--color-surface) 80%);
  border-bottom: 1px solid var(--color-border);
}

.crud-modal__icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--color-brand-700), var(--color-brand-500));
  color: #ffffff;
  flex: 0 0 auto;
  box-shadow: 0 6px 16px rgba(40, 125, 121, 0.2);
}

.crud-modal__eyebrow {
  display: block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--color-primary);
  margin-bottom: 2px;
}

.crud-modal__head h2 {
  margin: 0;
  font-size: 1.18rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.crud-modal__body {
  padding: 20px 24px 24px;
}

.crud-modal__delete {
  padding: 28px 24px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.crud-modal__delete-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: var(--color-danger-soft);
  color: var(--color-danger);
  margin-bottom: 4px;
}

.crud-modal__delete h2 {
  margin: 0;
  font-size: 1.15rem;
  color: var(--color-text-primary);
}

.crud-modal__delete p {
  margin: 0;
  font-size: 0.88rem;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.lumii-default-view-table__confirm-actions {
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;
}

@media (max-width: 760px) {
  .lumii-default-view-table.is-contained {
    padding: 1rem;
  }
  .lumii-view-stats {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .crud-modal__head {
    padding: 18px 44px 14px 16px;
  }
  .crud-modal__body {
    padding: 16px;
  }
}
</style>
