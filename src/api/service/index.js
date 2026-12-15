import defaultMethod from "api/index.js";

const getServices = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  ).toString();
  return defaultMethod({
    data: query ? `?${query}` : undefined,
    method: "get",
    endpoint: "ortho/services",
  });
};

const getService = (id) =>
  defaultMethod({ data: id, method: "get", endpoint: "ortho/services" });

const createService = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/services" });

const updateService = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: "ortho/services", id });

const changeServiceStatus = (id, status) =>
  defaultMethod({
    data: { status },
    method: "patch",
    endpoint: `ortho/services/${id}/status`,
  });

export default {
  getServices,
  getService,
  createService,
  updateService,
  changeServiceStatus,
};
