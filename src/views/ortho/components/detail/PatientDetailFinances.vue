<template>
  <div class="patient-detail-finances">
    <div class="patient-detail-finances__header">
      <h3>Registro de pagos</h3>
    </div>
    <div v-if="payments.length === 0" class="patient-detail-finances__empty">
      No hay pagos registrados.
    </div>
    <table v-else class="patient-detail-finances__table">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Concepto</th>
          <th>Monto</th>
          <th>Estado</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="p in payments" :key="p.id">
          <td>{{ formatDate(p.date || p.created_at) }}</td>
          <td>{{ p.concept || p.description || "Pago" }}</td>
          <td>{{ formatMoney(p.amount || p.monto) }}</td>
          <td>
            <LumiiBadge :variant="statusVariant(p.status)">{{ statusLabel(p.status) }}</LumiiBadge>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script>
import LumiiBadge from "@/components/LumiiBadge.vue";

export default {
  name: "PatientDetailFinances",
  components: { LumiiBadge },
  props: {
    payments: { type: Array, default: () => [] },
    patient: { type: Object, default: () => ({}) },
  },
  computed: {
    allPayments() {
      return this.payments || [];
    },
  },
  methods: {
    formatDate(value) {
      if (!value) return "-";
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(value));
    },
    formatMoney(value) {
      if (value == null) return "-";
      return Number(value).toLocaleString("es-CO", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    },
    statusLabel(status) {
      const map = {
        pending: "Pendiente",
        paid: "Realizado",
        completed: "Realizado",
        cancelled: "Cancelado",
        future: "Futuro",
      };
      return map[status] || status;
    },
    statusVariant(status) {
      const map = {
        pending: "neutral",
        paid: "success",
        completed: "success",
        cancelled: "danger",
        future: "primary",
      };
      return map[status] || "neutral";
    },
  },
};
</script>
<style scoped>
.patient-detail-finances__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}
.patient-detail-finances__table th,
.patient-detail-finances__table td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid var(--color-border);
}
.patient-detail-finances__table th {
  font-weight: 700;
  color: var(--color-text-muted);
  font-size: 0.78rem;
  text-transform: uppercase;
}
.patient-detail-finances__empty {
  padding: 24px;
  text-align: center;
  color: var(--color-text-muted);
}
</style>
