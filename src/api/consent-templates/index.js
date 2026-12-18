import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getConsentTemplates = (params) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/consent-templates",
  });

const getConsentTemplate = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/consent-templates",
  });

const createConsentTemplate = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/consent-templates" });

const updateConsentTemplate = (id, data) =>
  defaultMethod({ data, method: "put", endpoint: `ortho/consent-templates/${id}` });

const changeConsentTemplateStatus = (id, status) =>
  defaultMethod({
    data: { status },
    method: "patch",
    endpoint: `ortho/consent-templates/${id}/status`,
  });

const deleteConsentTemplate = (id) =>
  defaultMethod({ data: id, method: "delete", endpoint: `ortho/consent-templates/${id}` });

export default {
  getConsentTemplates,
  getConsentTemplate,
  createConsentTemplate,
  updateConsentTemplate,
  changeConsentTemplateStatus,
  deleteConsentTemplate,
};
