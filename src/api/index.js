import { $fetch } from "ofetch";
import { getActiveBusinessId, getUser, removeCreds } from "auth_store/main.js";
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

const hasXsrfCookie = () => Boolean(getCookie("XSRF-TOKEN"));

const ensureCsrfCookie = async () => {
  const rootUrl = backUrl.replace(/\/api\/?$/, "");
  await $fetch(`${rootUrl}/sanctum/csrf-cookie`, {
    credentials: "include",
  });
};

const getEndUrl = (method, data, id) => {
  if (method === "get" && typeof data === "string" && data.startsWith("?")) return data;
  if (method === "get") return data ? `/${data}` : "";
  if (method === "put") return `/${id}`;
  if (method === "patch") return id ? `/${id}` : "";
  if (method === "delete") return id ? `/${id}` : "";
  return "";
};

const defaultMethod = async ({ data, method, endpoint, id, headers: extraHeaders = {} }) => {
  const normalizedMethod = (method || "get").toLowerCase();

  try {
    if (["post", "put", "patch", "delete"].includes(normalizedMethod) && !hasXsrfCookie()) {
      await ensureCsrfCookie();
    }

    const url = `${backUrl}${endpoint}${getEndUrl(normalizedMethod, data, id)}`;
    const businessId = getActiveBusinessId();
    const user = getUser();
    const token = user?.token ? user.token : null;

    const headers = {
      Accept: "application/json",
      ...(businessId ? { "X-Business-ID": businessId } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...extraHeaders,
    };

    if (hasXsrfCookie()) {
      headers["X-XSRF-TOKEN"] = decodeURIComponent(getCookie("XSRF-TOKEN"));
    }

    const options = {
      method: normalizedMethod.toUpperCase(),
      credentials: "include",
      headers,
    };

    if (normalizedMethod !== "get" && !(typeof data === "string" && data.startsWith("?"))) {
      options.body = data;
    } else if (typeof data === "string" && data.startsWith("?")) {
      options.query = Object.fromEntries(new URLSearchParams(data.slice(1)));
    }

    const response = await $fetch(url, options);
    return response;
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
    showErrorToast(normalizedError);

    if (normalizedError.response?.status === 401) {
      removeCreds();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("lumii:session-expired"));
      }
    }
    if (normalizedError.response?.status === 403 && typeof window !== "undefined") {
      window.dispatchEvent(new Event("lumii:forbidden"));
    }
    throw normalizedError;
  }
};

export default defaultMethod;
