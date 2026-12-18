const STORAGE_KEY = "lumii_theme_preference";
const validThemes = ["light", "dark", "system"];

export function getThemePreference() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return validThemes.includes(saved) ? saved : "system";
}

export function applyTheme(preference = getThemePreference()) {
  const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const resolved = preference === "system" ? (systemDark ? "dark" : "light") : preference;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themePreference = preference;
  return resolved;
}

export function setThemePreference(preference) {
  if (!validThemes.includes(preference)) return;
  localStorage.setItem(STORAGE_KEY, preference);
  applyTheme(preference);
  window.dispatchEvent(new CustomEvent("lumii:theme-changed", { detail: { preference } }));
}

export function installSystemThemeListener() {
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  media?.addEventListener("change", () => {
    if (getThemePreference() === "system") applyTheme("system");
  });
}
