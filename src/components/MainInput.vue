<template>
    <div class="__input-layout">
        <label v-if="title" :for="inputId">{{ title }}</label>
        <Field :id="inputId" :name="name" :rules="rules" :value="modelValue || undefined" v-slot="{ field, errors: fieldErrors }">
            <div class="__input-main">
                <input v-bind="field" :id="inputId" :type="inputType" :placeholder="placeholder" :aria-invalid="Boolean(displayError(fieldErrors))" :aria-describedby="displayError(fieldErrors) ? `${inputId}-error` : undefined" @input="emitValue" />
                <small v-if="displayError(fieldErrors)" :id="`${inputId}-error`" class="text-danger" role="alert">{{ displayError(fieldErrors) }}</small>
                <label v-if="type === 'password'" class="password-toggle"><input v-model="showPassword" type="checkbox" /> Mostrar contraseña</label>
            </div>
        </Field>
    </div>
</template>
<script>
import { Field } from 'vee-validate';
let inputSequence = 0;

export default {
    components: {
        Field
    },
    props: {
        title: {
            default: "",
            required: false,
            type: String
        },
        name: {
            default: "",
            required: false,
            type: String
        },
        rules: {
            default: "",
            required: false,
            type: String
        },
        errors: {
            type: String,
            required: false,
        },
        type: {
            default: "text",
            required: false,
            type: String
        },
        placeholder: {
            default: "",
            required: false,
            type: String
        },
        modelValue: {
            default: "",
            required: false,
            type: String
        },
    },
    emits: ["update:modelValue"],
    data() {
        inputSequence += 1;
        return {
            inputId: `lumii-input-${this.name || 'field'}-${inputSequence}`,
            showPassword: false,
        }
    },
    computed: {
        inputType() { return this.type === "password" && this.showPassword ? "text" : this.type; },
    },
    methods: {
        displayError(fieldErrors) {
            return this.errors || fieldErrors?.[0] || "";
        },
        emitValue(event) {
            this.$emit("update:modelValue", event.target.value);
        }
    }
}
</script>
<style scoped>
.__input-layout {
    display: flex;
    flex-direction: column;
}

.__input-main {
    display: flex;
    flex-direction: column;
}

.__input-main input {
    flex: 1;
}
</style>
