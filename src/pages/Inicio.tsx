import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Buscador from "@/components/turismo/Buscador";
import TarjetaLugar from "@/components/turismo/TarjetaLugar";
import PieDePagina from "@/components/turismo/PieDePagina";
import AvisoDemo from "@/components/turismo/AvisoDemo";
import { AccesoNegocios } from "@/components/turismo/Encabezado";
import ThemeToggle from "@/components/ThemeToggle";
import { useGlassTheme } from "@/hooks/useGlassTheme";
import { CATEGORIAS, SUGERENCIAS, perteneceA, useDirectorio, type Lugar } from "@/lib/directorio";
import Seo, { JsonLd, SITE_NAME, SITE_URL } from "@/components/Seo";

/** Últimas fotos aprobadas de la galería de la comunidad, para la fila "Mi Puerto Cisnes". */
function useFotosComunidad() {
  return useQuery({
    queryKey: ["fotos-comunidad-inicio"],
    queryFn: async () => {
      const { data } = await supabase
        .from("galeria_fotos")
        .select("*")
        .eq("estado", "aprobada")
        .order("created_at", { ascending: false })
        .limit(8);
      return data || [];
    },
    staleTime: 5 * 60 * 1000,
  });
}

/** Los mejor valorados primero; a igualdad, los que tienen más reseñas. */
function destacados(lugares: Lugar[], filtro: (l: Lugar) => boolean, n = 4) {
  return lugares
    .filter(filtro)
    .sort((a, b) => (b.promedio ?? 0) - (a.promedio ?? 0) || b.totalResenas - a.totalResenas)
    .slice(0, n);
}

function Fila({ titulo, verTodo, lugares, cargando }: { titulo: string; verTodo: string; lugares: Lugar[]; cargando: boolean }) {
  if (!cargando && lugares.length === 0) return null;
  return (
    <section className="max-w-6xl mx-auto px-4 py-8 md:py-10">
      <div className="flex items-end justify-between gap-4 mb-5">
        <h2 className="font-heading text-2xl md:text-3xl font-bold">{titulo}</h2>
        <Link to={verTodo} className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          Ver todo <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cargando
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[4/5] rounded-2xl bg-muted animate-pulse" />)
          : lugares.map((l) => <TarjetaLugar key={`${l.tipo}-${l.id}`} lugar={l} />)}
      </div>
    </section>
  );
}

/** Fotos que comparten los visitantes y vecinos (galería de la comunidad). */
function FilaFotos({ fotos, cargando }: { fotos: { id: string; foto_url: string; nombre_usuario: string | null; descripcion: string | null }[]; cargando: boolean }) {
  if (!cargando && fotos.length === 0) return null;
  return (
    <section className="max-w-6xl mx-auto px-4 py-8 md:py-10">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="font-heading text-2xl md:text-3xl font-bold">Mi Puerto Cisnes</h2>
          <p className="text-sm text-muted-foreground mt-1">Fotos que comparten los visitantes y vecinos del pueblo.</p>
        </div>
        <Link to="/galeria" className="shrink-0 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          Ver todo <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
        {cargando
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-square rounded-2xl bg-muted animate-pulse" />)
          : fotos.map((f) => (
              <Link key={f.id} to="/galeria" className="group relative block aspect-square overflow-hidden rounded-2xl bg-muted">
                <img
                  src={f.foto_url}
                  alt={f.descripcion || "Foto de Puerto Cisnes"}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                {f.nombre_usuario && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-6 pb-2 text-xs text-white">
                    📷 {f.nombre_usuario}
                  </span>
                )}
              </Link>
            ))}
      </div>
    </section>
  );
}

export default function Inicio() {
  const { data, isLoading } = useDirectorio();
  const lugares = data?.lugares ?? [];
  const { data: fotosComunidad = [], isLoading: cargandoFotos } = useFotosComunidad();
  const [theme] = useGlassTheme();

  return (
    <div className="theme-glass min-h-screen" data-theme={theme}>
      <Seo
        title="Puerto Cisnes Turismo — Restaurantes, hospedaje y tours en la Patagonia"
        description="Guía turística de Puerto Cisnes, Región de Aysén: dónde comer, dónde dormir, tours, transporte y qué hacer en la Patagonia chilena. Hecha por la comunidad del pueblo."
        path="/"
      />
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
            logo: `${SITE_URL}/favicon.ico`,
            areaServed: { "@type": "Place", name: "Puerto Cisnes, Región de Aysén, Chile" },
          },
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
            potentialAction: {
              "@type": "SearchAction",
              target: `${SITE_URL}/buscar?q={search_term_string}`,
              "query-input": "required name=search_term_string",
            },
          },
        ]}
      />
      {/* Portada: una frase y el buscador, sobre el mismo fondo fijo del tema glass (sin otra foto superpuesta, para que no se note un corte). */}
      <header className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/60" />
        <div className="relative max-w-6xl mx-auto px-4">
          <nav className="h-16 flex items-center justify-between gap-3 text-white">
            <span className="font-heading text-xl font-bold">Puerto Cisnes</span>
            <div className="flex items-center gap-3">
              <ThemeToggle claro />
              <AccesoNegocios claro />
            </div>
          </nav>
          <div className="py-16 md:py-28 max-w-2xl mx-auto text-center">
            <p className="text-white/85 text-sm md:text-base font-medium tracking-wide mb-3">Patagonia · Región de Aysén</p>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-white mb-8">¿Qué buscas en Puerto Cisnes?</h1>
            <Buscador grande />
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGERENCIAS.map((s) => (
                <Link
                  key={s}
                  to={`/buscar?q=${encodeURIComponent(s)}`}
                  className="rounded-full bg-white/15 hover:bg-white/25 backdrop-blur px-3.5 py-1.5 text-sm text-white ring-1 ring-white/30"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main>
        {data?.demo && <AvisoDemo />}

        {/* Categorías: el camino rápido para quien no sabe qué escribir. */}
        <section className="max-w-6xl mx-auto px-4 pt-8 md:pt-12" aria-labelledby="titulo-categorias">
          <h2 id="titulo-categorias" className="sr-only">Categorías</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {CATEGORIAS.map((c) => (
              <Link
                key={c.clave}
                to={`/buscar?cat=${c.clave}`}
                className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm py-4 px-2 hover:ring-primary hover:shadow-md transition"
              >
                <span className="text-3xl" aria-hidden="true">{c.emoji}</span>
                <span className="text-sm font-semibold text-center leading-tight">{c.titulo}</span>
              </Link>
            ))}
            <Link
              to="/galeria"
              className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm py-4 px-2 hover:ring-primary hover:shadow-md transition"
            >
              <span className="text-3xl" aria-hidden="true">📸</span>
              <span className="text-sm font-semibold text-center leading-tight">Mi Puerto Cisnes</span>
            </Link>
          </div>
        </section>

        {/* Una fila por categoría, solo se muestra cuando ya tiene algo publicado. */}
        {CATEGORIAS.map((c) => (
          <Fila
            key={c.clave}
            titulo={c.titulo}
            verTodo={`/buscar?cat=${c.clave}`}
            cargando={isLoading}
            lugares={destacados(lugares, (l) => perteneceA(l, c.clave))}
          />
        ))}

        <FilaFotos fotos={fotosComunidad} cargando={cargandoFotos} />

        {/* Llamado a dueños de locales */}
        <section className="max-w-6xl mx-auto px-4 py-10">
          <div className="rounded-3xl bg-primary text-primary-foreground p-8 md:p-12 flex flex-col md:flex-row md:items-center gap-6 justify-between">
            <div>
              <h2 className="font-heading text-2xl md:text-3xl font-bold mb-2">¿Tienes un negocio en Puerto Cisnes?</h2>
              <p className="text-primary-foreground/85 max-w-xl">
                Publica tu local, sube tus fotos, tu carta y tu horario, y recibe reseñas de los turistas. Tú mismo lo editas cuando quieras.
              </p>
            </div>
            <Link to="/para-negocios" className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-white text-primary font-semibold px-6 py-3 hover:opacity-90">
              Ver cómo funciona <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <PieDePagina />
    </div>
  );
}
