export type ThemeMode = "dark" | "light";

export const THEME_KEY = "voltarc:theme:v1";

/**
 * Runs at the top of <body> before first paint so the page never flashes the wrong theme.
 * Defaults to "dark" (Pure Black + Red Neon) unless the user saved "light" (Pure White).
 */
export const THEME_SCRIPT = `(function(){var d=document.documentElement,t="dark";try{var s=localStorage.getItem("${THEME_KEY}");if(s==="light"||s==="dark")t=s}catch(e){}d.setAttribute("data-theme",t);d.classList.toggle("dark",t==="dark")})()`;

export function getStoredTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", mode);
  root.classList.toggle("dark", mode === "dark");
}

export function saveTheme(mode: ThemeMode) {
  try {
    window.localStorage.setItem(THEME_KEY, mode);
    window.dispatchEvent(new CustomEvent("voltarc:theme-change", { detail: mode }));
  } catch {
    // Ignore storage restriction
  }
  applyTheme(mode);
}
