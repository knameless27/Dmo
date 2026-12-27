<template>
  <section class="entity-history" :aria-label="title">
    <header class="history-heading">
      <div>
        <span class="history-kicker"
          ><LumiiIcon name="activity" /> AUDITORÍA</span
        >
        <h3>{{ title }}</h3>
      </div>
      <span class="history-count">{{ entries.length }}</span>
    </header>
    <p v-if="loading" class="history-state">Cargando historial…</p>
    <p v-else-if="error" class="history-state history-error">{{ error }}</p>
    <p v-else-if="entries.length === 0" class="history-state">
      {{ emptyMessage }}
    </p>
    <ol v-else class="change-list">
      <li v-for="entry in entries" :key="entry.id" class="change-entry">
        <span class="change-marker"
          ><LumiiIcon :name="entry.icon || 'activity'"
        /></span>
        <article class="change-card">
          <header>
            <strong>{{ entry.title || "Registro actualizado" }}</strong
            ><time v-if="entry.timestamp" :datetime="entry.timestamp">{{
              formatDate(entry.timestamp)
            }}</time>
          </header>
          <p v-if="entry.actor" class="change-actor">{{ entry.actor }}</p>
          <ul v-if="entry.changes?.length" class="change-details">
            <li v-for="(change, index) in entry.changes" :key="index">
              {{ change }}
            </li>
          </ul>
          <p v-if="entry.reason" class="change-reason">
            <strong>Motivo:</strong> {{ entry.reason }}
          </p>
        </article>
      </li>
    </ol>
  </section>
</template>

<script>
import LumiiIcon from "@/components/LumiiIcon.vue";

export default {
  name: "EntityChangeHistory",
  components: { LumiiIcon },
  props: {
    entries: { type: Array, default: () => [] },
    title: { type: String, default: "Historial de cambios" },
    emptyMessage: {
      type: String,
      default: "Todavía no hay cambios registrados.",
    },
    loading: { type: Boolean, default: false },
    error: { type: String, default: "" },
  },
  methods: {
    formatDate(value) {
      return new Date(value).toLocaleString("es-CO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    },
  },
};
</script>

<style scoped>
.entity-history {
  min-width: 0;
  padding: 1rem;
  border: 1px solid #e3ece7;
  border-radius: 1rem;
  background: #fff;
}
.history-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
}
.history-kicker {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #789087;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}
.history-heading h3 {
  margin: 0.3rem 0 0;
  color: #24463b;
  font-size: 1rem;
}
.history-count {
  display: grid;
  min-width: 1.8rem;
  height: 1.8rem;
  place-items: center;
  border-radius: 50%;
  background: #edf5f0;
  color: #39755c;
  font-size: 0.72rem;
  font-weight: 750;
}
.history-state {
  margin: 0.4rem 0;
  padding: 0.8rem;
  border-radius: 0.7rem;
  background: #f7faf8;
  color: #71847b;
  font-size: 0.78rem;
  line-height: 1.45;
}
.history-error {
  background: #fff4f2;
  color: #a34d45;
}
.change-list {
  display: grid;
  max-height: 22rem;
  gap: 0.7rem;
  overflow: auto;
  margin: 0;
  padding: 0.1rem 0.2rem 0.1rem 0;
  list-style: none;
}
.change-entry {
  position: relative;
  display: grid;
  grid-template-columns: 1.65rem minmax(0, 1fr);
  gap: 0.55rem;
  align-items: start;
}
.change-entry:not(:last-child)::before {
  position: absolute;
  top: 1.55rem;
  bottom: -0.8rem;
  left: 0.79rem;
  width: 1px;
  background: #dce9e1;
  content: \"\";
}
.change-marker {
  position: relative;
  z-index: 1;
  display: grid;
  width: 1.65rem;
  height: 1.65rem;
  place-items: center;
  border: 1px solid #cce4d5;
  border-radius: 50%;
  background: #f0f8f2;
  color: #397d5d;
  font-size: 0.72rem;
}
.change-marker :deep(.lumii-icon) {
  display: grid;
  width: 1em;
  height: 1em;
  margin: 0;
  place-items: center;
  line-height: 1;
}
.change-marker :deep(.lumii-icon > .pi) {
  display: block;
  margin: 0;
  line-height: 1;
}
.change-card {
  min-width: 0;
  padding: 0.65rem 0.7rem;
  border: 1px solid #e8efeb;
  border-radius: 0.7rem;
  background: #fbfdfb;
}
.change-card > header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.3rem 0.7rem;
}
.change-card > header strong {
  color: #315245;
  font-size: 0.76rem;
}
.change-card time,
.change-actor {
  color: #829188;
  font-size: 0.64rem;
}
.change-actor {
  margin: 0.3rem 0 0;
}
.change-details {
  display: grid;
  gap: 0.28rem;
  margin: 0.45rem 0 0;
  padding-left: 1rem;
  color: #66796f;
  font-size: 0.68rem;
  line-height: 1.4;
}
.change-reason {
  margin: 0.45rem 0 0;
  padding: 0.45rem 0.55rem;
  border-radius: 0.5rem;
  background: #fff8ea;
  color: #92743c;
  font-size: 0.67rem;
}
@media (max-width: 700px) {
  .entity-history {
    padding: 0.8rem;
  }
  .change-list {
    max-height: 16rem;
  }
}
</style>
