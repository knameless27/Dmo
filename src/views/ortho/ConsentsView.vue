<template>
  <main class="clinical-page">
    <header class="page-heading"><div><p class="eyebrow">Documentos clínicos</p><h1>Consentimientos</h1><p>Plantillas versionadas y evidencias asociadas a visitas.</p></div><button class="primary" @click="openEditor()"><LumiiIcon name="plus" label="Nueva plantilla" /> Nueva plantilla</button></header>
    <StateMessage kind="warning" message="La firma dibujada no equivale a una firma electrónica certificada ni acredita identidad." />
    <div class="tabs" role="tablist" aria-label="Secciones de consentimientos"><button :aria-selected="tab==='templates'" role="tab" @click="tab='templates'">Plantillas</button><button :aria-selected="tab==='records'" role="tab" @click="tab='records'">Firmados y estados</button></div>
    <template v-if="tab==='templates'"><div class="filters"><input v-model="query" type="search" aria-label="Buscar plantilla" placeholder="Buscar plantilla"><select v-model="statusFilter" aria-label="Filtrar plantillas"><option value="">Todas</option><option value="active">Activas</option><option value="inactive">Inactivas</option></select></div><StateMessage v-if="loading" kind="loading" message="Cargando plantillas..."/><StateMessage v-else-if="error" kind="error" :message="error"/><StateMessage v-else-if="filteredTemplates.length===0" kind="empty" message="No hay plantillas para estos filtros."/><section v-else class="cards"><article v-for="template in filteredTemplates" :key="template.id" class="card"><h2>{{ template.name }}</h2><p>Versión {{ template.version }} · {{ template.active?'Activa':'Inactiva' }} · {{ template.mandatory?'Política clínica obligatoria':'Sin política global' }}</p><p>Procedimientos: {{ template.procedureNames || 'Sin asociaciones' }}</p><p>{{ template.body }}</p><div class="actions"><button @click="preview=template">Vista previa</button><button @click="openEditor(template)">Nueva versión</button><button @click="toggle(template)">{{ template.active?'Desactivar':'Activar' }}</button></div></article></section></template>
    <template v-else><div class="filters"><input v-model="query" type="search" aria-label="Buscar consentimiento" placeholder="Buscar paciente o plantilla"><select v-model="recordStatus" aria-label="Filtrar estado"><option value="">Todos los estados</option><option value="accepted">Aceptado</option><option value="rejected">Rechazado</option><option value="revoked">Revocado</option></select></div><StateMessage v-if="filteredRecords.length===0" kind="empty" message="Todavía no hay consentimientos vinculados a visitas clínicas."/><section v-else class="cards"><article v-for="record in filteredRecords" :key="record.id" class="card"><h2>{{ record.template_name }} · v{{ record.template_version }}</h2><p>Paciente: {{ record.patient_name }} · Firmante: {{ record.signed_by }}<span v-if="record.representative_relationship"> · Representante: {{ record.representative_relationship }}<span v-if="record.representative_kinship"> ({{ record.representative_kinship }})</span></span></p><p>Tipo: {{ record.signature_type }} · Fecha: {{ formatDate(record.signed_at) }} · Estado: {{ record.status }}</p><p v-if="record.status_reason">Motivo: {{ record.status_reason }}</p><p class="notice">La imagen capturada es evidencia local de interfaz, no verifica identidad ni equivale a firma electrónica certificada.</p><div class="actions"><button @click="preview=record">Ver snapshot</button><button v-if="record.status==='accepted'" @click="setRecordStatus(record,'revoked')">Marcar revocado</button></div></article></section></template>
    <MainModal :showModal="editorOpen" :defaultButton="false" @close-modal="editorOpen=false"><h2>{{ editor.id?'Crear versión de plantilla':'Nueva plantilla' }}</h2><form class="form" @submit.prevent="saveTemplate"><label>Nombre<input v-model.trim="editor.name" required maxlength="180"></label><label>Versión siguiente<input :value="editor.version" readonly></label><label>Texto del documento<textarea v-model="editor.body" rows="9" required maxlength="20000"></textarea></label><label class="choice"><input v-model="editor.mandatory" type="checkbox"> Requerida por política clínica en todos los encuentros</label><fieldset><legend>Procedimientos aplicables</legend><label v-for="procedure in procedures" :key="procedure.id" class="choice"><input v-model="editor.procedureIds" type="checkbox" :value="procedure.id">{{ procedure.name }}{{ procedure.status ? '' : ' (inactivo)' }}</label><p v-if="procedures.length===0" class="notice">No hay procedimientos disponibles.</p></fieldset><label class="choice"><input v-model="editor.active" type="checkbox"> Activa para nuevos encuentros</label><StateMessage v-if="formError" kind="error" :message="formError"/><div class="actions"><button type="button" @click="editorOpen=false">Cancelar</button><button class="primary">Guardar plantilla</button></div></form></MainModal>
    <MainModal :showModal="Boolean(preview)" :defaultButton="false" @close-modal="preview=null"><article v-if="preview" class="document-preview"><h2>{{ preview.name || preview.template_name }}</h2><p>Paciente: {{ preview.patient_name || 'Vista previa · Nombre del paciente' }}</p><p>Fecha: {{ formatDate(preview.signed_at || new Date().toISOString()) }}</p><p class="body">{{ preview.content_snapshot || preview.body }}</p><p>Versión {{ preview.template_version || preview.version }} · {{ preview.status||'Borrador' }}</p><img v-if="preview.signature_data" :src="preview.signature_data" alt="Firma manuscrita capturada en modo demostración"><div class="actions no-print"><button @click="print">Imprimir</button><button @click="exportSnapshot(preview)">Exportar JSON</button></div></article></MainModal>
  </main>
</template>

<script>
import consentTemplatesApi from "api/consent-templates/index.js";
import consentsApi from "api/consents/index.js";
import patientApi from "api/patient/index.js";
import proceduresApi from "api/procedures/index.js";
import MainModal from "@/components/MainModal.vue";
import { showErrorToast } from "api/errors.js";
import StateMessage from "@/components/StateMessage.vue";

export default {
  components: { MainModal, StateMessage },
  data() {
    return {
      templates: [],
      consents: [],
      patients: [],
      procedures: [],
      loading: true,
      error: "",
      formError: "",
      tab: "templates",
      query: "",
      statusFilter: "",
      recordStatus: "",
      editorOpen: false,
      editor: this.blank(),
      preview: null,
    };
  },
  computed: {
    filteredTemplates() {
      return this.templates.filter((t) => {
        const byStatus = !this.statusFilter || (this.statusFilter === "active") === t.active;
        const byQuery = !this.query || t.name.toLowerCase().includes(this.query.toLowerCase());
        return byStatus && byQuery;
      });
    },
    filteredRecords() {
      return this.consents.filter((r) => {
        const byStatus = !this.recordStatus || r.status === this.recordStatus;
        const byQuery = !this.query || `${r.patient_name} ${r.template_name}`.toLowerCase().includes(this.query.toLowerCase());
        return byStatus && byQuery;
      });
    },
  },
  async created() {
    await this.load();
  },
  methods: {
    blank() {
      return {
        id: "",
        name: "",
        version: "1.0",
        body: "",
        active: true,
        mandatory: false,
        procedureIds: [],
      };
    },
    nextVersion(value) {
      const parts = String(value || "1.0").split(".");
      const last = parts.length - 1;
      const parsed = Number(parts[last]);
      parts[last] = String((Number.isInteger(parsed) ? parsed : 0) + 1);
      return parts.join(".");
    },
    async load() {
      this.loading = true;
      this.error = "";
      try {
          const [tplRes, conRes, patRes, procedureRes] = await Promise.all([
          consentTemplatesApi.getConsentTemplates({ per_page: 100 }),
          consentsApi.getConsents({ per_page: 100 }),
          patientApi.getPatients({ per_page: 100 }),
            proceduresApi.getProcedures({ per_page: 100 }),
        ]);
        const tplList = tplRes.data?.data || tplRes.data || [];
        const conList = conRes.data?.data || conRes.data || [];
        const patList = patRes.data?.data || patRes.data || [];
          const procedureList = procedureRes.data?.data || procedureRes.data || [];
          this.procedures = Array.isArray(procedureList) ? procedureList : procedureList.data || [];
        const patientById = {};
        patList.forEach((p) => { patientById[p.id] = p; });

        this.templates = tplList.map((t) => ({
          id: t.id,
          name: t.name,
          version: t.version,
          body: t.content,
          active: t.status,
          mandatory: t.required,
          status: t.status,
          procedureIds: (t.procedures || []).map((procedure) => procedure.id),
          procedureNames: (t.procedures || []).map((procedure) => procedure.name).join(", "),
        }));
        this.consents = conList.map((c) => {
          const patient = patientById[c.patient_id] || {};
          const template = this.templates.find((t) => t.id === c.template_id) || {};
          return {
            id: c.id,
            template_name: c.template_name_snapshot || template.name || "Plantilla",
            template_version: c.template_version_snapshot,
            patient_name: patient.full_name || `${patient.first_name || ""} ${patient.last_name || ""}`.trim() || "Paciente",
            signed_by: c.signed_by,
            signature_type: c.signature_type,
            representative_relationship: c.representative_relationship_snapshot || "",
            representative_kinship: c.representative_kinship_snapshot || "",
            signed_at: c.signed_at,
            status: c.status,
            content_snapshot: c.content_snapshot,
            signature_data: c.signature_data,
            status_reason: c.status_reason,
          };
        });
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cargar los consentimientos.");
      } finally {
        this.loading = false;
      }
    },
    openEditor(template) {
      this.editor = template
        ? {
            ...template,
            body: template.body || "",
            version: this.nextVersion(template.version),
            procedureIds: [...(template.procedureIds || [])],
          }
        : this.blank();
      this.formError = "";
      this.editorOpen = true;
    },
    async saveTemplate() {
      this.formError = "";
      if (!this.editor.name.trim() || !this.editor.body.trim()) {
        this.formError = "El nombre y el contenido son obligatorios.";
        return;
      }
      const payload = {
        name: this.editor.name.trim(),
        version: this.editor.version.trim() || "1.0",
        content: this.editor.body.trim(),
        required: !!this.editor.mandatory,
        status: !!this.editor.active,
        procedure_ids: this.editor.procedureIds,
      };
      try {
        if (this.editor.id) {
          await consentTemplatesApi.updateConsentTemplate(this.editor.id, payload);
        } else {
          await consentTemplatesApi.createConsentTemplate(payload);
        }
        this.editorOpen = false;
        await this.load();
      } catch (error) {
        this.formError = showErrorToast(error, "No fue posible guardar la plantilla.");
      }
    },
    async toggle(template) {
      try {
        await consentTemplatesApi.changeConsentTemplateStatus(template.id, !template.active);
        await this.load();
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cambiar el estado.");
      }
    },
    async setRecordStatus(record, status) {
      try {
        await consentsApi.revokeConsent(record.id, `Estado cambiado a ${status} desde la interfaz.`);
        await this.load();
      } catch (error) {
        this.error = showErrorToast(error, "No fue posible cambiar el estado del consentimiento.");
      }
    },
    formatDate(value) {
      if (!value) return "Sin fecha";
      return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
    },
    print() {
      window.print();
    },
    exportSnapshot(record) {
      const blob = new Blob([JSON.stringify(record, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "consentimiento.json";
      link.click();
      URL.revokeObjectURL(url);
    },
  },
};
</script>
<style scoped>
.clinical-page{max-width:1100px;width:100%;margin:auto;padding:var(--space-5)}.page-heading,.actions,.filters,.tabs{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);flex-wrap:wrap}.eyebrow{color:var(--color-primary);font-weight:700}.tabs{justify-content:flex-start;margin:var(--space-4) 0}.tabs button[aria-selected="true"]{outline:2px solid var(--color-primary)}.filters input{flex:1}.cards{display:grid;gap:var(--space-3);margin-top:var(--space-4)}.card,.document-preview{padding:var(--space-4);background:var(--color-surface);border:1px solid var(--color-border);border-radius:var(--radius-md)}.form{display:grid;gap:var(--space-3);min-width:min(650px,82vw)}.form label{display:grid;gap:var(--space-2)}.form .choice{display:flex;align-items:center}.form .choice input{width:auto}.body{white-space:pre-wrap;line-height:1.7}.notice{color:var(--color-warning)}.document-preview img{display:block;width:min(100%,450px);border-bottom:1px solid #111}.actions{justify-content:flex-start}@media(max-width:700px){.clinical-page{padding:var(--space-3)}.page-heading{align-items:flex-start;flex-direction:column}.form{min-width:0}}@media print{.no-print{display:none!important}.document-preview{border:0;color:#000}}
</style>
