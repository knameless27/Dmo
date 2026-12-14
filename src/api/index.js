import axios from "axios";
import { getToken, getActiveBusinessId, removeCreds } from "auth_store/main.js";

const backUrl = process.env.VUE_APP_BACK_URL || "http://localhost:8000/api/";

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
    const url = `${backUrl}${endpoint}${getEndUrl(method, data, id)}`;
    const token = getToken();
    const businessId = getActiveBusinessId();
    const config = {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(businessId ? { "X-Business-ID": businessId } : {}),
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
    if (error.response?.status === 401) {
      removeCreds();
      window.location.assign("/login");
    }
    console.log(error.message ? error.message : error);
    throw error; // Re-lanza el error para manejarlo donde se llame la función
  }
};

export default defaultMethod;
