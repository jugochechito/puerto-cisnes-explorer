import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Encabezado from "@/components/turismo/Encabezado";
import TarjetaLugar from "@/components/turismo/TarjetaLugar";
import PieDePagina from "@/components/turismo/PieDePagina";
import AvisoDemo from "@/components/turismo/AvisoDemo";
import { CATEGORIAS, SUGERENCIAS, buscar, nombreCategoria, useDirectorio } from "@/lib/directorio";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

export default function Buscar() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const cat = params.get("cat");
  const { data, isLoading, isError } = useDirectorio();
  const [theme] = useGlassTheme();

  const resultados = useMemo(() => buscar(data?.lugares ?? [], q, cat), [data, q, cat]);

  /** Mantiene la búsqueda escrita al cambiar de categoría. */
  const enlaceCategoria = (clave: string | null) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (clave) p.set("cat", clave);
    const s = p.toString();
    return s ? `/buscar?${s}` : "/buscar";
  };

  const titulo = q ? `Resultados para “${q}”` : cat ? nombreCategoria(cat) : "Todo Puerto Cisnes";
  const descripcion = q
    ? `Resultados para "${q}" en Puerto Cisnes: ${resultados.length} ${resultados.length === 1 ? "lugar encontrado" : "lugares encontrados"}.`
    : cat
      ? `${nombreCategoria(cat)} en Puerto Cisnes: descubre los mejores lugares elegidos por la comunidad.`
      : "Explora todos los restaurantes, hospedajes, tours y servicios de Puerto Cisnes, Patagonia chilena.";

  return (
    <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
      <Seo title={titulo} description={descripcion} path={`/buscar${cat ? `?cat=${cat}` : ""}`} noindex={!!q} />
      <Encabezado valorBusqueda={q} />
      {data?.demo && <AvisoDemo />}

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {/* Filtros de categoría: chips que se desplazan en el celular. */}
        <nav aria-label="Filtrar por categoría" className="-mx-4 px-4 overflow-x-auto scrollbar-hide">
          <div className="flex gap-2 w-max pb-1">
            <Link
              to={enlaceCategoria(null)}
              aria-current={!cat ? "page" : undefined}
              className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${!cat ? "bg-primary text-primary-foreground ring-primary" : "bg-card ring-black/10 hover:ring-primary"}`}
            >
              Todo
            </Link>
            {CATEGORIAS.map((c) => (
              <Link
                key={c.clave}
                to={enlaceCategoria(c.clave)}
                aria-current={cat === c.clave ? "page" : undefined}
                className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 whitespace-nowrap transition ${cat === c.clave ? "bg-primary text-primary-foreground ring-primary" : "bg-card ring-black/10 hover:ring-primary"}`}
              >
                <span aria-hidden="true">{c.emoji}</span> {c.titulo}
              </Link>
            ))}
          </div>
        </nav>

        <div className="flex items-baseline justify-between gap-4 mt-6 mb-5">
          <h1 className="font-heading text-2xl md:text-3xl font-bold">{titulo}</h1>
          {!isLoading && !isError && (
            <p className="shrink-0 text-sm text-muted-foreground">
              {resultados.length} {resultados.length === 1 ? "lugar" : "lugares"}
            </p>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-[4/5] rounded-2xl bg-muted animate-pulse" />)}
          </div>
        ) : isError ? (
          <p className="py-16 text-center text-muted-foreground">No pudimos cargar los lugares. Revisa tu conexión e inténtalo de nuevo.</p>
        ) : resultados.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-3" aria-hidden="true">🔎</p>
            <p className="text-lg font-semibold mb-2">
              {q
                ? <>No encontramos nada para “{q}”{cat ? ` en ${nombreCategoria(cat)}` : ""}.</>
                : <>Todavía no hay lugares en {cat ? nombreCategoria(cat) : "la guía"}.</>}
            </p>
            <p className="text-muted-foreground mb-6">{q ? "Prueba con otra palabra o mira estas ideas:" : "Estamos sumando negocios. Mientras tanto, mira estas ideas:"}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {SUGERENCIAS.map((s) => (
                <Link key={s} to={`/buscar?q=${encodeURIComponent(s)}`} className="rounded-full bg-card ring-1 ring-black/10 px-4 py-2 text-sm hover:ring-primary">
                  {s}
                </Link>
              ))}
              {cat && (
                <Link to={q ? enlaceCategoria(null) : "/buscar"} className="rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold">
                  Ver todas las categorías
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resultados.map((r) => (
              <TarjetaLugar key={`${r.tipo}-${r.id}`} lugar={r} coincidenciaCarta={r.coincidenciaCarta} />
            ))}
          </div>
        )}
      </main>

      <PieDePagina />
    </div>
  );
}
