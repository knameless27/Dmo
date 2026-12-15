import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getTreatments = (params = {}) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/treatments",
  });

const getTreatment = (id) =>
  defaultMethod({ data: id, method: "get", endpoint: "ortho/treatments" });

const createTreatment = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/treatments" });

const updateTreatment = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/treatments", id });

const changeTreatmentStatus = (id, status, reason) =>
  defaultMethod({
    data: { status, reason },
    method: "patch",
    endpoint: `ortho/treatments/${id}/status`,
  });

const adjustTreatmentCost = (id, cost, reason) =>
  defaultMethod({
    data: { cost, reason },
    method: "patch",
    endpoint: `ortho/treatments/${id}/cost`,
  });

const getControls = (id) =>
  defaultMethod({ method: "get", endpoint: `ortho/treatments/${id}/controls` });

const getAppointmentOptions = (id, params = {}) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: `ortho/treatments/${id}/appointment-options`,
  });

const createControl = (id, data) =>
  defaultMethod({ data, method: "post", endpoint: `ortho/treatments/${id}/controls` });

const updateControl = (treatmentId, controlId, data) =>
  defaultMethod({
    data,
    method: "put",
    endpoint: `ortho/treatments/${treatmentId}/controls/${controlId}`,
  });

const changeControlStatus = (treatmentId, controlId, status, reason) =>
  defaultMethod({
    data: { status, reason },
    method: "patch",
    endpoint: `ortho/treatments/${treatmentId}/controls/${controlId}/status`,
  });

export default {
  getTreatments,
  getTreatment,
  createTreatment,
  updateTreatment,
  changeTreatmentStatus,
  adjustTreatmentCost,
  getControls,
  getAppointmentOptions,
  createControl,
  updateControl,
  changeControlStatus,
};
