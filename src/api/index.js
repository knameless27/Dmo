import axios from "axios";
import { getActiveBusinessId, getUser, removeCreds } from "auth_store/main.js";
import { getErrorMessage } from "api/errors.js";

const backUrl = process.env.VUE_APP_BACK_URL || "http://localhost:8000/api/";

const hasXsrfCookie = () =>
  typeof document !== "undefined" && document.cookie.split(";").some((c) => c.trim().startsWith("XSRF-TOKEN="));

const ensureCsrfCookie = async () => {
  const rootUrl = backUrl.replace(/\/api\/?$/, "");
  await axios.get(`${rootUrl}/sanctum/csrf-cookie`, {
    withCredentials: true,
    withXSRFToken: true,
  });
};

const defaultMethod = async ({ data, method, endpoint, id }) => {

  function getEndUrl(method, data, id) {
    if (method == "get" && typeof data === "string" && data.startsWith("?")) return data;
    if (method == "get") return data ? `/${data}` : "";
    if (method == "put") return `/${id}`;
    if (method == "patch") return id ? `/${id}` : "";
    if (method == "delete") return id ? `/${id}` : "";
    return "";
  }

  try {
    if (["post", "put", "patch", "delete"].includes(method) && !hasXsrfCookie()) {
      await ensureCsrfCookie();
    }

    const url = `${backUrl}${endpoint}${getEndUrl(method, data, id)}`;
    const businessId = getActiveBusinessId();
    const user = getUser();
    const token = user?.token ? user.token : null;
    const config = {
      withCredentials: true,
      withXSRFToken: true,
      xsrfCookieName: "XSRF-TOKEN",
      xsrfHeaderName: "X-XSRF-TOKEN",
      headers: {
        ...(businessId ? { "X-Business-ID": businessId } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        Accept: "application/json",
      },
    };

    const response = await axios[method](
      url,
      method === "get" ? config : data,
      config
    );
    return response.data;
  } catch (error) {
    error.userMessage = getErrorMessage(error);
    if (error.response?.status === 401) {
      removeCreds();
      window.dispatchEvent(new Event("lumii:session-expired"));
    }
    if (error.response?.status === 403) window.dispatchEvent(new Event("lumii:forbidden"));
    throw error; // Re-lanza el error para manejarlo donde se llame la función
  }
};

export default defaultMethod;
