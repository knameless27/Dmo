<template>
  <div class="lumii-default-view-table">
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
      :title="title"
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

    <MainModal
      :show-modal="formOpen"
      :default-button="false"
      @close-modal="closeForm"
    >
      <template v-if="editingItem">
        <h2>Editar {{ title }}</h2>
      </template>
      <template v-else>
        <h2>Nuevo {{ title }}</h2>
      </template>
      <LumiiForm
        ref="crudForm"
        :fields="formFields"
        :values="formValues"
        :loading="formLoading"
        @submit="saveForm"
        @cancel="closeForm"
      />
    </MainModal>

    <MainModal
      :show-modal="deleteOpen"
      :default-button="false"
      @close-modal="cancelDelete"
    >
      <h2>{{ deleteTarget ? 'Eliminar ' + title : 'Eliminar' }}</h2>
      <p>Esta acción no se puede deshacer.</p>
      <div class="lumii-default-view-table__confirm-actions">
        <button type="button" @click="cancelDelete">Cancelar</button>
        <button type="button" class="danger" @click="executeDelete">Confirmar</button>
      </div>
    </MainModal>
  </div>
</template>
<script>
import LumiiFilter from "@/components/tables/LumiiFilter.vue";
import LumiiTable from "@/components/tables/LumiiTable.vue";
import LumiiForm from "@/components/forms/LumiiForm.vue";
import MainModal from "@/components/MainModal.vue";

export default {
  name: "LumiiDefaultViewTable",
  components: { LumiiFilter, LumiiTable, LumiiForm, MainModal },
  props: {
    columns: { type: Array, default: () => [] },
    items: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    title: { type: String, default: "Elemento" },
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
      this.formValues = {};
      (this.formFields || []).forEach((f) => {
        this.formValues[f.key] = item[f.key] ?? f.modelValue ?? "";
      });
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
.lumii-default-view-table__confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}
.lumii-default-view-table__confirm-actions button.danger {
  background: var(--color-danger-soft);
  color: var(--color-text-primary);
}
</style>
