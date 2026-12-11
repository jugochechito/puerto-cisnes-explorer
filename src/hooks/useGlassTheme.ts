import { useEffect, useState } from "react";

/**
 * Light/dark preference for the public site's glass theme, shared by every mounted
 * component via a tiny module-level store. A page's root div and the <ThemeToggle/>
 * inside its header are separate component instances reading the same storage key,
 * so without this they wouldn't see each other's updates until a full reload.
 */
const STORAGE_KEY = "site-theme";
type Theme = "light" | "dark";

function readInitial(): Theme {
  if (typeof window === "undefined") return "light";
  return window.localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
}

let current: Theme = readInitial();
const listeners = new Set<(theme: Theme) => void>();

function setTheme(next: Theme) {
  current = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Almacenamiento no disponible (modo privado, etc.); el tema sigue funcionando en memoria.
  }
  listeners.forEach((listen) => listen(next));
}

export function useGlassTheme() {
  const [theme, setLocalTheme] = useState<Theme>(current);

  useEffect(() => {
    listeners.add(setLocalTheme);
    return () => {
      listeners.delete(setLocalTheme);
    };
  }, []);

  const toggleTheme = () => setTheme(current === "light" ? "dark" : "light");

  return [theme, toggleTheme] as const;
}
