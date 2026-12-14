import defaultMethod from "api/index.js";

const getPatients = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  ).toString();
  return defaultMethod({
    data: query ? `?${query}` : undefined,
    method: "get",
    endpoint: "ortho/patients",
  });
};

const getPatient = (id) =>
  defaultMethod({ data: id, method: "get", endpoint: "ortho/patients" });

const createPatient = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/patients" });

const updatePatient = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/patients", id });

const changePatientStatus = (id, status) =>
  defaultMethod({
    data: { status },
    method: "patch",
    endpoint: `ortho/patients/${id}/status`,
  });

const deletePatient = (id) =>
  defaultMethod({ method: "delete", endpoint: "ortho/patients", id });

export default {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  changePatientStatus,
  deletePatient,
};
