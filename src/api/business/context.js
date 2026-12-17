import businessApi from "api/business/index.js";
import { getActiveBusinessId, setActiveBusinessId, clearActiveBusinessId } from "auth_store/main.js";

let pendingInitialization = null;

export function initializeBusinessContext() {
  if (!pendingInitialization) {
    pendingInitialization = businessApi.list().then(response => {
      const businesses = response.data?.data || response.data || [];
      const active = businesses.find(item => String(item.id) === String(getActiveBusinessId()));
      if (active) return { businesses, activeBusiness: active };
      clearActiveBusinessId();
      if (businesses.length) {
        setActiveBusinessId(businesses[0].id);
        return { businesses, activeBusiness: businesses[0] };
      }
      return { businesses, activeBusiness: null };
    }).finally(() => { pendingInitialization = null; });
  }
  return pendingInitialization;
}
