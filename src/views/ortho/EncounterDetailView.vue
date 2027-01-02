<template>
  <main class="encounter-detail-page">
    <header class="topbar">
      <router-link class="back-link" :to="listLocation">← Volver a visitas</router-link>
      <span class="eyebrow">LUMII · CONSULTA CLÍNICA</span>
    </header>

    <p v-if="loading && !isCurrentEncounter" class="state-message" role="status">Cargando consulta...</p>
    <section v-else-if="error && !isCurrentEncounter" class="state-card error-card" role="alert">
      <h1>No pudimos abrir la consulta</h1>
      <p>{{ error }}</p>
      <button type="button" @click="loadEncounter">Reintentar</button>
    </section>

    <template v-else-if="encounter && isCurrentEncounter">
      <p v-if="error" class="state-message" role="alert">{{ error }}</p>
      <p v-if="timezoneWarning" class="timezone-warning" role="status">{{ timezoneWarning }}</p>
      <section class="patient-header">
        <div class="patient-heading">
          <div class="avatar" aria-hidden="true">{{ initials }}</div>
          <div class="patient-title">
            <p class="eyebrow">VISITA #{{ encounter.id }}</p>
            <h1>{{ patientName }}</h1>
            <p class="patient-subtitle">
              <span v-if="encounter.patient?.identification_number">
                {{ encounter.patient.identification_number }}
              </span>
              <span v-if="patientAge !== null">{{ patientAge }} años</span>
            </p>
          </div>
        </div>
        <router-link
          v-if="encounter.patient?.id"
          class="profile-link"
          :to="{ path: '/ortho/patients', query: { patient_id: encounter.patient.id } }"
        >
          Ver perfil del paciente
        </router-link>
      </section>

      <section class="summary-grid" aria-label="Datos de la visita">
        <article class="summary-card">
          <span>Tipo de visita</span>
          <strong>{{ encounter.type?.name || "Sin tipo asignado" }}</strong>
        </article>
        <article class="summary-card">
          <span>Profesional</span>
          <strong>{{ encounter.professional?.name || "Sin asignar" }}</strong>
        </article>
        <article class="summary-card">
          <span>Estado</span>
          <strong class="status-value">{{ statusLabel }}</strong>
        </article>
        <article class="summary-card">
          <span>Inicio</span>
          <strong>{{ formatDateTime(encounter.starts_at) }}</strong>
        </article>
      </section>
      <section v-if="encounter.status_manageable" class="completion-action">
        <div>
          <strong>¿Terminó la atención?</strong>
          <p>Revisa la información pendiente y los consentimientos antes de cerrar.</p>
        </div>
        <button
          type="button"
          :disabled="!encounter.finalization_state_id"
          @click="openCompletionReview"
        >
          Finalizar visita
        </button>
      </section>
      <p v-if="encounter.completed_at" class="completion-date">
        Visita finalizada {{ formatDateTime(encounter.completed_at) }}
      </p>

      <section class="context-grid">
        <article class="content-card context-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">CONTEXTO</p>
              <h2>Información del paciente</h2>
            </div>
            <router-link
              v-if="encounter.patient?.id"
              :to="{ path: '/ortho/patients', query: { patient_id: encounter.patient.id } }"
            >
              Abrir perfil
            </router-link>
          </div>
          <dl class="context-list">
            <div>
              <dt>Última visita</dt>
              <dd>{{ formatDateTime(encounter.patient_context?.last_visit_at) }}</dd>
            </div>
            <div>
              <dt>Próxima cita</dt>
              <dd>
                <template v-if="encounter.patient_context?.next_appointment">
                  {{ formatDateTime(encounter.patient_context.next_appointment.starts_at) }}
                  <small v-if="encounter.patient_context.next_appointment.service">
                    {{ encounter.patient_context.next_appointment.service }}
                  </small>
                  <small v-if="encounter.patient_context.next_appointment.professional">
                    {{ encounter.patient_context.next_appointment.professional }}
                  </small>
                </template>
                <template v-else>No hay próxima cita registrada.</template>
              </dd>
            </div>
            <div>
              <dt>Tratamientos vinculados</dt>
              <dd>
                <template v-if="encounter.treatments_accessible">
                  <ul v-if="encounter.treatments?.length" class="linked-treatments">
                    <li v-for="treatment in encounter.treatments" :key="treatment.id">
                      <span>{{ treatment.name }} · {{ treatment.status }}</span>
                      <button
                        v-if="encounter.treatments_manageable"
                        type="button"
                        :disabled="unlinkingTreatmentId === treatment.id"
                        @click="unlinkTreatment(treatment)"
                      >
                        {{ unlinkingTreatmentId === treatment.id ? "Quitando..." : "Desvincular" }}
                      </button>
                    </li>
                  </ul>
                  <span v-else>No hay tratamientos vinculados.</span>
                </template>
                <span v-else>No disponible con los permisos actuales.</span>
                <form
                  v-if="encounter.treatments_manageable && encounter.treatments_accessible"
                  class="treatment-link-form"
                  @submit.prevent="linkTreatment"
                >
                  <select v-model="selectedTreatmentId" aria-label="Tratamiento del paciente">
                    <option value="">Seleccionar tratamiento del paciente</option>
                    <option
                      v-for="treatment in availableTreatments"
                      :key="treatment.id"
                      :value="String(treatment.id)"
                    >
                      {{ treatment.name }} · {{ treatment.status }}
                    </option>
                  </select>
                  <button type="submit" :disabled="!selectedTreatmentId || linkingTreatment">
                    {{ linkingTreatment ? "Vinculando..." : "Vincular" }}
                  </button>
                </form>
                <p v-if="treatmentsError" class="resource-error">{{ treatmentsError }}</p>
              </dd>
            </div>
          </dl>
        </article>

        <article class="content-card context-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">HISTORIAL</p>
              <h2>Alertas y antecedentes</h2>
            </div>
          </div>
          <p v-if="!encounter.patient_medical_context_accessible" class="muted">
            El historial médico no está disponible con los permisos actuales.
          </p>
          <dl v-else class="medical-context-list">
            <div v-for="item in medicalContextFields" :key="item.key">
              <dt>{{ item.label }}</dt>
              <dd>{{ encounter.patient_medical_context?.[item.key] || emptyMedicalValue(item.key) }}</dd>
            </div>
          </dl>
        </article>
      </section>

      <EncounterSoapEditor
        v-if="encounter.soap_accessible"
        ref="soapEditor"
        :encounter-id="encounter.id"
        :editable="Boolean(encounter.soap_editable)"
        :addendum-allowed="Boolean(encounter.soap_addendum_allowed)"
        @saved="refreshEncounterTimeline"
        @addendum-created="loadEncounter"
      />

      <section class="work-grid">
        <article class="content-card timeline-card">
          <div class="section-heading">
            <div>
              <p class="eyebrow">REGISTRO CRONOLÓGICO</p>
              <h2>Actividad de la visita</h2>
            </div>
          </div>
          <p v-if="timelineRefreshError" class="resource-error" role="alert">{{ timelineRefreshError }}</p>
          <p v-if="timeline.length === 0" class="muted">Todavía no hay actividad registrada.</p>
          <ol v-else class="timeline">
            <li v-for="entry in timeline" :key="entry.key">
              <span class="timeline-marker" :class="`marker-${entry.kind}`" aria-hidden="true"></span>
              <div class="timeline-content">
                <div class="timeline-heading">
                  <strong>{{ entry.title }}</strong>
                  <time>{{ formatDateTime(entry.at) }}</time>
                </div>
                <p v-if="entry.description">{{ entry.description }}</p>
                <small v-if="entry.actor">Por {{ entry.actor }}</small>
              </div>
            </li>
          </ol>
        </article>

        <aside class="resources-column">
          <article class="content-card resource-card">
            <div class="section-heading">
              <div>
                <p class="eyebrow">ARCHIVOS</p>
                <h2>Documentos</h2>
              </div>
              <span class="count">{{ documents.length }}</span>
            </div>
            <p v-if="documentsError" class="resource-error">{{ documentsError }}</p>
            <p v-else-if="documents.length === 0" class="muted">No hay documentos asociados a esta visita.</p>
            <ul v-else class="resource-list">
              <li v-for="document in documents" :key="document.id">
                <div>
                  <strong>{{ document.title }}</strong>
                  <small>{{ document.document_type }} · {{ formatDateTime(document.created_at) }}</small>
                </div>
                <button type="button" :disabled="downloadingId === document.id" @click="downloadDocument(document)">
                  {{ downloadingId === document.id ? "Abriendo..." : "Abrir" }}
                </button>
              </li>
            </ul>
            <form
              v-if="encounter.documents_manageable"
              class="resource-upload-form"
              @submit.prevent="uploadEncounterDocument"
            >
              <label>
                Título
                <input v-model.trim="documentForm.title" type="text" maxlength="200" required>
              </label>
              <label>
                Tipo
                <select v-model="documentForm.documentType">
                  <option value="encounter_attachment">Documento clínico</option>
                  <option value="clinical_image">Imagen clínica</option>
                  <option value="imaging">Imagen diagnóstica</option>
                  <option value="lab_result">Resultado de laboratorio</option>
                </select>
              </label>
              <label>
                Archivo (máximo 10 MB)
                <input
                  type="file"
                  ref="documentFileInput"
                  accept="image/png,image/jpeg,application/pdf,.png,.jpg,.jpeg,.pdf,.txt,.doc,.docx"
                  required
                  @change="selectEncounterDocument"
                >
              </label>
              <button type="submit" :disabled="uploadingDocument || !documentForm.file">
                {{ uploadingDocument ? "Subiendo..." : "Subir documento" }}
              </button>
            </form>
          </article>

          <article class="content-card resource-card">
            <div class="section-heading">
              <div>
                <p class="eyebrow">AUTORIZACIONES</p>
                <h2>Consentimientos</h2>
              </div>
              <span class="count">{{ applicableConsents.length }}</span>
            </div>
            <p v-if="applicableConsentsError" class="resource-error">{{ applicableConsentsError }}</p>
            <p v-else-if="applicableConsents.length === 0" class="muted">
              No hay requisitos de consentimiento configurados para esta visita.
            </p>
            <ul v-else class="resource-list">
              <li v-for="requirement in applicableConsents" :key="`${requirement.template_id}-${requirement.procedure_id || 'clinic'}`">
                <div>
                  <strong>{{ requirement.template_name }} · v{{ requirement.template_version }}</strong>
                  <small>
                    {{ requirement.source === "clinic_policy" ? "Política de clínica" : requirement.procedure_name }}
                    · {{ requirement.required ? "Obligatorio" : "Aplicable" }}
                    · {{ requirement.status || "Sin respuesta" }}
                  </small>
                </div>
                <button
                  v-if="encounter.consents_manageable && requirement.status !== 'accepted'"
                  type="button"
                  @click="startConsentResponse(requirement)"
                >
                  Registrar respuesta
                </button>
              </li>
            </ul>
            <p v-if="consentsError" class="resource-error">
              No se pudo cargar el historial de consentimientos: {{ consentsError }}
            </p>
            <details v-if="consents.length" class="consent-history">
              <summary>Registros de esta visita ({{ consents.length }})</summary>
              <ul class="resource-list">
                <li v-for="consent in consents" :key="consent.id">
                  <div>
                    <strong>{{ consent.template_name_snapshot || consent.template?.name || "Consentimiento" }}</strong>
                    <small>{{ consent.status }} · {{ formatDateTime(consent.signed_at) }} · {{ consent.signed_by }}</small>
                  </div>
                  <router-link :to="{ path: '/ortho/consents', query: { patient_id: encounter.patient_id } }">
                    Ver
                  </router-link>
                </li>
              </ul>
            </details>
            <form
              v-if="consentFormRequirement"
              class="consent-response-form"
              @submit.prevent="submitConsentResponse"
            >
              <h3>{{ consentFormRequirement.template_name }} · v{{ consentFormRequirement.template_version }}</h3>
              <p class="muted">
                {{ consentFormRequirement.content }}
              </p>
              <label>
                Respuesta
                <select v-model="consentForm.status">
                  <option value="accepted">Aceptado</option>
                  <option value="rejected">Rechazado</option>
                </select>
              </label>
              <label>
                Firmante
                <select v-model="consentForm.signatureType">
                  <option value="paciente">Paciente</option>
                  <option value="representante" :disabled="!eligibleRepresentatives.length">Representante</option>
                  <option value="acudiente" :disabled="!eligibleRepresentatives.length">Acudiente</option>
                  <option value="tutor_legal" :disabled="!eligibleRepresentatives.length">Tutor legal</option>
                </select>
              </label>
              <label v-if="consentForm.signatureType === 'paciente'">
                Nombre del paciente que responde
                <input v-model.trim="consentForm.signedBy" type="text" maxlength="180" required>
              </label>
              <label v-else>
                Representante autorizado y verificado
                <select v-model="consentForm.representativeId" required>
                  <option value="">Seleccionar representante</option>
                  <option
                    v-for="representative in eligibleRepresentatives"
                    :key="representative.id"
                    :value="String(representative.id)"
                  >
                    {{ representative.full_name }} · {{ representative.relationship }}
                  </option>
                </select>
              </label>
              <template v-if="consentForm.status === 'accepted'">
                <label>
                  Firma capturada (opcional)
                  <canvas
                    ref="signatureCanvas"
                    class="signature-canvas"
                    width="560"
                    height="160"
                    aria-label="Área para capturar una firma dibujada"
                    @pointerdown="beginSignature"
                    @pointermove="moveSignature"
                    @pointerup="endSignature"
                    @pointercancel="endSignature"
                  ></canvas>
                </label>
                <button type="button" class="secondary-button" @click="clearSignature">Limpiar firma</button>
                <p class="muted">
                  Esta imagen no verifica identidad ni constituye una firma electrónica certificada.
                </p>
              </template>
              <label v-else>
                Motivo (opcional)
                <textarea v-model.trim="consentForm.statusReason" maxlength="2000" rows="2"></textarea>
              </label>
              <p v-if="consentFormError" class="resource-error">{{ consentFormError }}</p>
              <div class="form-actions">
                <button type="button" class="secondary-button" @click="cancelConsentResponse">Cancelar</button>
                <button type="submit" :disabled="submittingConsent">
                  {{ submittingConsent ? "Guardando..." : "Guardar respuesta" }}
                </button>
              </div>
            </form>
          </article>
          <EncounterInterventionsPanel
            v-if="encounter.interventions_accessible"
            ref="interventionsPanel"
            :encounter-id="encounter.id"
            :interventions="encounter.interventions || []"
            :manageable="Boolean(encounter.interventions_manageable)"
            :timezone="timezone"
            :default-professional-id="encounter.professional_id"
            :default-professional-name="encounter.professional?.name || ''"
            :locked-professional-id="encounter.assigned_professional_id"
            @updated="loadEncounter"
          />
        </aside>
      </section>

      <MainModal
        :show-modal="completionReviewOpen"
        :default-button="false"
        :show-close-button="!completingEncounter"
        modal-class="completion-modal"
        @close-modal="closeCompletionReview"
      >
        <div class="completion-review">
          <p class="eyebrow">CIERRE DE VISITA</p>
          <h2>Resumen de cierre</h2>
          <p>Revisa los registros existentes. Los campos opcionales sin completar no impiden finalizar.</p>

          <section>
            <h3>Nota SOAP</h3>
            <p v-if="!encounter.soap_accessible" class="muted">
              No disponible con los permisos actuales.
            </p>
            <ul v-else-if="completionSoapSections.length">
              <li v-for="section in completionSoapSections" :key="section.key">
                {{ section.label }}: {{ section.statusLabel }}
              </li>
            </ul>
            <p v-else class="muted">No hay secciones SOAP registradas.</p>
            <p v-if="completionPendingSoapSections.length" class="completion-notice">
              Secciones sin evaluar: {{ completionPendingSoapSections.join(", ") }}. Puedes finalizar igualmente.
            </p>
          </section>

          <section>
            <h3>Consentimientos aplicables</h3>
            <p v-if="applicableConsentsError" class="resource-error" role="alert">
              {{ applicableConsentsError }}
            </p>
            <button
              v-if="applicableConsentsError"
              type="button"
              class="secondary-button"
              @click="refreshApplicableConsents"
            >
              Reintentar verificación
            </button>
            <p v-else-if="!applicableConsentsLoaded" class="muted" role="status">
              Verificando requisitos...
            </p>
            <p v-else-if="applicableConsents.length === 0" class="muted">
              No hay requisitos configurados para esta visita.
            </p>
            <ul v-else class="completion-consents">
              <li
                v-for="requirement in applicableConsents"
                :key="`${requirement.template_id}-${requirement.procedure_id || 'clinic'}`"
              >
                <span>
                  {{ requirement.template_name }}
                  <small v-if="requirement.procedure_name"> · {{ requirement.procedure_name }}</small>
                  <small> · {{ requirement.required ? "Obligatorio" : "Aplicable" }}</small>
                </span>
                <strong>{{ requirement.status || "Sin respuesta" }}</strong>
              </li>
            </ul>
            <p v-if="completionPendingConsents.length" class="completion-notice" role="alert">
              Debes registrar aceptación para:
              {{ completionPendingConsentNames }}.
            </p>
          </section>

          <section class="completion-counts" aria-label="Otros registros">
            <h3>Otros registros</h3>
            <p>
              Intervenciones: {{ encounter.interventions?.length || 0 }} ·
              Documentos: {{ documents.length }} ·
              Tratamientos: {{ encounter.treatments?.length || 0 }}
            </p>
            <p class="muted">Estos registros y las secciones SOAP opcionales no bloquean el cierre.</p>
          </section>

          <label class="completion-reason">
            Nota de cierre (opcional)
            <textarea v-model.trim="completionReason" maxlength="2000" rows="3"></textarea>
          </label>
          <p v-if="completionError" class="resource-error" role="alert">{{ completionError }}</p>
          <div class="form-actions">
            <button
              type="button"
              class="secondary-button"
              :disabled="completingEncounter"
              @click="closeCompletionReview"
            >
              Volver
            </button>
            <button
              type="button"
              :disabled="!encounter.finalization_state_id || !applicableConsentsLoaded || applicableConsentsError || completionPendingConsents.length > 0 || completingEncounter"
              @click="finalizeEncounter"
            >
              {{ completingEncounter ? "Finalizando..." : "Confirmar cierre" }}
            </button>
          </div>
        </div>
      </MainModal>
    </template>
  </main>
</template>

<script>
import encountersApi from "api/encounters/index.js";
import EncounterSoapEditor from "./components/EncounterSoapEditor.vue";
import EncounterInterventionsPanel from "./components/EncounterInterventionsPanel.vue";
import MainModal from "@/components/MainModal.vue";
import clinicalDocumentApi from "api/clinical-documents/index.js";
import consentApi from "api/consents/index.js";
import treatmentApi from "api/treatment/index.js";
import businessApi from "api/business/index.js";
import patientApi from "api/patient/index.js";
import { getActiveBusinessId } from "auth_store/main.js";
import { getErrorMessage } from "api/errors.js";

const responseData = (response) => response?.data?.data || response?.data || response;
const responseItems = (response) => {
  const data = responseData(response);
  return Array.isArray(data) ? data : data?.data || [];
};

const eventLabels = {
  create: "Visita creada",
  started_from_appointment: "Consulta iniciada desde una cita",
  walk_in_started: "Consulta walk-in iniciada",
  edit: "Datos de la visita actualizados",
  status: "Estado actualizado",
  completion: "Visita finalizada",
  cancel: "Visita cancelada",
  intervention_added: "Intervención registrada",
  treatment_attached: "Tratamiento vinculado",
  treatment_detached: "Tratamiento desvinculado",
  soap_updated: "Nota SOAP actualizada",
};

const soapSectionLabels = {
  subjective: "Subjetivo",
  objective: "Objetivo",
  assessment: "Evaluación",
  plan: "Plan",
};

const soapStatusLabels = {
  not_applicable: "No aplica",
  not_assessed: "No evaluado",
  assessed_none: "Evaluado, sin hallazgos",
  documented: "Documentado",
};

export default {
  components: { EncounterSoapEditor, EncounterInterventionsPanel, MainModal },
  data() {
    return {
      encounter: null,
      documents: [],
      consents: [],
      applicableConsents: [],
      applicableConsentsError: "",
      applicableConsentsLoaded: false,
      eligibleRepresentatives: [],
      loading: true,
      error: "",
      documentsError: "",
      consentsError: "",
      consentFormError: "",
      consentFormRequirement: null,
      consentForm: {
        status: "accepted",
        statusReason: "",
        signatureType: "paciente",
        signedBy: "",
        representativeId: "",
      },
      submittingConsent: false,
      signatureDrawing: false,
      signatureDrawn: false,
      signatureData: "",
      documentForm: { title: "", documentType: "encounter_attachment", file: null },
      uploadingDocument: false,
      treatmentsError: "",
      availableTreatments: [],
      selectedTreatmentId: "",
      linkingTreatment: false,
      unlinkingTreatmentId: null,
      downloadingId: null,
      timezone: "America/Bogota",
      timezoneWarning: "",
      loadSequence: 0,
      timelineRefreshError: "",
      completionReviewOpen: false,
      completionReason: "",
      completionError: "",
      completingEncounter: false,
    };
  },
  computed: {
    isCurrentEncounter() {
      return Boolean(this.encounter?.id) && String(this.encounter.id) === String(this.$route.params.id);
    },
    medicalContextFields() {
      return [
        { key: "allergies", label: "Alergias" },
        { key: "medical_history", label: "Antecedentes médicos" },
        { key: "current_medications", label: "Medicamentos actuales" },
        { key: "relevant_conditions", label: "Enfermedades relevantes" },
        { key: "clinical_alerts", label: "Alertas clínicas" },
      ];
    },
    listLocation() {
      const date = this.$route.query.date;
      return { path: "/ortho/encounters", ...(date ? { query: { date } } : {}) };
    },
    patientName() {
      const patient = this.encounter?.patient;
      return patient?.full_name ||
        [patient?.first_name, patient?.last_name].filter(Boolean).join(" ") ||
        "Paciente";
    },
    initials() {
      return this.patientName.split(/\s+/).filter(Boolean).slice(0, 2)
        .map((part) => part[0]).join("").toUpperCase() || "P";
    },
    patientAge() {
      const value = this.encounter?.patient?.birth_date;
      if (!value) return null;
      const [year, month, day] = value.split("-").map(Number);
      if (!year || !month || !day) return null;
      const current = Object.fromEntries(new Intl.DateTimeFormat("en", {
        timeZone: this.timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date()).map(({ type, value: part }) => [type, part]));
      let age = Number(current.year) - year;
      if (Number(current.month) < month ||
        (Number(current.month) === month && Number(current.day) < day)) age -= 1;
      return age >= 0 && age < 130 ? age : null;
    },
    statusLabel() {
      return ({
        programado: "Programado",
        en_atencion: "En atención",
        en_proceso: "En atención",
        pendiente_completar: "Pendiente de completar",
        finalizado: "Finalizado",
        cancelado: "Cancelado",
      })[this.encounter?.state?.name] || this.encounter?.state?.name || "Sin estado";
    },
    completionSoapSections() {
      return Object.entries(this.encounter?.soap_summary || {}).map(([key, status]) => ({
        key,
        label: soapSectionLabels[key] || key,
        status,
        statusLabel: soapStatusLabels[status] || status,
      }));
    },
    completionPendingSoapSections() {
      return this.completionSoapSections
        .filter((section) => section.status === "not_assessed")
        .map((section) => section.label);
    },
    completionPendingConsents() {
      return this.applicableConsents.filter((requirement) =>
        requirement.required && requirement.status !== "accepted"
      );
    },
    completionPendingConsentNames() {
      return this.completionPendingConsents.map((requirement) => requirement.template_name).join(", ");
    },
    timeline() {
      const hiddenTimelineEvents = new Set([
        "intervention_added",
        "intervention_updated",
        "addendum_added",
      ]);
      const sectionLabels = {
        subjective: "Subjetivo",
        objective: "Objetivo",
        assessment: "Evaluación",
        plan: "Plan",
      };
      const events = (this.encounter?.events || [])
        .filter((event) => !hiddenTimelineEvents.has(event.event_type))
        .map((event) => ({
        key: `event-${event.id}`,
        kind: "event",
        title: eventLabels[event.event_type] || "Actividad registrada",
        description: event.event_type === "soap_updated"
          ? `Secciones actualizadas: ${(event.new_values?.changed_sections || [])
            .map((section) => sectionLabels[section] || section).join(", ")}`
          : event.reason || "",
        actor: event.actor?.name || "",
        at: event.created_at,
        }));
      const interventions = (this.encounter?.interventions || []).map((intervention) => ({
        key: `intervention-${intervention.id}`,
        kind: "intervention",
        title: intervention.name,
        description: [intervention.description, intervention.notes].filter(Boolean).join("\n"),
        actor: intervention.professional?.name || "",
        at: intervention.performed_at,
      }));
      const addenda = (this.encounter?.addenda || []).map((addendum) => ({
        key: `addendum-${addendum.id}`,
        kind: "addendum",
        title: "Adenda clínica",
        description: [`Motivo: ${addendum.reason}`, addendum.content].filter(Boolean).join("\n"),
        actor: addendum.creator?.name || "",
        at: addendum.created_at,
      }));
      const documents = this.documents.map((document) => ({
        key: `document-${document.id}`,
        kind: "document",
        title: `Documento: ${document.title}`,
        description: document.document_type,
        actor: "",
        at: document.created_at,
      }));
      const consents = this.consents.map((consent) => ({
        key: `consent-${consent.id}`,
        kind: "consent",
        title: `Consentimiento: ${consent.template?.name || "Registrado"}`,
        description: `Estado: ${consent.status}`,
        actor: consent.signed_by || "",
        at: consent.signed_at || consent.created_at,
      }));
      return [...events, ...interventions, ...addenda, ...documents, ...consents]
        .filter((entry) => entry.at)
        .sort((left, right) =>
          new Date(left.at) - new Date(right.at) || left.key.localeCompare(right.key)
        );
    },
  },
  created() {
    this.loadEncounter();
  },
  beforeRouteLeave() {
    return this.prepareClinicalExit();
  },
  beforeRouteUpdate(to, from) {
    if (to.params.id !== from.params.id) return this.prepareClinicalExit();
    return true;
  },
  watch: {
    "$route.params.id"() {
      this.documents = [];
      this.consents = [];
      this.applicableConsents = [];
      this.applicableConsentsError = "";
      this.applicableConsentsLoaded = false;
      this.documentsError = "";
      this.consentsError = "";
      this.cancelConsentResponse();
      this.loadEncounter();
    },
  },
  methods: {
    async prepareClinicalExit() {
      if (this.$refs.soapEditor && !(await this.$refs.soapEditor.prepareForLeave())) return false;
      if (this.$refs.interventionsPanel && !(await this.$refs.interventionsPanel.prepareForLeave())) return false;
      return true;
    },
    async refreshEncounterTimeline() {
      try {
        const response = await encountersApi.getEncounter(this.encounter.id);
        this.encounter = responseData(response);
        this.timelineRefreshError = "";
      } catch (error) {
        this.timelineRefreshError = getErrorMessage(error);
      }
    },
    emptyMedicalValue(key) {
      return key === "clinical_alerts" ? "Sin alertas registradas" : "Sin información registrada";
    },
    async loadTimezone() {
        try {
          const response = await businessApi.list();
          const businesses = response?.data?.data || response?.data || [];
          const active = businesses.find(
            (business) => String(business.id) === String(getActiveBusinessId())
          );
          if (active?.timezone) this.timezone = active.timezone;
        } catch (error) {
          this.timezoneWarning = `No se pudo leer la zona horaria de la clínica; se usará America/Bogota. ${getErrorMessage(error)}`;
        }
    },
    async loadEncounter() {
        const requestId = ++this.loadSequence;
        const encounterId = this.$route.params.id;
      this.loading = true;
      this.error = "";
      this.timelineRefreshError = "";
      this.treatmentsError = "";
      this.availableTreatments = [];
      this.selectedTreatmentId = "";
      try {
        const [encounterResponse] = await Promise.all([
            encountersApi.getEncounter(encounterId),
          this.loadTimezone(),
        ]);
          if (requestId !== this.loadSequence) return;
        this.encounter = responseData(encounterResponse);
        if (!this.encounter?.id) throw new Error("La respuesta no contiene el encuentro solicitado.");
          await this.loadResources(this.encounter.id, requestId);
      } catch (error) {
          if (requestId === this.loadSequence) this.error = getErrorMessage(error);
      } finally {
          if (requestId === this.loadSequence) this.loading = false;
      }
    },
      async loadResources(encounterId, requestId) {
        const treatmentRequest = this.encounter.treatments_accessible
          ? treatmentApi.getTreatments({ patient_id: this.encounter.patient_id, per_page: 100 })
          : Promise.resolve(null);
        const [documentsResult, consentsResult, applicableResult, treatmentsResult] = await Promise.allSettled([
        clinicalDocumentApi.getClinicalDocuments({
            encounter_id: encounterId,
          latest: false,
          per_page: 100,
        }),
        consentApi.getConsents({
          encounter_id: encounterId,
          per_page: 100,
        }),
        consentApi.getApplicableConsents(encounterId),
        treatmentRequest,
      ]);
      if (requestId !== this.loadSequence) return;

      if (documentsResult.status === "fulfilled") {
        this.documents = responseItems(documentsResult.value);
        this.documentsError = "";
      } else {
        this.documentsError = getErrorMessage(documentsResult.reason);
      }

      if (consentsResult.status === "fulfilled") {
        this.consents = responseItems(consentsResult.value);
        this.consentsError = "";
      } else {
        this.consentsError = getErrorMessage(consentsResult.reason);
      }

      if (applicableResult.status === "fulfilled") {
        this.applicableConsents = responseItems(applicableResult.value);
        this.applicableConsentsError = "";
        this.applicableConsentsLoaded = true;
      } else {
        this.applicableConsentsError = getErrorMessage(applicableResult.reason);
        this.applicableConsentsLoaded = false;
      }

      if (treatmentsResult.status === "fulfilled") {
        const linkedIds = new Set((this.encounter.treatments || []).map((item) => String(item.id)));
        this.availableTreatments = responseItems(treatmentsResult.value)
          .filter((treatment) => !linkedIds.has(String(treatment.id)));
      } else {
        this.treatmentsError = getErrorMessage(treatmentsResult.reason);
      }
    },
    async linkTreatment() {
      if (!this.selectedTreatmentId || this.linkingTreatment) return;
      this.linkingTreatment = true;
      this.treatmentsError = "";
      try {
        await encountersApi.attachTreatment(this.encounter.id, Number(this.selectedTreatmentId));
        await this.loadEncounter();
      } catch (error) {
        this.treatmentsError = getErrorMessage(error);
      } finally {
        this.linkingTreatment = false;
      }
    },
    async unlinkTreatment(treatment) {
      this.unlinkingTreatmentId = treatment.id;
      this.treatmentsError = "";
      try {
        await encountersApi.detachTreatment(this.encounter.id, treatment.id);
        await this.loadEncounter();
      } catch (error) {
        this.treatmentsError = getErrorMessage(error);
      } finally {
        this.unlinkingTreatmentId = null;
      }
    },
    async downloadDocument(document) {
      this.downloadingId = document.id;
      try {
        const response = await clinicalDocumentApi.getClinicalDocumentDownloadUrl(document.id);
        const download = responseData(response);
        if (!download?.download_url) throw new Error("El servidor no devolvió un enlace de descarga.");
        window.location.assign(download.download_url);
      } catch (error) {
        this.documentsError = getErrorMessage(error);
      } finally {
        this.downloadingId = null;
      }
    },
    async openCompletionReview() {
      this.completionReviewOpen = true;
      this.completionReason = "";
      this.completionError = "";
      await this.refreshApplicableConsents();
    },
    closeCompletionReview() {
      if (!this.completingEncounter) this.completionReviewOpen = false;
    },
    async refreshApplicableConsents() {
      this.applicableConsentsError = "";
      this.applicableConsentsLoaded = false;
      try {
        const response = await consentApi.getApplicableConsents(this.encounter.id);
        this.applicableConsents = responseItems(response);
        this.applicableConsentsLoaded = true;
        return true;
      } catch (error) {
        this.applicableConsentsError = getErrorMessage(error);
        return false;
      }
    },
    async finalizeEncounter() {
      if (this.completingEncounter || !this.encounter.finalization_state_id) return;
      this.completionError = "";
      if (!(await this.prepareClinicalExit())) return;
      await this.refreshEncounterTimeline();
      if (!(await this.refreshApplicableConsents())) {
        this.completionError = "No se pudieron verificar los consentimientos aplicables.";
        return;
      }
      if (this.completionPendingConsents.length) {
        this.completionError = "Registra aceptación para todos los consentimientos obligatorios antes de finalizar.";
        return;
      }

      this.completingEncounter = true;
      try {
        await encountersApi.changeEncounterStatus(
          this.encounter.id,
          this.encounter.finalization_state_id,
          this.completionReason || null
        );
        this.completionReviewOpen = false;
        await this.loadEncounter();
      } catch (error) {
        this.completionError = getErrorMessage(error);
      } finally {
        this.completingEncounter = false;
      }
    },
    selectEncounterDocument(event) {
      const file = event.target.files?.[0] || null;
      this.documentForm.file = file;
      if (file && !this.documentForm.title) this.documentForm.title = file.name;
    },
    async uploadEncounterDocument() {
      if (!this.documentForm.file || this.uploadingDocument) return;
      this.uploadingDocument = true;
      this.documentsError = "";
      try {
        await clinicalDocumentApi.uploadClinicalDocument({
          file: this.documentForm.file,
          patientId: this.encounter.patient_id,
          encounterId: this.encounter.id,
          title: this.documentForm.title,
          documentType: this.documentForm.documentType,
        });
        this.documentForm = { title: "", documentType: "encounter_attachment", file: null };
        if (this.$refs.documentFileInput) this.$refs.documentFileInput.value = "";
        await this.loadResources(this.encounter.id, this.loadSequence);
      } catch (error) {
        this.documentsError = getErrorMessage(error);
      } finally {
        this.uploadingDocument = false;
      }
    },
    async startConsentResponse(requirement) {
      this.consentFormRequirement = requirement;
      this.consentFormError = "";
      this.signatureData = "";
      this.signatureDrawn = false;
      this.eligibleRepresentatives = [];
      this.consentForm = {
        status: "accepted",
        statusReason: "",
        signatureType: "paciente",
        signedBy: this.patientName,
        representativeId: "",
      };
      try {
        const response = await patientApi.getPatientRepresentatives(this.encounter.patient_id);
        this.eligibleRepresentatives = responseItems(response).filter((representative) =>
          representative.status &&
          representative.authorized_to_sign &&
          representative.authorization_verified_at &&
          representative.authorization_verified_by_id
        );
      } catch (error) {
        this.consentFormError = getErrorMessage(error);
      }
    },
    cancelConsentResponse() {
      this.consentFormRequirement = null;
      this.consentFormError = "";
      this.signatureDrawing = false;
      this.signatureDrawn = false;
      this.signatureData = "";
    },
    signaturePoint(event) {
      const canvas = this.$refs.signatureCanvas;
      const bounds = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
        y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
      };
    },
    beginSignature(event) {
      if (this.consentForm.status !== "accepted") return;
      event.preventDefault();
      const canvas = this.$refs.signatureCanvas;
      const context = canvas.getContext("2d");
      const point = this.signaturePoint(event);
      context.beginPath();
      context.moveTo(point.x, point.y);
      canvas.setPointerCapture(event.pointerId);
      this.signatureDrawing = true;
    },
    moveSignature(event) {
      if (!this.signatureDrawing) return;
      const point = this.signaturePoint(event);
      const context = this.$refs.signatureCanvas.getContext("2d");
      context.lineWidth = 2;
      context.lineCap = "round";
      context.strokeStyle = "#1f2937";
      context.lineTo(point.x, point.y);
      context.stroke();
      this.signatureDrawn = true;
    },
    endSignature() {
      if (!this.signatureDrawing) return;
      this.signatureDrawing = false;
      this.signatureData = this.$refs.signatureCanvas.toDataURL("image/png");
    },
    clearSignature() {
      const canvas = this.$refs.signatureCanvas;
      if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
      this.signatureData = "";
      this.signatureDrawn = false;
    },
    async submitConsentResponse() {
      if (!this.consentFormRequirement || this.submittingConsent) return;
      this.submittingConsent = true;
      this.consentFormError = "";
      const payload = {
        patient_id: this.encounter.patient_id,
        encounter_id: this.encounter.id,
        template_id: this.consentFormRequirement.template_id,
        procedure_id: this.consentFormRequirement.procedure_id,
        status: this.consentForm.status,
        status_reason: this.consentForm.statusReason || null,
      };
      payload.signature_type = this.consentForm.signatureType;
      if (this.consentForm.signatureType === "paciente") {
        payload.signed_by = this.consentForm.signedBy;
      } else {
        payload.representative_id = Number(this.consentForm.representativeId);
      }
      if (this.consentForm.status === "accepted") {
        if (this.signatureDrawn) payload.signature_data = this.signatureData;
      }
      try {
        await consentApi.createConsent(payload);
        this.cancelConsentResponse();
        await this.loadResources(this.encounter.id, this.loadSequence);
      } catch (error) {
        this.consentFormError = getErrorMessage(error);
      } finally {
        this.submittingConsent = false;
      }
    },
    formatDateTime(value) {
      if (!value) return "Sin registro";
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: this.timezone,
      }).format(new Date(value));
    },
  },
};
</script>

<style scoped>
.encounter-detail-page {
  width: min(1200px, 100%);
  margin: 0 auto;
  padding: var(--space-5);
}

.topbar,
.patient-header,
.patient-heading,
.section-heading,
.timeline-heading,
.resource-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.topbar {
  margin-bottom: var(--space-5);
}

.back-link,
.profile-link,
.section-heading a,
.resource-list a {
  color: var(--color-primary);
  font-weight: 600;
  text-decoration: none;
}

.eyebrow {
  margin: 0 0 var(--space-2);
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: 700;
  letter-spacing: 0.06em;
}

.patient-header {
  align-items: flex-start;
  margin-bottom: var(--space-4);
}

.patient-heading {
  justify-content: flex-start;
}

.avatar {
  display: grid;
  width: 3.5rem;
  height: 3.5rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: 1rem;
  background: var(--color-secondary);
  color: var(--color-primary);
  font-size: 1.15rem;
  font-weight: 700;
}

h1,
h2,
p {
  margin-top: 0;
}

.patient-title h1 {
  margin-bottom: 0.25rem;
  font-size: clamp(1.6rem, 3vw, 2rem);
}

.patient-subtitle {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin: 0;
  color: var(--color-text-secondary);
}

.profile-link {
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  white-space: nowrap;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.summary-card,
.content-card {
  padding: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.summary-card {
  display: grid;
  gap: var(--space-2);
}

.summary-card span,
.context-list dt,
.muted {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.summary-card strong {
  overflow-wrap: anywhere;
}

.status-value {
  color: var(--color-primary);
}

.context-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  margin-bottom: var(--space-4);
}

.section-heading {
  align-items: flex-start;
  margin-bottom: var(--space-3);
}

.section-heading .eyebrow {
  margin-bottom: 0.25rem;
}

.section-heading h2 {
  margin-bottom: 0;
  font-size: var(--text-lg);
}

.context-list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.context-list div {
  display: grid;
  grid-template-columns: minmax(8rem, 0.7fr) 1.3fr;
  gap: var(--space-3);
}

.context-list dd {
  margin: 0;
}

.context-list dd {
  min-width: 0;
}

.linked-treatments {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.linked-treatments li,
.treatment-link-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.treatment-link-form {
  margin-top: var(--space-2);
}

.treatment-link-form select {
  min-width: min(100%, 16rem);
}

.medical-context-list {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.medical-context-list div {
  display: grid;
  grid-template-columns: minmax(8rem, 0.7fr) 1.3fr;
  gap: var(--space-3);
}

.medical-context-list dt {
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
  font-weight: 600;
}

.medical-context-list dd {
  margin: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.context-list small,
.resource-list small {
  display: block;
  margin-top: 0.2rem;
  color: var(--color-text-muted);
}

.work-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(18rem, 0.9fr);
  align-items: start;
  gap: var(--space-3);
}

.timeline {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline li {
  display: grid;
  grid-template-columns: 1rem 1fr;
  gap: var(--space-3);
  min-height: 4.5rem;
}

.timeline-marker {
  position: relative;
  width: 0.7rem;
  height: 0.7rem;
  margin: 0.35rem auto 0;
  border-radius: 50%;
  background: var(--color-primary);
}

.timeline li:not(:last-child) .timeline-marker::after {
  position: absolute;
  top: 0.8rem;
  left: 0.3rem;
  width: 1px;
  height: 3.8rem;
  background: var(--color-border);
  content: "";
}

.marker-document,
.marker-consent {
  background: var(--color-text-muted);
}

.timeline-content {
  padding-bottom: var(--space-3);
}

.timeline-heading {
  align-items: flex-start;
}

.timeline-heading time,
.timeline-content small {
  color: var(--color-text-muted);
  font-size: var(--text-sm);
}

.timeline-content p {
  margin: 0.35rem 0;
  color: var(--color-text-secondary);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.marker-intervention,
.marker-addendum {
  background: var(--color-primary);
}

.resources-column {
  display: grid;
  gap: var(--space-3);
}

.count {
  display: grid;
  min-width: 1.8rem;
  height: 1.8rem;
  place-items: center;
  border-radius: 99px;
  background: var(--color-surface-secondary);
  color: var(--color-text-secondary);
}

.resource-list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.resource-list li {
  align-items: flex-start;
  padding-top: var(--space-2);
  border-top: 1px solid var(--color-border);
}

.resource-list li > div {
  min-width: 0;
  overflow-wrap: anywhere;
}

.resource-list button {
  min-height: 2rem;
  padding: 0 var(--space-2);
}

.resource-error,
.error-card {
  color: var(--color-danger, #a52828);
}

.resource-upload-form,
.consent-response-form {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.resource-upload-form label,
.consent-response-form label {
  display: grid;
  gap: var(--space-2);
}

.consent-response-form > .muted {
  white-space: pre-wrap;
}

.signature-canvas {
  width: 100%;
  max-width: 560px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: #fff;
  touch-action: none;
}

.form-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.secondary-button {
  justify-self: start;
}

.consent-history {
  margin-top: var(--space-3);
}

.consent-history summary {
  cursor: pointer;
  color: var(--color-primary);
}

.state-message,
.state-card {
  padding: var(--space-5);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.timezone-warning {
  margin-bottom: var(--space-3);
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.error-card h1 {
  font-size: var(--text-lg);
}

.completion-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.completion-action p,
.completion-date {
  margin: 0.25rem 0 0;
  color: var(--color-text-secondary);
  font-size: var(--text-sm);
}

.completion-date {
  margin: calc(-1 * var(--space-3)) 0 var(--space-4);
}

.completion-review {
  display: grid;
  gap: var(--space-3);
}

.completion-review h2,
.completion-review h3 {
  margin-bottom: 0;
}

.completion-review section {
  padding-top: var(--space-3);
  border-top: 1px solid var(--color-border);
}

.completion-review ul {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-2) 0 0;
  padding-left: 1.25rem;
}

.completion-consents {
  padding: 0 !important;
  list-style: none;
}

.completion-consents li {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
}

.completion-consents small {
  color: var(--color-text-secondary);
}

.completion-notice {
  margin-top: var(--space-2);
  color: var(--color-danger, #a52828);
}

.completion-reason {
  display: grid;
  gap: var(--space-2);
}

@media (max-width: 850px) {
  .summary-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .work-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .encounter-detail-page {
    padding: var(--space-3);
  }

  .topbar,
  .patient-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .completion-action {
    align-items: flex-start;
    flex-direction: column;
  }

  .context-grid,
  .summary-grid {
    grid-template-columns: 1fr;
  }

  .context-list div {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }

  .medical-context-list div {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }

  .timeline-heading {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>
