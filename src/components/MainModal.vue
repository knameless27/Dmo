<template>
    <div v-if="showModal" class="modal-container" @click="closeModalOutside" @keydown.esc="closeModal">
        <MainCard ref="dialog" @click.stop class="modal" role="dialog" aria-modal="true" tabindex="-1" @keydown.tab="trapFocus">
            <slot />
            <div v-if="defaultButton">
                <hr />
                <button class="b-block ptb-1 mb-1" @click="closeModal">Ok</button>
            </div>
        </MainCard>
    </div>
</template>

<script>
import MainCard from './MainCard.vue';

export default {
    components: {
        MainCard
    },
    props: {
        showModal: {
            type: Boolean,
            required: true,
        },
        defaultButton: {
            type: Boolean,
            required:false,
            default: true
        }
    },
    watch: {
        showModal(open) {
            document.body.style.overflow = open ? "hidden" : "";
            if (open) this.$nextTick(() => this.$refs.dialog?.$el?.focus());
        },
    },
    beforeUnmount() { document.body.style.overflow = ""; },
    methods: {
        trapFocus(event) {
            const items = [...this.$refs.dialog.$el.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]')];
            if (!items.length) return;
            const first = items[0];
            const last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
        },
        closeModal() {
            // Aquí puedes emitir un evento para indicar al componente padre que se cierre el modal
            this.$emit('close-modal', false);
        },
        closeModalOutside(event) {
            // Detiene la propagación del evento de clic fuera del modal
            event.stopPropagation();
            this.$emit('close-modal', false);
        }
    }
};
</script>

<style scoped>
.modal-container {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    overflow-y: auto;
    padding: 1rem;
    box-sizing: border-box;
    z-index: var(--z-modal);
    -webkit-overflow-scrolling: touch;
}

.modal {
    display: block;
    z-index: 1000;
    padding: var(--space-5);
    max-width: 100%;
    margin: auto;
}

@media (max-width: 600px) {
    .modal-container { align-items: flex-end; padding: 0; }
    .modal { width: 100%; max-height: 92dvh; overflow-y: auto; padding: var(--space-4); border-radius: var(--radius-lg) var(--radius-lg) 0 0; -webkit-overflow-scrolling: touch; }
    .modal-container { -webkit-overflow-scrolling: touch; }
}

button {
    margin-top: 10px;
    padding: 0.30vw;
}
</style>
