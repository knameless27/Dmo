<template>
  <Select
    v-bind="$attrs"
    v-model="internalValue"
    :options="normalizedOptions"
    :option-label="optionLabel"
    :option-value="optionValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :filter="filter"
    :multiple="multiple"
    :show-clear="showClear"
    :option-disabled="optionDisabled"
    @update:model-value="emitValue"
  />
</template>

<script>
export default {
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Number, Object, Array],
      default: null,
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
    placeholder: {
      type: String,
      default: "",
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    filter: {
      type: Boolean,
      default: true,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    showClear: {
      type: Boolean,
      default: false,
    },
    optionDisabled: {
      type: String,
      default: null,
    },
  },
  data() {
    return {
      internalValue: this.modelValue || null,
    };
  },
  computed: {
    normalizedOptions() {
      return (this.options || []).map((opt) => {
        if (typeof opt === "string") {
          return { label: opt, value: opt };
        }
        if (typeof opt === "number") {
          return { label: String(opt), value: opt };
        }
        return opt;
      });
    },
  },
  watch: {
    modelValue(val) {
      this.internalValue = val || null;
    },
  },
  methods: {
    emitValue(value) {
      this.internalValue = value;
      this.$emit("update:modelValue", value);
    },
  },
};
</script>
