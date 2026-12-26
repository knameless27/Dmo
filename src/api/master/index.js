import { $fetch } from "ofetch";
import { getUser, removeCreds } from "auth_store/main.js";
import { getErrorMessage, showErrorToast } from "api/errors.js";

const backUrl = process.env.VUE_APP_BACK_URL || "http://localhost:8000/api/";

const getCookie = (name) => {
  if (typeof document === "undefined") return "";
  const cookie = document.cookie
    .split(";")
    .map((item) => item.trim())
    .find((item) => item.startsWith(`${name}=`));
  return cookie ? cookie.slice(name.length + 1) : "";
};

const hasXsrfCookie = () =>
  typeof document !== "undefined" && Boolean(getCookie("XSRF-TOKEN"));

export const ensureCsrfCookie = async () => {
  const rootUrl = backUrl.replace(/\/api\/?$/, "");
  try {
    await $fetch(`${rootUrl}/sanctum/csrf-cookie`, { credentials: "include" });
  } catch {
    // Non-fatal when using bearer tokens
  }
};

const masterRequest = async (method, path, body = undefined, params = undefined) => {
  const normalizedMethod = method.toLowerCase();

  if (["post", "put", "patch", "delete"].includes(normalizedMethod) && !hasXsrfCookie()) {
    await ensureCsrfCookie();
  }

  const headers = { Accept: "application/json" };
  const user = getUser();
  const token = user?.token || null;
  if (token) headers.Authorization = `Bearer ${token}`;

  if (hasXsrfCookie()) {
    headers["X-XSRF-TOKEN"] = decodeURIComponent(getCookie("XSRF-TOKEN"));
  }

  const options = {
    method: normalizedMethod.toUpperCase(),
    credentials: "include",
    headers,
  };

  if (params) options.query = params;
  if (body !== undefined) options.body = body;

  try {
    return await $fetch(`${backUrl}${path}`, options);
  } catch (error) {
    const normalizedError = error || new Error("Request failed");
    if (!normalizedError.response) {
      normalizedError.response = {
        status: normalizedError.statusCode || normalizedError.status || 0,
        data: normalizedError.data,
      };
    } else if (!normalizedError.response.data && normalizedError.data) {
      normalizedError.response.data = normalizedError.data;
    }
    normalizedError.userMessage = getErrorMessage(normalizedError);
    normalizedError.errorCode = normalizedError.response?.data?.code || null;
    showErrorToast(normalizedError);

    if (normalizedError.response?.status === 401 && normalizedError.response?.config?.url !== "auth/reauthenticate") {
      removeCreds();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("lumii:session-expired"));
      }
    }
    if (
      normalizedError.response?.status === 403 &&
      ["mfa_enrollment_required", "mfa_verification_required"].includes(normalizedError.errorCode)
    ) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("lumii:master-mfa-required", { detail: { code: normalizedError.errorCode } })
        );
      }
    }
    throw normalizedError;
  }
};

export const masterApi = {
  getDashboard: () => masterRequest("get", "master/dashboard"),

  listBusinesses: (params = {}) => masterRequest("get", "master/businesses", undefined, params),
  getBusiness: (id) => masterRequest("get", `master/businesses/${id}`),
  createBusiness: (payload) => masterRequest("post", "master/businesses", payload),
  updateBusiness: (id, payload) => masterRequest("put", `master/businesses/${id}`, payload),
  updateBusinessStatus: (id, payload) => masterRequest("patch", `master/businesses/${id}/status`, payload),
  retryProvision: (id) => masterRequest("post", `master/businesses/${id}/retry-provision`),

  listDomains: (businessId) => masterRequest("get", `master/businesses/${businessId}/domains`),
  addDomain: (businessId, payload) => masterRequest("post", `master/businesses/${businessId}/domains`, payload),
  updateDomain: (businessId, domainId, payload) => masterRequest("patch", `master/businesses/${businessId}/domains/${domainId}`, payload),
  deleteDomain: (businessId, domainId) => masterRequest("delete", `master/businesses/${businessId}/domains/${domainId}`),

  listMemberships: (businessId) => masterRequest("get", `master/businesses/${businessId}/users`),
  assignMembership: (businessId, payload) => masterRequest("post", `master/businesses/${businessId}/users`, payload),
  updateMembership: (businessId, userId, payload) => masterRequest("patch", `master/businesses/${businessId}/users/${userId}`, payload),
  revokeMembership: (businessId, userId) => masterRequest("delete", `master/businesses/${businessId}/users/${userId}`),

  listUsers: (params = {}) => masterRequest("get", "master/users", undefined, params),
  getUser: (id) => masterRequest("get", `master/users/${id}`),
  createUser: (payload) => masterRequest("post", "master/users", payload),
  updateUser: (id, payload) => masterRequest("put", `master/users/${id}`, payload),
  updateUserStatus: (id, payload) => masterRequest("patch", `master/users/${id}/status`, payload),
  revokeUserSessions: (id) => masterRequest("post", `master/users/${id}/revoke-sessions`),

  listInvitations: (params = {}) => masterRequest("get", "master/invitations", undefined, params),
  createInvitation: (payload) => masterRequest("post", "master/invitations", payload),
  revokeInvitation: (id) => masterRequest("delete", `master/invitations/${id}`),

  listAudit: (params = {}) => masterRequest("get", "master/audit", undefined, params),

  mfaStatus: () => masterRequest("get", "auth/mfa/status"),
  mfaEnroll: () => masterRequest("post", "auth/mfa/enroll"),
  mfaConfirm: (code) => masterRequest("post", "auth/mfa/confirm", { code }),
  mfaVerify: (code) => masterRequest("post", "auth/mfa/verify", { code }),
  reauthenticate: (password) => masterRequest("post", "auth/reauthenticate", { password }),
  listSessions: () => masterRequest("get", "auth/sessions"),
  revokeSession: (tokenId) => masterRequest("delete", `auth/sessions/${tokenId}`),
  logout: (allSessions = false) => masterRequest("post", "logout", { all_sessions: allSessions }),

  getPublicInvitation: (token) => $fetch(`${backUrl}invitations/${token}`, { credentials: "include" }).then((r) => r),
  acceptPublicInvitation: async (token, payload) => {
    if (!hasXsrfCookie()) {
      await ensureCsrfCookie();
    }
    return $fetch(`${backUrl}invitations/${token}/accept`, {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(hasXsrfCookie() ? { "X-XSRF-TOKEN": decodeURIComponent(getCookie("XSRF-TOKEN")) } : {}),
      },
      body: payload,
    });
  },
};

export default masterApi;
