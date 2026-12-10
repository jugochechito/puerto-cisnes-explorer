import { Link } from "react-router-dom";
import { Store } from "lucide-react";
import Buscador from "./Buscador";

/** Barra superior fija y simple: logo, buscador (opcional) y acceso para negocios. */
export default function Encabezado({ conBuscador = true, valorBusqueda = "" }: { conBuscador?: boolean; valorBusqueda?: string }) {
  return (
    <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-black/5">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center gap-3 md:gap-6">
        <Link to="/" className="shrink-0 font-heading text-lg md:text-xl font-bold text-primary">
          Puerto Cisnes
        </Link>
        <div className="flex-1 min-w-0">{conBuscador && <div className="max-w-xl"><Buscador key={valorBusqueda} valorInicial={valorBusqueda} /></div>}</div>
        <Link
          to="/para-negocios"
          className="shrink-0 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-primary"
        >
          <Store className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">¿Tienes un negocio?</span>
        </Link>
      </div>
    </header>
  );
}
