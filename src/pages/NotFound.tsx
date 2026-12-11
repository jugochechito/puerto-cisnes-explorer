import { Link } from "react-router-dom";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

/** Página que no existe: lo lleva de vuelta a buscar, sin dejarlo en un callejón sin salida. */
export default function NotFound() {
  const [theme] = useGlassTheme();
  return (
    <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
      <Seo title="Página no encontrada" description="Esta página no existe en Puerto Cisnes Turismo." noindex />
      <Encabezado />
      <main className="flex-1 flex items-center justify-center px-4 py-20">
        <div className="text-center max-w-md">
          <p className="text-5xl mb-4" aria-hidden="true">🧭</p>
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-3">Esta página no existe</h1>
          <p className="text-muted-foreground mb-8">
            Puede que el enlace esté mal escrito o que el lugar ya no esté en la guía.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="rounded-full bg-primary text-primary-foreground font-semibold px-6 py-3 hover:opacity-90">
              Ir al inicio
            </Link>
            <Link to="/buscar" className="rounded-full ring-1 ring-black/10 bg-card font-semibold px-6 py-3 hover:ring-primary">
              Ver todos los lugares
            </Link>
          </div>
        </div>
      </main>
      <PieDePagina />
    </div>
  );
}
