<template>
  <main class="clinical-page">
    <header class="page-heading">
      <div><p class="eyebrow">Módulo clínico</p><h1>Visitas clínicas</h1><p>Encuentros independientes de la agenda, con historial por paciente.</p></div>
      <button class="primary" @click="openCreate"><LumiiIcon name="plus" label="Nueva visita" /> Nueva visita</button>
    </header>
    <StateMessage kind="success" message="Modo demostración: los datos se guardan localmente y no se envían al backend." />
    <div class="filters"><label>Buscar<input v-model="query" type="search" placeholder="Paciente, motivo o profesional" /></label><label>Paciente<select v-model="patientFilter"><option value="">Todos los pacientes</option><option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option></select></label><label>Estado<select v-model="statusFilter"><option value="">Todos</option><option value="programado">Programado</option><option value="en_curso">En curso</option><option value="completado">Completado</option><option value="cancelado">Cancelado</option><option value="no_se_presento">No se presentó</option></select></label></div>
    <StateMessage v-if="loading" kind="loading" message="Cargando visitas..." />
    <StateMessage v-else-if="error" kind="error" :message="error" />
    <StateMessage v-else-if="filtered.length === 0" kind="empty" message="No hay visitas que coincidan con los filtros." />
    <section v-else class="visit-list" aria-label="Historial de visitas">
      <article v-for="visit in filtered" :key="visit.id" class="visit-card">
        <header><div><h2>{{ patientName(visit.patient_id) }}</h2><time>{{ formatDate(visit.encounter_date) }}</time></div><span class="badge">{{ statusLabel(visit.status) }}</span></header>
        <p><strong>Motivo:</strong> {{ visit.reason }}</p><p><strong>Profesional:</strong> {{ professionalName(visit.professional_id) }}</p>
        <p><strong>Procedimientos:</strong> {{ namesFor(visit.procedure_ids, procedures) || 'Ninguno asociado' }}</p>
        <p v-if="visit.treatment"><strong>Tratamiento asociado:</strong> {{ visit.treatment }}</p>
        <p v-if="visit.medications"><strong>Medicamentos:</strong> {{ visit.medications }}</p>
        <p class="notes">{{ visit.clinical_notes || 'Sin notas clínicas.' }}</p>
        <div class="actions"><button @click="edit(visit)"><LumiiIcon name="edit" /> Editar</button><button @click="startConsent(visit)"><LumiiIcon name="consent" /> Nuevo consentimiento</button><button class="danger" :disabled="visit.status === 'completado'" @click="complete(visit)"><LumiiIcon name="success" /> Completar visita</button></div>
        <div v-if="consentsFor(visit.id).length" class="consent-list"><strong>Consentimientos de esta visita</strong><span v-for="consent in consentsFor(visit.id)" :key="consent.id">{{ consent.template_name }} · {{ consent.status }} · {{ formatDate(consent.signed_at) }}</span></div>
      </article>
    </section>

    <MainModal :showModal="formOpen" :defaultButton="false" @close-modal="formOpen = false">
      <h2>{{ form.id ? 'Editar visita clínica' : 'Registrar visita clínica' }}</h2>
      <form class="form" @submit.prevent="saveVisit">
        <label>Paciente<select v-model="form.patient_id" required><option value="" disabled>Selecciona un paciente</option><option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }} · {{ p.document }}</option></select></label>
        <label>Profesional<select v-model="form.professional_id" required><option value="" disabled>Selecciona un profesional</option><option v-for="p in professionals" :key="p.id" :value="p.id">{{ p.name }}</option></select></label>
        <label>Fecha y hora<MainDatePicker v-model="form.encounter_date" name="encounter_date" required show-time /></label>
        <label>Motivo<textarea v-model.trim="form.reason" required maxlength="1000" /></label>
        <label>Notas clínicas<textarea v-model.trim="form.clinical_notes" rows="5" maxlength="10000" /></label>
        <fieldset><legend>Procedimientos realizados o planificados</legend><label v-for="procedure in procedures.filter(item => item.active)" :key="procedure.id" class="choice"><input v-model="form.procedure_ids" type="checkbox" :value="procedure.id" />{{ procedure.name }}</label></fieldset>
        <label>Tratamientos relacionados<input v-model.trim="form.treatment" placeholder="Referencia o descripción" maxlength="500" /></label>
        <label>Medicamentos relacionados<textarea v-model.trim="form.medications" placeholder="Nombre, dosis indicada y observaciones" maxlength="2000" /></label>
        <label>Estado<select v-model="form.status"><option value="programado">Programado</option><option value="en_curso">En curso</option><option value="completado">Completado</option><option value="cancelado">Cancelado</option><option value="no_se_presento">No se presentó</option></select></label>
        <StateMessage v-if="formError" kind="error" :message="formError" />
        <div class="actions"><button type="button" @click="formOpen = false"><LumiiIcon name="close" /> Cancelar</button><button class="primary" type="submit"><LumiiIcon name="success" /> Guardar visita</button></div>
      </form>
    </MainModal>

    <MainModal :showModal="consentOpen" :defaultButton="false" @close-modal="consentOpen = false">
      <h2>Consentimiento informado</h2>
      <form class="form" @submit.prevent="saveConsent">
        <label>Plantilla<select v-model="consent.template_id" required><option value="" disabled>Selecciona una plantilla</option><option v-for="template in templates.filter(item => item.active)" :key="template.id" :value="template.id">{{ template.name }} · v{{ template.version }}</option></select></label>
        <label>Nombre de quien firma<input v-model.trim="consent.signed_by" required maxlength="180" /></label>
        <label>Tipo de firmante<select v-model="consent.signature_type"><option>Paciente</option><option>Representante</option><option>Acudiente</option><option>Tutor legal</option></select></label>
        <label v-for="field in (selectedTemplate?.fields || [])" :key="field">{{ field }}<input v-model="consent.dynamic_values[field]" required></label>
        <section v-if="selectedTemplate" class="document-preview"><h3>{{ selectedTemplate.name }}</h3><p>Paciente: {{ patientName(activeVisit?.patient_id) }}</p><p>Fecha: {{ formatDate(new Date().toISOString()) }}</p><p>{{ renderTemplate(selectedTemplate) }}</p><small>Versión {{ selectedTemplate.version }} · Se guardará una copia del contenido presentado.</small></section>
        <SignaturePad @change="consent.signature_data = $event" />
        <StateMessage v-if="formError" kind="error" :message="formError" />
        <div class="actions"><button type="button" @click="printConsent">Imprimir vista previa</button><button type="button" @click="consentOpen = false">Cancelar</button><button class="primary" type="submit">Guardar evidencia demo</button></div>
      </form>
    </MainModal>
  </main>
</template>

<script>
import { clinicalRepository as repo } from "api/clinical/repository.js";
import MainModal from "@/components/MainModal.vue";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";
import SignaturePad from "@/components/SignaturePad.vue";
import MainDatePicker from "@/components/MainDatePicker.vue";

const newVisit = () => ({ id: "", patient_id: "", professional_id: "", encounter_date: new Date().toISOString().slice(0, 16), reason: "", status: "en_curso", clinical_notes: "", procedure_ids: [], procedure_fields: {}, treatment: "", medications: "" });
export default {
  components: { MainModal, StateMessage, SignaturePad, MainDatePicker },
  data() { return { patients: [], professionals: [], procedures: [], templates: [], encounters: [], signedConsents: [], loading: true, error: "", formError: "", query: "", patientFilter: "", statusFilter: "", formOpen: false, consentOpen: false, form: newVisit(), consent: this.newConsent(), activeVisit: null }; },
  computed: {
    filtered() {
      const query = this.query.toLocaleLowerCase("es-CO");
      return this.encounters.filter((item) => (!this.patientFilter || item.patient_id === this.patientFilter) && (!this.statusFilter || item.status === this.statusFilter) && (!query || `${this.patientName(item.patient_id)} ${item.reason} ${this.professionalName(item.professional_id)}`.toLocaleLowerCase("es-CO").includes(query))).sort((a, b) => b.encounter_date.localeCompare(a.encounter_date));
    },
    selectedTemplate() { return this.templates.find((item) => item.id === this.consent.template_id); },
  },
  async created() { await this.load(); },
  methods: {
    newConsent() { return { template_id: "", signed_by: "", signature_type: "Paciente", signature_data: "", dynamic_values: {} }; },
    async load() {
      this.loading = true; this.error = "";
      try { [this.patients, this.professionals, this.procedures, this.templates, this.encounters, this.signedConsents] = await Promise.all(["patients", "professionals", "procedures", "templates", "encounters", "signedConsents"].map((key) => repo.list(key))); }
      catch (error) { this.error = showErrorToast(error, "No fue posible cargar las visitas de demostración."); }
      finally { this.loading = false; }
    },
    patientName(id) { return this.patients.find((item) => item.id === id)?.name || "Paciente"; },
    professionalName(id) { return this.professionals.find((item) => item.id === id)?.name || "Profesional"; },
    namesFor(ids = [], list) { return ids.map((id) => list.find((item) => item.id === id)?.name).filter(Boolean).join(", "); },
    consentsFor(encounterId) { return this.signedConsents.filter((item) => item.encounter_id === encounterId); },
    statusLabel(status) { return ({ programado: "Programado", en_curso: "En curso", completado: "Completado", cancelado: "Cancelado", no_se_presento: "No se presentó" })[status] || status; },
    formatDate(value) { return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)); },
    renderTemplate(template) { return template.body.replace(/\{\{\s*([\w-]+)\s*\}\}/g, (match, key) => this.consent.dynamic_values[key] || match); },
    openCreate() { this.form = newVisit(); this.formError = ""; this.formOpen = true; },
    edit(visit) { this.form = { ...visit, procedure_ids: [...(visit.procedure_ids || [])] }; this.formOpen = true; },
    async saveVisit() {
      this.formError = "";
      if (!this.patients.some((item) => item.id === this.form.patient_id) || !this.professionals.some((item) => item.id === this.form.professional_id)) { this.formError = "Selecciona un paciente y profesional válidos."; return; }
      const payload = { ...this.form };
      if (payload.encounter_date instanceof Date) payload.encounter_date = payload.encounter_date.toISOString().slice(0, 16);
      await repo.save("encounters", payload); this.formOpen = false; await this.load();
    },
    async complete(visit) { await repo.save("encounters", { ...visit, status: "completado" }); await this.load(); },
    startConsent(visit) { this.activeVisit = visit; this.consent = this.newConsent(); this.formError = ""; this.consentOpen = true; },
    async saveConsent() {
      this.formError = "";
      if (!this.consent.signature_data) { this.formError = "Dibuja la firma antes de guardar."; return; }
      const template = this.selectedTemplate;
      if (!template || !this.activeVisit) { this.formError = "Selecciona una plantilla válida."; return; }
      await repo.save("signedConsents", { patient_id: this.activeVisit.patient_id, patient_name: this.patientName(this.activeVisit.patient_id), encounter_id: this.activeVisit.id, template_id: template.id, template_name: template.name, template_version: template.version, content_snapshot: this.renderTemplate(template), dynamic_values: { ...this.consent.dynamic_values }, signature_data: this.consent.signature_data, signature_type: this.consent.signature_type, signed_by: this.consent.signed_by, signed_at: new Date().toISOString(), status: "aceptado_demo", legal_signature: false });
      this.consentOpen = false; await this.load();
    },
    printConsent() { window.print(); },
  },
};
</script>

<style scoped>
.clinical-page { max-width: 1100px; width: 100%; margin: auto; padding: var(--space-5); }
.page-heading,.visit-card header { display:flex; align-items:center; justify-content:space-between; gap:var(--space-4); }
.eyebrow { margin:0; color:var(--color-primary); font-weight:700; }
.filters { display:grid; grid-template-columns:2fr 1fr 1fr; gap:var(--space-3); margin:var(--space-4) 0; }
.filters label,.form label { display:grid; gap:var(--space-2); }
.visit-list { display:grid; gap:var(--space-4); margin-top:var(--space-4); }
.visit-card,.document-preview { padding:var(--space-4); background:var(--color-surface); border:1px solid var(--color-border); border-radius:var(--radius-md); }
.visit-card h2 { margin:0; font-size:var(--text-lg); }
.visit-card p { margin:.5rem 0; overflow-wrap:anywhere; }
.badge { padding:.3rem .6rem; border-radius:99px; background:var(--color-secondary); color:var(--color-primary); }
.notes { white-space:pre-wrap; }
.actions { display:flex; gap:var(--space-2); flex-wrap:wrap; margin-top:var(--space-3); }
.danger { background:var(--color-error); }
.consent-list { display:grid; gap:var(--space-2); margin-top:var(--space-4); padding-top:var(--space-3); border-top:1px solid var(--color-border); }
.form { display:grid; gap:var(--space-3); min-width:min(680px, 82vw); }
.form textarea { resize:vertical; }
fieldset { display:grid; gap:var(--space-2); border:1px solid var(--color-border); border-radius:var(--radius-sm); }
.choice { display:flex!important; align-items:center; gap:var(--space-2)!important; }
.choice input { width:1rem; }
.document-preview { line-height:1.6; }
@media(max-width:700px) { .clinical-page { padding:var(--space-3); } .page-heading { align-items:flex-start; flex-direction:column; } .filters { grid-template-columns:1fr; } .form { min-width:0; } .visit-card header { align-items:flex-start; } }
@media print { .page-heading,.filters,.visit-list,.state-success,.actions,.signature-pad button { display:none!important; } .document-preview { display:block!important; color:#000; border:0; } }
</style>
