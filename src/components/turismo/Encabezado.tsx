import { Link } from "react-router-dom";
import { LayoutDashboard, Store } from "lucide-react";
import Buscador from "./Buscador";
import ThemeToggle from "@/components/ThemeToggle";
import { useHaySesion } from "@/hooks/useHaySesion";

/** Acceso para negocios: "Mi panel" si ya inició sesión, si no "¿Tienes un negocio?". */
export function AccesoNegocios({ claro = false, compacto = false }: { claro?: boolean; compacto?: boolean }) {
  /** En el celular, con el buscador al lado, solo cabe el ícono. */
  const texto = compacto ? "hidden sm:inline" : "";
  const conSesion = useHaySesion();
  const color = claro ? "text-white hover:text-white/80" : "text-foreground hover:text-primary";
  return conSesion ? (
    <Link
      to="/dashboard"
      aria-label="Ir a mi panel"
      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ${claro ? "bg-white/15 ring-1 ring-white/30 backdrop-blur" : "bg-primary text-primary-foreground hover:opacity-90"} ${claro ? color : ""}`}
    >
      <LayoutDashboard className="w-4 h-4" aria-hidden="true" /> <span className={texto}>Mi panel</span>
    </Link>
  ) : (
    <Link to="/para-negocios" aria-label="¿Tienes un negocio?" className={`shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold ${color}`}>
      <Store className="w-4 h-4" aria-hidden="true" />
      <span className={texto}>¿Tienes un negocio?</span>
    </Link>
  );
}

/** Barra superior fija y simple: logo, buscador (opcional) y acceso para negocios. */
export default function Encabezado({ conBuscador = true, valorBusqueda = "" }: { conBuscador?: boolean; valorBusqueda?: string }) {
  return (
    <header className="sticky top-0 z-40 bg-card border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3 md:gap-6">
        <Link to="/" className="shrink-0 font-heading text-lg md:text-xl font-bold text-primary">
          Puerto Cisnes
        </Link>
        <div className="flex-1 min-w-0">{conBuscador && <div className="max-w-xl"><Buscador key={valorBusqueda} valorInicial={valorBusqueda} /></div>}</div>
        <ThemeToggle />
        <AccesoNegocios compacto />
      </div>
    </header>
  );
}
