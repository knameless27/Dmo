import axios from "axios";
import { getUser, removeCreds } from "auth_store/main.js";
import { getErrorMessage } from "api/errors.js";

const backUrl = process.env.VUE_APP_BACK_URL || "http://localhost:8000/api/";

// Dedicated Lumii Master HTTP client.
// Never sends X-Business-ID and does not force global /forbidden redirects so views can
// handle MFA (mfa_enrollment_required / mfa_verification_required) and reauth (423) inline.
const masterClient = axios.create({
  baseURL: backUrl,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
  },
});

const hasXsrfCookie = () =>
  typeof document !== "undefined" && document.cookie.split(";").some((c) => c.trim().startsWith("XSRF-TOKEN="));

masterClient.interceptors.request.use(async (config) => {
  const method = (config.method || "get").toLowerCase();
  if (["post", "put", "patch", "delete"].includes(method) && !hasXsrfCookie()) {
    await ensureCsrfCookie();
  }
  const user = getUser();
  const token = user?.token || null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Explicitly ensure no tenant header leaks onto master requests.
  delete config.headers["X-Business-ID"];
  delete config.headers["x-business-id"];
  return config;
});

masterClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    error.userMessage = getErrorMessage(error);
    error.errorCode = error.response?.data?.code || null;
    if (error.response?.status === 401 && error.response?.config?.url !== "auth/reauthenticate") {
      removeCreds();
      window.dispatchEvent(new Event("lumii:session-expired"));
    }
    if (
      error.response?.status === 403 &&
      ["mfa_enrollment_required", "mfa_verification_required"].includes(error.errorCode)
    ) {
      window.dispatchEvent(new CustomEvent("lumii:master-mfa-required", { detail: { code: error.errorCode } }));
    }
    return Promise.reject(error);
  }
);

export const ensureCsrfCookie = async () => {
  const rootUrl = backUrl.replace(/\/api\/?$/, "");
  try {
    await axios.get(`${rootUrl}/sanctum/csrf-cookie`, { withCredentials: true });
  } catch {
    // Non-fatal when using bearer tokens
  }
};

export const masterApi = {
  // Dashboard
  getDashboard: () => masterClient.get("master/dashboard"),

  // Businesses
  listBusinesses: (params = {}) => masterClient.get("master/businesses", { params }),
  getBusiness: (id) => masterClient.get(`master/businesses/${id}`),
  createBusiness: (payload) => masterClient.post("master/businesses", payload),
  updateBusiness: (id, payload) => masterClient.put(`master/businesses/${id}`, payload),
  updateBusinessStatus: (id, payload) => masterClient.patch(`master/businesses/${id}/status`, payload),
  retryProvision: (id) => masterClient.post(`master/businesses/${id}/retry-provision`),

  // Verified domains
  listDomains: (businessId) => masterClient.get(`master/businesses/${businessId}/domains`),
  addDomain: (businessId, payload) => masterClient.post(`master/businesses/${businessId}/domains`, payload),
  updateDomain: (businessId, domainId, payload) => masterClient.patch(`master/businesses/${businessId}/domains/${domainId}`, payload),
  deleteDomain: (businessId, domainId) => masterClient.delete(`master/businesses/${businessId}/domains/${domainId}`),

  // Memberships per business
  listMemberships: (businessId) => masterClient.get(`master/businesses/${businessId}/users`),
  assignMembership: (businessId, payload) => masterClient.post(`master/businesses/${businessId}/users`, payload),
  updateMembership: (businessId, userId, payload) => masterClient.patch(`master/businesses/${businessId}/users/${userId}`, payload),
  revokeMembership: (businessId, userId) => masterClient.delete(`master/businesses/${businessId}/users/${userId}`),

  // Global users
  listUsers: (params = {}) => masterClient.get("master/users", { params }),
  getUser: (id) => masterClient.get(`master/users/${id}`),
  createUser: (payload) => masterClient.post("master/users", payload),
  updateUser: (id, payload) => masterClient.put(`master/users/${id}`, payload),
  updateUserStatus: (id, payload) => masterClient.patch(`master/users/${id}/status`, payload),
  revokeUserSessions: (id) => masterClient.post(`master/users/${id}/revoke-sessions`),

  // Invitations
  listInvitations: (params = {}) => masterClient.get("master/invitations", { params }),
  createInvitation: (payload) => masterClient.post("master/invitations", payload),
  revokeInvitation: (id) => masterClient.delete(`master/invitations/${id}`),

  // Audit
  listAudit: (params = {}) => masterClient.get("master/audit", { params }),

  // Account security / MFA / Reauth / Sessions
  mfaStatus: () => masterClient.get("auth/mfa/status"),
  mfaEnroll: () => masterClient.post("auth/mfa/enroll"),
  mfaConfirm: (code) => masterClient.post("auth/mfa/confirm", { code }),
  mfaVerify: (code) => masterClient.post("auth/mfa/verify", { code }),
  reauthenticate: (password) => masterClient.post("auth/reauthenticate", { password }),
  listSessions: () => masterClient.get("auth/sessions"),
  revokeSession: (tokenId) => masterClient.delete(`auth/sessions/${tokenId}`),
  logout: (allSessions = false) => masterClient.post("logout", { all_sessions: allSessions }),

  // Public invitation acceptance (no auth header required)
  getPublicInvitation: (token) => axios.get(`${backUrl}invitations/${token}`).then((r) => r.data),
  acceptPublicInvitation: async (token, payload) => {
    if (!hasXsrfCookie()) {
      await ensureCsrfCookie();
    }
    return axios.post(`${backUrl}invitations/${token}/accept`, payload, {
      withCredentials: true,
      withXSRFToken: true,
      xsrfCookieName: "XSRF-TOKEN",
      xsrfHeaderName: "X-XSRF-TOKEN",
      headers: { Accept: "application/json" },
    }).then((r) => r.data);
  },
};

export default masterApi;
