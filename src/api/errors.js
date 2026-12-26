import ToastEventBus from "primevue/toasteventbus";

const statusMessages = {
  400: "Revisa la información enviada e inténtalo de nuevo.",
  401: "Tu sesión terminó. Inicia sesión para continuar.",
  403: "No tienes permiso para realizar esta acción.",
  404: "No encontramos la información solicitada.",
  409: "Este cambio entra en conflicto con información existente. Actualiza e inténtalo de nuevo.",
  422: "Hay campos que requieren corrección.",
  429: "Has realizado muchas solicitudes. Espera un momento e inténtalo de nuevo.",
  500: "Ocurrió un problema en el servidor. Inténtalo más tarde.",
};

export function getErrorMessage(error, fallback = "Ocurrió un error. Inténtalo de nuevo.") {
  const status = error?.response?.status;
  const backendMessage = error?.response?.data?.message;
  if (status === 422 && backendMessage) return backendMessage;
  if (statusMessages[status]) return statusMessages[status];
  if (backendMessage && !/^request failed with status code/i.test(backendMessage)) return backendMessage;
  if (!error?.response && error?.message === "Network Error") return "No pudimos conectar con el servidor. Revisa tu conexión.";
  return fallback;
}

export function getFieldErrors(error) {
  return error?.response?.data?.errors || {};
}

export function showErrorToast(error, options = {}) {
  const fallback = typeof options === "string" ? options : options.fallback;
  const message = getErrorMessage(error, fallback);
  ToastEventBus.emit("add", {
    severity: "error",
    summary: typeof options === "string" ? "Error" : options.summary || "Error",
    detail: message,
    life: typeof options === "string" ? 5000 : options.life ?? 5000,
  });
  return message;
}

export const toastError = showErrorToast;
