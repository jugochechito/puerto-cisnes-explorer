import { Moon, Sun } from "lucide-react";
import { useGlassTheme } from "@/hooks/useGlassTheme";

/** Botón para alternar el tema claro/oscuro del sitio público. "claro" es para usarlo sobre una foto oscura (como el hero de Inicio). */
export default function ThemeToggle({ claro = false }: { claro?: boolean }) {
  const [theme, toggleTheme] = useGlassTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === "light" ? "Cambiar a tema oscuro" : "Cambiar a tema claro"}
      title={theme === "light" ? "Tema oscuro" : "Tema claro"}
      className={
        claro
          ? "shrink-0 w-9 h-9 grid place-items-center rounded-full bg-white/15 ring-1 ring-white/30 backdrop-blur text-white hover:bg-white/25 transition-colors"
          : "glass-pill-btn shrink-0 w-9 h-9 grid place-items-center text-foreground hover:bg-muted/50 transition-colors"
      }
    >
      {theme === "light" ? <Moon className="w-4 h-4" aria-hidden="true" /> : <Sun className="w-4 h-4" aria-hidden="true" />}
    </button>
  );
}
