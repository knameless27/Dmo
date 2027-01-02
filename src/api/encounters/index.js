import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getEncounters = (params = {}) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/encounters",
  });

const getEncounter = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/encounters",
  });

const getEncounterSoap = (id) =>
  defaultMethod({
    method: "get",
    endpoint: `ortho/encounters/${id}/soap`,
  });

const updateEncounterSoap = (id, data) =>
  defaultMethod({
    data,
    method: "patch",
    endpoint: `ortho/encounters/${id}/soap`,
  });

const addEncounterAddendum = (id, data) =>
  defaultMethod({
    data,
    method: "post",
    endpoint: `ortho/encounters/${id}/addenda`,
  });

const addEncounterIntervention = (id, data) =>
  defaultMethod({
    data,
    method: "post",
    endpoint: `ortho/encounters/${id}/interventions`,
  });

const updateEncounterIntervention = (encounterId, interventionId, data) =>
  defaultMethod({
    data,
    method: "patch",
    endpoint: `ortho/encounters/${encounterId}/interventions/${interventionId}`,
  });

const getEncounterSoapTemplates = () =>
  defaultMethod({
    method: "get",
    endpoint: "ortho/encounter-soap-templates",
  });

const createEncounterSoapTemplate = (data) =>
  defaultMethod({
    data,
    method: "post",
    endpoint: "ortho/encounter-soap-templates",
  });

const deleteEncounterSoapTemplate = (id) =>
  defaultMethod({
    method: "delete",
    endpoint: `ortho/encounter-soap-templates/${id}`,
  });

const getEncounterTypes = (params = {}) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/encounter-types",
  });

const getEncounterType = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/encounter-types",
  });

const startFromAppointment = (appointmentId, data = {}) =>
  defaultMethod({
    data,
    method: "post",
    endpoint: `ortho/appointments/${appointmentId}/start-encounter`,
  });

const startWalkIn = (data, idempotencyKey) =>
  defaultMethod({
    data,
    method: "post",
    endpoint: "ortho/encounters/walk-in",
    headers: { "Idempotency-Key": idempotencyKey },
  });

const attachTreatment = (encounterId, treatmentId) =>
  defaultMethod({
    data: { treatment_id: treatmentId },
    method: "post",
    endpoint: `ortho/encounters/${encounterId}/treatments`,
  });

const detachTreatment = (encounterId, treatmentId) =>
  defaultMethod({
    method: "delete",
    endpoint: "ortho/encounters",
    id: `${encounterId}/treatments/${treatmentId}`,
  });

const updateEncounter = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/encounters", id });

const changeEncounterStatus = (id, encounter_state_id, reason = null) =>
  defaultMethod({
    data: { encounter_state_id, ...(reason ? { reason } : {}) },
    method: "patch",
    endpoint: `ortho/encounters/${id}/status`,
  });

export default {
  getEncounters,
  getEncounter,
  getEncounterSoap,
  updateEncounterSoap,
  addEncounterAddendum,
  addEncounterIntervention,
  updateEncounterIntervention,
  getEncounterSoapTemplates,
  createEncounterSoapTemplate,
  deleteEncounterSoapTemplate,
  getEncounterTypes,
  getEncounterType,
  startFromAppointment,
  startWalkIn,
  attachTreatment,
  detachTreatment,
  updateEncounter,
  changeEncounterStatus,
};
