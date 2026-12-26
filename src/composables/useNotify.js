import { useToast } from "primevue/usetoast";

export function useNotify() {
  const toast = useToast();

  const success = (message, summary = "Éxito") =>
    toast.add({ severity: "success", summary, detail: message, life: 3000 });

  const info = (message, summary = "Información") =>
    toast.add({ severity: "info", summary, detail: message, life: 3000 });

  const warn = (message, summary = "Advertencia") =>
    toast.add({ severity: "warn", summary, detail: message, life: 4000 });

  const error = (message, summary = "Error") =>
    toast.add({ severity: "error", summary, detail: message, life: 5000 });

  return { success, info, warn, error };
}
