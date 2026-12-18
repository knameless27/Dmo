import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getProcedures = (params) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/procedures",
  });

const getProcedure = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/procedures",
  });

const createProcedure = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/procedures" });

const updateProcedure = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/procedures", id });

const changeProcedureStatus = (id, status) =>
  defaultMethod({
    data: { status },
    method: "patch",
    endpoint: `ortho/procedures/${id}/status`,
  });

const deleteProcedure = (id) =>
  defaultMethod({
    data: id,
    method: "delete",
    endpoint: "ortho/procedures",
  });

export default {
  getProcedures,
  getProcedure,
  createProcedure,
  updateProcedure,
  changeProcedureStatus,
  deleteProcedure,
};
