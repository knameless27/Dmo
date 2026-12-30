<template>
  <div class="patient-detail-finances">
    <div class="patient-detail-finances__header">
      <div>
        <h3>Registro de pagos</h3>
        <p class="patient-detail-finances__subtitle">
          Resumen financiero y movimientos registrados del paciente
        </p>
      </div>
    </div>

    <div class="patient-detail-finances__summary">
      <div class="finance-kpi">
        <span>Total abonado</span>
        <strong class="is-success">{{ formatMoney(totalPaid) }}</strong>
      </div>
      <div class="finance-kpi">
        <span>Saldo pendiente</span>
        <strong :class="pendingBalance > 0 ? 'is-warning' : ''">
          {{ formatMoney(pendingBalance) }}
        </strong>
      </div>
      <div class="finance-kpi">
        <span>Movimientos</span>
        <strong>{{ payments.length }}</strong>
      </div>
    </div>

    <div v-if="payments.length === 0" class="patient-detail-finances__empty">
      <div class="empty-icon">
        <LumiiIcon name="globe" :size="24" label="Sin pagos" />
      </div>
      <strong>Sin pagos registrados</strong>
      <span>Los abonos, cuotas y saldos del paciente aparecerán aquí.</span>
    </div>

    <div v-else class="patient-detail-finances__table-wrap">
      <table class="patient-detail-finances__table">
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
            <td class="cell-date">{{ formatDate(p.date || p.created_at) }}</td>
            <td>{{ p.concept || p.description || "Pago" }}</td>
            <td class="cell-amount">{{ formatMoney(p.amount ?? p.monto) }}</td>
            <td>
              <LumiiBadge :variant="statusVariant(p.status)">
                {{ statusLabel(p.status) }}
              </LumiiBadge>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import LumiiBadge from "@/components/LumiiBadge.vue";
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "PatientDetailFinances",
  components: { LumiiBadge, LumiiIcon },
  props: {
    payments: { type: Array, default: () => [] },
    patient: { type: Object, default: () => ({}) },
  },
  computed: {
    totalPaid() {
      return (this.payments || [])
        .filter((p) => p.status === "paid" || p.status === "completed")
        .reduce((acc, p) => acc + (Number(p.amount ?? p.monto) || 0), 0);
    },
    pendingBalance() {
      return Number(this.patient.pending_balance ?? this.patient.saldo_pendiente ?? 0) || 0;
    },
  },
  methods: {
    formatDate(value) {
      if (!value) return "-";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return value;
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(date);
    },
    formatMoney(value) {
      if (value == null) return "-";
      return `$ ${Number(value).toLocaleString("es-CO", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      })}`;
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
        pending: "warning",
        paid: "success",
        completed: "success",
        cancelled: "danger",
        future: "info",
      };
      return map[status] || "neutral";
    },
  },
};
</script>

<style scoped>
.patient-detail-finances__header {
  margin-bottom: 14px;
}

.patient-detail-finances__header h3 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text-primary);
}

.patient-detail-finances__subtitle {
  margin: 3px 0 0;
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.patient-detail-finances__summary {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.finance-kpi {
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.finance-kpi span {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--color-text-muted);
}

.finance-kpi strong {
  font-size: 1.05rem;
  color: var(--color-text-primary);
}

.finance-kpi strong.is-success {
  color: var(--color-success);
}

.finance-kpi strong.is-warning {
  color: var(--color-warning);
}

.patient-detail-finances__table-wrap {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow-x: auto;
  background: var(--color-surface);
}

.patient-detail-finances__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.86rem;
}

.patient-detail-finances__table th,
.patient-detail-finances__table td {
  text-align: left;
  padding: 11px 14px;
  border-bottom: 1px solid var(--color-border);
}

.patient-detail-finances__table th {
  background: var(--color-surface-secondary);
  font-weight: 700;
  color: var(--color-text-muted);
  font-size: 0.72rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.patient-detail-finances__table tbody tr:last-child td {
  border-bottom: none;
}

.patient-detail-finances__table tbody tr:hover {
  background: var(--color-surface-secondary);
}

.cell-date {
  white-space: nowrap;
  color: var(--color-text-secondary);
}

.cell-amount {
  font-weight: 700;
  color: var(--color-text-primary);
  white-space: nowrap;
}

.patient-detail-finances__empty {
  padding: 36px 20px;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface-secondary);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  color: var(--color-text-muted);
}

.empty-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--color-surface);
  color: var(--color-primary);
  margin-bottom: 4px;
}

.patient-detail-finances__empty strong {
  color: var(--color-text-primary);
  font-size: 0.92rem;
}

.patient-detail-finances__empty span {
  font-size: 0.82rem;
  max-width: 320px;
}

@media (max-width: 560px) {
  .patient-detail-finances__summary {
    grid-template-columns: 1fr;
  }
}
</style>
