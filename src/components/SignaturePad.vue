<template>
  <section class="signature-pad" aria-label="Captura de firma manuscrita (demostración)">
    <canvas ref="canvas" width="900" height="300" aria-label="Área para dibujar la firma" @pointerdown="start" @pointermove="draw" @pointerup="finish" @pointerleave="finish" @pointercancel="finish"></canvas>
    <p class="hint">Firma dibujada como evidencia visual. No es una firma electrónica certificada.</p>
    <button type="button" @click="clear">Limpiar firma</button>
  </section>
</template>

<script>
export default {
  emits: ["change"],
  data() { return { drawing: false, hasInk: false }; },
  mounted() {
    const context = this.$refs.canvas.getContext("2d");
    context.lineWidth = 4;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "var(--color-brand-950)";
  },
  methods: {
    point(event) {
      const rect = this.$refs.canvas.getBoundingClientRect();
      return { x: (event.clientX - rect.left) * this.$refs.canvas.width / rect.width, y: (event.clientY - rect.top) * this.$refs.canvas.height / rect.height };
    },
    start(event) {
      event.preventDefault();
      this.$refs.canvas.setPointerCapture(event.pointerId);
      const point = this.point(event);
      const context = this.$refs.canvas.getContext("2d");
      context.beginPath();
      context.moveTo(point.x, point.y);
      this.drawing = true;
    },
    draw(event) {
      if (!this.drawing) return;
      const point = this.point(event);
      const context = this.$refs.canvas.getContext("2d");
      context.lineTo(point.x, point.y);
      context.stroke();
      this.hasInk = true;
      this.$emit("change", this.$refs.canvas.toDataURL("image/png"));
    },
    finish() { this.drawing = false; },
    clear() {
      const canvas = this.$refs.canvas;
      canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
      this.hasInk = false;
      this.$emit("change", "");
    },
  },
};
</script>

<style scoped>
.signature-pad { display: grid; gap: var(--space-2); }
canvas { width: 100%; height: auto; min-height: 110px; border: 1px dashed var(--color-border); border-radius: var(--radius-sm); background: white; touch-action: none; }
.hint { margin: 0; color: var(--color-text-muted); font-size: var(--text-sm); }
</style>
