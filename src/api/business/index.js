import defaultMethod from "api/index.js";

const list = () => defaultMethod({ method: "get", endpoint: "businesses" });
const switchBusiness = (businessId) => defaultMethod({ method: "post", endpoint: `businesses/${businessId}/switch`, data: {} });
const create = (data) => defaultMethod({ method: "post", endpoint: "businesses", data });
const update = (businessId, data) => defaultMethod({ method: "put", endpoint: "businesses", id: businessId, data });
const members = businessId => defaultMethod({ method: "get", endpoint: `businesses/${businessId}/members` });
const capabilities = businessId => defaultMethod({ method: "get", endpoint: `businesses/${businessId}/capabilities` });
const updateMember = (businessId, userId, data) => defaultMethod({ method: "put", endpoint: `businesses/${businessId}/members/${userId}`, data });
const addMember = (businessId, data) => defaultMethod({ method: "post", endpoint: `businesses/${businessId}/members`, data });

export default { list, create, update, members, capabilities, updateMember, addMember, switchBusiness };
