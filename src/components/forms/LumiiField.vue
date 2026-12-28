
<template>
  <FormField
    :label="label"
    :name="fieldKey"
    :error="error"
    :hint="hint"
    :required="required"
  >
    <template #default="{ inputId, describedBy, invalid }">
      <component
        :is="fieldComponent"
        v-model="internalValue"
        :id="inputId"
        :placeholder="placeholder"
        :disabled="disabled"
        :aria-describedby="describedBy"
        :aria-invalid="invalid"
        v-bind="componentProps"
      />
    </template>
  </FormField>
</template>

<script>
import FormField from "@/components/FormField.vue";
import MainInput from "@/components/MainInput.vue";
import TextArea from "@/components/TextArea.vue";
import MainDropdown from "@/components/MainDropdown.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";

const FIELD_COMPONENTS = {
  text: MainInput,
  textarea: TextArea,
  select: MainDropdown,
  date: MainDatePicker,
};

export default {
  name: "LumiiField",

  components: {
    FormField,
  },

  props: {
    fieldKey: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      default: "text",
    },
    placeholder: {
      type: String,
      default: "",
    },
    options: {
      type: Array,
      default: () => [],
    },
    optionLabel: {
      type: String,
      default: "label",
    },
    optionValue: {
      type: String,
      default: "value",
    },
    modelValue: {
      type: [String, Number, Object, Array],
      default: "",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    required: {
      type: Boolean,
      default: false,
    },
    hint: {
      type: String,
      default: "",
    },
    error: {
      type: String,
      default: "",
    },
  },

  emits: ["update:modelValue"],

  computed: {
    fieldComponent() {
      return FIELD_COMPONENTS[this.type] ?? MainInput;
    },

    internalValue: {
      get() {
        return this.modelValue;
      },
      set(value) {
        this.$emit("update:modelValue", value);
      },
    },

    componentProps() {
      if (this.type !== "select") return {};

      return {
        options: this.options,
        optionLabel: this.optionLabel,
        optionValue: this.optionValue,
      };
    },
  },
};
</script>
