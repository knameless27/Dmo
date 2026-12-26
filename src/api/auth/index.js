import defaultMethod from "api/index.js";
import { showErrorToast } from "api/errors.js";

const login = (data) => {
  try {
    return defaultMethod({ data, method: "post", endpoint: "login" });
  } catch (error) {
    showErrorToast(error);
    console.log(error.message ? error.message : error);
    return {status: 'VALIDATION', message: "Unexpected Error!"}
  }
};

const getBusinesses = () => defaultMethod({ method: "get", endpoint: "businesses" });

export default {
    login,
    getBusinesses
};
