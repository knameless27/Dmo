<template>
  <DatePicker
    v-bind="$attrs"
    :model-value="pickerValue"
    :date-format="dateFormat"
    :show-time="showTime"
    :time-only="timeOnly"
    :hour-format="hourFormat"
    :show-seconds="showSeconds"
    :input-id="inputId"
    @update:model-value="emitValue"
  />
</template>

<script>
const parseYMD = (value) => {
  if (value == null || value === "") return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value === "string") {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
};

const toYMD = (date) => {
  if (date == null || date === "") return null;
  if (typeof date === "string") return date;
  if (date instanceof Date && !isNaN(date.getTime())) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return null;
};

export default {
  inheritAttrs: false,
  props: {
    modelValue: {
      type: [String, Date, Array],
      default: null,
    },
    dateFormat: {
      type: String,
      default: "yy-mm-dd",
    },
    showTime: {
      type: Boolean,
      default: false,
    },
    timeOnly: {
      type: Boolean,
      default: false,
    },
    hourFormat: {
      type: String,
      default: "24",
    },
    showSeconds: {
      type: Boolean,
      default: false,
    },
    name: {
      type: String,
      default: "",
    },
  },
  data() {
    return {
      pickerValue: parseYMD(this.modelValue),
      inputId: `lumii-datepicker-${this.name || 'field'}-${Math.random().toString(36).slice(2, 9)}`,
    };
  },
  watch: {
    modelValue(val) {
      this.pickerValue = parseYMD(val);
    },
  },
  methods: {
    emitValue(value) {
      let normalized;
      if (value instanceof Date && !isNaN(value.getTime())) {
        normalized = this.showTime
          ? value.toISOString().slice(0, 16)
          : toYMD(value);
      } else if (typeof value === "string") {
        if (this.showTime && !value.includes("T")) {
          normalized = `${value}T09:00`;
        } else {
          normalized = value;
        }
      } else {
        normalized = value;
      }
      this.pickerValue = parseYMD(normalized);
      this.$emit("update:modelValue", normalized || null);
    },
  },
};
</script>

<style scoped>
:deep(.p-datepicker > input) {
  padding: 0.45rem 0.6rem;
  font-size: 0.82rem;
  min-height: 2.6rem;
}
</style>
