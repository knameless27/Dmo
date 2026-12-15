import defaultMethod from "api/index.js";

const getProfessionals = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  ).toString();
  return defaultMethod({
    data: query ? `?${query}` : undefined,
    method: "get",
    endpoint: "ortho/professionals",
  });
};

const getProfessional = (id) =>
  defaultMethod({ data: id, method: "get", endpoint: "ortho/professionals" });

const createProfessional = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/professionals" });

const updateProfessional = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/professionals", id });

const changeProfessionalStatus = (id, status) =>
  defaultMethod({
    data: { status },
    method: "patch",
    endpoint: `ortho/professionals/${id}/status`,
  });

export default {
  getProfessionals,
  getProfessional,
  createProfessional,
  updateProfessional,
  changeProfessionalStatus,
};
