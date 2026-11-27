"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, getStoredTheme, saveTheme, THEME_KEY, type ThemeMode } from "@/lib/theme";

function subscribeTheme(onChange: () => void) {
  const onCustom = () => onChange();
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY || e.key === null) onChange();
  };
  window.addEventListener("voltarc:theme-change", onCustom);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("voltarc:theme-change", onCustom);
    window.removeEventListener("storage", onStorage);
  };
}

function getThemeSnapshot(): ThemeMode {
  return getStoredTheme();
}

function getServerSnapshot(): ThemeMode {
  return "dark";
}

/** Smooth Pure Black / Crisp White theme toggle synced with <html data-theme> and localStorage. */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getServerSnapshot);

  // Re-apply stored theme before paint after dev Strict Mode or route reconciliation
  useLayoutEffect(() => {
    applyTheme(getStoredTheme());
  }, [theme]);

  const toggle = () => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next: ThemeMode = current === "dark" ? "light" : "dark";
    saveTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch theme between Black and White"
      title="Switch theme (Black / White)"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-[#FF1E42]/60 hover:text-[#FF1E42]"
    >
      <Sun data-theme-icon="dark" className="h-4 w-4" />
      <Moon data-theme-icon="light" className="h-4 w-4" />
    </button>
  );
}
