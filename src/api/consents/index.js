import defaultMethod from "api/index.js";

const queryString = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== "" && value != null)
  );
  return query.toString();
};

const getConsents = (params) =>
  defaultMethod({
    data: `?${queryString(params)}`,
    method: "get",
    endpoint: "ortho/consents",
  });

const getConsent = (id) =>
  defaultMethod({
    data: id,
    method: "get",
    endpoint: "ortho/consents",
  });

const getApplicableConsents = (encounterId) =>
  defaultMethod({
    method: "get",
    endpoint: `ortho/encounters/${encounterId}/consents/applicable`,
  });

const createConsent = (data) =>
  defaultMethod({ data, method: "post", endpoint: "ortho/consents" });

const revokeConsent = (id, reason) =>
  defaultMethod({
    data: reason ? { reason } : {},
    method: "patch",
    endpoint: `ortho/consents/${id}/revoke`,
  });

export default {
  getConsents,
  getConsent,
  getApplicableConsents,
  createConsent,
  revokeConsent,
};
