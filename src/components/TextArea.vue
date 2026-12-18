<template>
    <div style="display: flex; flex-direction: column">
        <label v-if="title" :for="inputId">{{ title }}</label>
        <textarea :id="inputId" :rows="rows" :cols="columns" :placeholder="placeholder" :value="modelValue"
            :aria-invalid="Boolean(errors)" :aria-describedby="errors ? `${inputId}-error` : undefined"
            @input="$emit('update:modelValue', $event.target.value)" />
        <small v-if="errors" :id="`${inputId}-error`" class="text-danger" role="alert">{{ errors }}</small>
    </div>
</template>
<script>
export default {
    data() {
        return { inputId: `lumii-textarea-${Math.random().toString(36).slice(2)}` };
    },
    props: {
        title: {
            default: "",
            required: false,
            type: String
        },
        errors: {
            type: String,
            required: false,
        },
        placeholder: {
            default: "",
            required: false,
            type: String
        },
        rows: {
            default: 1,
            required: false,
            type: Number
        },
        columns: {
            default: 1,
            required: false,
            type: Number
        },
        modelValue: {
            default: "",
            required: false,
            type: String
        },
    },
    emits: ["update:modelValue"]
}
</script>
