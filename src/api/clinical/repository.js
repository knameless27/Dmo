import { showErrorToast } from "api/errors.js";

const STORAGE_PREFIX = "lumii:clinical-demo:v1";
const procedures = [
  { id: "demo-proc-1", name: "Valoración odontológica", category: "odontología", description: "Evaluación clínica general.", duration: 30, active: true, fields: ["Hallazgos", "Plan"] },
  { id: "demo-proc-2", name: "Limpieza dental", category: "odontología", description: "Profilaxis y educación de higiene.", duration: 45, active: true, fields: ["Hallazgos", "Recomendaciones"] },
];
const templates = [
  { id: "demo-consent-1", name: "Consentimiento para atención odontológica", category: "procedimiento", version: 1, active: true, fields: ["paciente", "documento", "fecha", "procedimiento"], body: "Declaro que recibí información clara sobre el procedimiento, sus beneficios, riesgos y alternativas. Pude hacer preguntas y autorizo su realización." },
];
const initialData = () => ({
  patients: [{ id: "demo-patient-1", name: "Paciente de demostración", document: "DEMO-001" }],
  professionals: [{ id: "demo-professional-1", name: "Profesional de demostración" }],
  procedures,
  templates,
  templateVersions: [],
  encounters: [],
  signedConsents: [],
  dashboard: {
    isDemo: true,
    period: "Últimos 7 días",
    metrics: { appointments: 48, patients: 216, completedVisits: 32, pendingConsents: 4 },
    weekly: [
      { label: "Lun", appointments: 8, completed: 6 }, { label: "Mar", appointments: 6, completed: 5 },
      { label: "Mié", appointments: 9, completed: 7 }, { label: "Jue", appointments: 5, completed: 4 },
      { label: "Vie", appointments: 10, completed: 7 }, { label: "Sáb", appointments: 10, completed: 3 },
    ],
    next: [
      { time: "09:00", patient: "Paciente de demostración", kind: "Valoración odontológica", professional: "Profesional de demostración" },
      { time: "10:30", patient: "Paciente de demostración", kind: "Control de ortodoncia", professional: "Profesional de demostración" },
      { time: "11:15", patient: "Paciente de demostración", kind: "Limpieza dental", professional: "Profesional de demostración" },
    ],
  },
});

function businessScope() {
  return localStorage.getItem("active_business_id") || "no-business-selected";
}
function read() {
  const key = `${STORAGE_PREFIX}:${businessScope()}`;
  try {
    const saved = localStorage.getItem(key);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    showErrorToast(error);
    console.warn("No se pudo leer el espacio clínico de demostración.", error);
  }
  const data = initialData();
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}
function write(data) {
  localStorage.setItem(`${STORAGE_PREFIX}:${businessScope()}`, JSON.stringify(data));
  return data;
}
function id() {
  return window.crypto?.randomUUID?.() || `demo-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// Contract boundary: replace this adapter with the authenticated API adapter when backend routes exist.
// Demo records use a separate storage namespace and never fall back to live API data.
export const clinicalRepository = {
  provider: "demo-local",
  async list(resource) { return read()[resource] || []; },
  async getEncounters(filters = {}) {
    const encounters = read().encounters || [];
    const { patient_id, status, search, per_page = 25 } = filters;
    let results = encounters;

    if (patient_id) {
      results = results.filter((e) => e.patient_id === patient_id);
    }
    if (status) {
      results = results.filter((e) => e.status === status);
    }
    if (search) {
      const searchLower = search.toLowerCase();
      results = results.filter((e) =>
        e.patient_id.toLowerCase().includes(searchLower) ||
        e.reason.toLowerCase().includes(searchLower) ||
        (e.professional_id && e.professional_id.toLowerCase().includes(searchLower))
      );
    }

    return {
      data: results.slice(0, per_page),
      total: results.length,
      page: Math.floor((results.length - 1) / per_page) + 1,
      pages: Math.ceil(results.length / per_page),
    };
  },
  async getEncounter(recordId) { return (read().encounters || []).find((item) => item.id === recordId) || null; },
  async saveEncounters(record) {
    const data = read();
    const saved = { ...record, id: record.id || id(), created_at: record.created_at || record.updated_at || new Date().toISOString() };
    data.encounters = (data.encounters || []).filter((item) => item.id !== record.id).concat(saved);
    write(data);
    return saved;
  },
  async updateEncounter(recordId, record) {
    const data = read();
    const index = data.encounters.findIndex((item) => item.id === recordId);
    if (index < 0) throw new Error("Encuentro no encontrado.");
    data.encounters[index] = { ...data.encounters[index], ...record, updated_at: new Date().toISOString() };
    write(data);
    return data.encounters[index];
  },
  async deleteEncounter(recordId) {
    const data = read();
    data.encounters = (data.encounters || []).filter((item) => item.id !== recordId);
    write(data);
  },
  async get(resource, recordId) { return (read()[resource] || []).find((item) => item.id === recordId) || null; },
  async save(resource, record) {
    const data = read();
    const list = data[resource] || [];
    const saved = { ...record, id: record.id || id(), updated_at: new Date().toISOString() };
    const index = list.findIndex((item) => item.id === saved.id);
    if (index < 0) list.unshift({ ...saved, created_at: saved.created_at || saved.updated_at });
    else list.splice(index, 1, saved);
    data[resource] = list;
    write(data);
    return saved;
  },
  async remove(resource, recordId) {
    const data = read();
    data[resource] = (data[resource] || []).filter((item) => item.id !== recordId);
    write(data);
  },
};

export const clinicalContracts = {
  encounter: ["id", "patient_id", "professional_id", "encounter_date", "reason", "status", "clinical_notes", "procedure_ids", "treatment", "medications", "consent_ids", "created_at", "updated_at"],
  procedure: ["id", "name", "category", "description", "active", "estimated_duration", "fields", "medications", "treatments", "required_consents"],
  consentTemplate: ["id", "name", "category", "version", "content", "fields", "active"],
  signedConsent: ["id", "patient_id", "encounter_id", "template_id", "template_version", "content_snapshot", "signature_data", "signed_by", "signed_at", "status"],
};
