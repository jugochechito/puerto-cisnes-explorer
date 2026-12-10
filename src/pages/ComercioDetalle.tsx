import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  Phone, MessageCircle, MapPin, Clock, X, ChevronLeft, ChevronRight, Navigation, PencilLine,
  Wifi, Tv, Flame, UtensilsCrossed, Car, Dog, Sunrise, TreePine, Bath, BedDouble, Shirt, Coffee,
  type LucideIcon,
} from "lucide-react";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import { ResumenCalificacion } from "@/components/turismo/Estrellas";
import Resenas, { promedioResenas, type Resena } from "@/components/turismo/Resenas";
import { nombreCategoria } from "@/lib/directorio";
import { demoFicha } from "@/lib/directorio-demo";
import AvisoDemo from "@/components/turismo/AvisoDemo";

type MenuItem = { id: string; nombre: string; descripcion: string | null; precio: string | null; categoria_menu: string | null };

const ICONOS_AMENIDAD: Record<string, LucideIcon> = {
  WiFi: Wifi, TV: Tv, Calefacción: Flame, "Cocina equipada": UtensilsCrossed, Estacionamiento: Car,
  "Mascotas permitidas": Dog, "Vista al mar": Sunrise, Jardín: TreePine, Tinaja: Bath,
  "Ropa de cama": BedDouble, Lavadora: Shirt, "Desayuno incluido": Coffee,
};

const soloDigitos = (s: string) => s.replace(/\D/g, "");

/** Agrupa la carta por sección ("Sándwiches", "Bebidas"…) manteniendo el orden. */
function agruparCarta(items: MenuItem[]) {
  const grupos = new Map<string, MenuItem[]>();
  for (const it of items) {
    const k = it.categoria_menu?.trim() || "Carta";
    grupos.set(k, [...(grupos.get(k) ?? []), it]);
  }
  return [...grupos.entries()];
}

export default function ComercioDetalle() {
  const { id } = useParams();
  const [comercio, setComercio] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [cartaImages, setCartaImages] = useState<string[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [loading, setLoading] = useState(true);
  const [esDemo, setEsDemo] = useState(false);
  /** Lista de imágenes abierta en pantalla completa y la posición actual. */
  const [visor, setVisor] = useState<{ fotos: string[]; i: number } | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      // Solo en desarrollo: los lugares "demo-…" del modo de prueba muestran una ficha de ejemplo completa.
      const demo = import.meta.env.DEV ? demoFicha(id) : null;
      if (demo) {
        setComercio(demo.comercio);
        setImages(demo.imagenes);
        setCartaImages([]);
        setMenu(demo.menu);
        setResenas(demo.resenas);
        setEsDemo(true);
        setLoading(false);
        return;
      }
      const [comercioRes, imageRes, commentRes, menuRes] = await Promise.all([
        supabase.from("comercios").select("*").eq("id", id).maybeSingle(),
        supabase.from("comercio_imagenes").select("*").eq("comercio_id", id).order("orden"),
        supabase.from("comercio_comentarios").select("*").eq("comercio_id", id).order("created_at", { ascending: false }),
        supabase.from("comercio_menu_items").select("*").eq("comercio_id", id).order("orden"),
      ]);
      setComercio(comercioRes.data);
      const allImgs = imageRes.data || [];
      // Las imágenes con orden negativo son fotos de la carta (convención del panel del dueño).
      setCartaImages(allImgs.filter((img) => (img.orden ?? 0) < 0).sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)).map((img) => img.foto_url));
      setImages(allImgs.filter((img) => (img.orden ?? 0) >= 0));
      setResenas(commentRes.data || []);
      setMenu(menuRes.data || []);
      setLoading(false);
    };
    load();
  }, [id]);

  useEffect(() => {
    if (!visor) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVisor(null);
      if (e.key === "ArrowRight") setVisor((v) => v && { ...v, i: Math.min(v.fotos.length - 1, v.i + 1) });
      if (e.key === "ArrowLeft") setVisor((v) => v && { ...v, i: Math.max(0, v.i - 1) });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visor]);

  if (loading) {
    return (
      <div className="theme-turismo min-h-screen">
        <Encabezado />
        <p className="text-center text-muted-foreground py-24">Cargando…</p>
      </div>
    );
  }
  if (!comercio) {
    return (
      <div className="theme-turismo min-h-screen">
        <Encabezado />
        <div className="text-center py-24">
          <p className="text-lg font-semibold mb-3">No encontramos este lugar.</p>
          <Link to="/buscar" className="text-primary font-semibold hover:underline">Ver todos los lugares</Link>
        </div>
      </div>
    );
  }

  const galeria: string[] = [comercio.foto_url, ...images.map((img) => img.foto_url)].filter(Boolean);
  const promedio = promedioResenas(resenas);
  const mapsUrl = comercio.direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${comercio.direccion}, Puerto Cisnes, Chile`)}`
    : null;

  const boton = "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold text-sm transition";

  return (
    <div className="theme-turismo min-h-screen flex flex-col">
      <Encabezado />
      {esDemo && <AvisoDemo />}

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 pb-12">
        {/* Fotos: una grande y hasta 4 pequeñas, como en las apps de viaje. */}
        {galeria.length > 0 ? (
          <div className="mt-4 grid grid-cols-4 grid-rows-2 gap-2 h-[240px] md:h-[400px] rounded-2xl overflow-hidden">
            {galeria.slice(0, 5).map((url, i) => (
              <button
                key={url + i}
                onClick={() => setVisor({ fotos: galeria, i })}
                className={`relative bg-muted ${i === 0 ? "col-span-4 row-span-2 md:col-span-2" : "hidden md:block"}`}
                aria-label={`Ver foto ${i + 1} de ${galeria.length}`}
              >
                <img src={url} alt="" className="w-full h-full object-cover hover:opacity-90 transition" />
                {i === 0 && galeria.length > 1 && (
                  <span className="md:hidden absolute bottom-3 right-3 rounded-full bg-black/65 text-white text-xs font-semibold px-3 py-1.5">
                    Ver {galeria.length} fotos
                  </span>
                )}
                {i === 4 && galeria.length > 5 && (
                  <span className="absolute inset-0 bg-black/50 text-white font-semibold flex items-center justify-center">+{galeria.length - 5} fotos</span>
                )}
              </button>
            ))}
          </div>
        ) : null}

        {/* Lo esencial arriba: nombre, estrellas y cómo contactar. */}
        <div className="pt-6 pb-6 border-b border-border">
          <p className="text-sm font-semibold text-primary mb-1">{nombreCategoria(comercio.categoria)}</p>
          <h1 className="font-heading text-3xl md:text-5xl font-bold mb-2">{comercio.nombre}</h1>
          {comercio.slogan && <p className="text-muted-foreground italic mb-3">“{comercio.slogan}”</p>}
          <a href="#resenas" className="inline-block hover:underline">
            <ResumenCalificacion promedio={promedio} total={resenas.length} />
          </a>

          <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-muted-foreground">
            {comercio.direccion && <span className="inline-flex items-center gap-1.5"><MapPin className="w-4 h-4" aria-hidden="true" />{comercio.direccion}</span>}
            {comercio.horario && <span className="inline-flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden="true" />{comercio.horario}</span>}
          </div>

          <div className="flex flex-wrap gap-2.5 mt-5">
            {comercio.whatsapp && (
              <a href={`https://wa.me/${soloDigitos(comercio.whatsapp)}`} target="_blank" rel="noopener noreferrer" className={`${boton} bg-[#25D366] text-white hover:opacity-90`}>
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp
              </a>
            )}
            {comercio.telefono && (
              <a href={`tel:${comercio.telefono}`} className={`${boton} bg-primary text-primary-foreground hover:opacity-90`}>
                <Phone className="w-4 h-4" aria-hidden="true" /> Llamar
              </a>
            )}
            {mapsUrl && (
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={`${boton} bg-card ring-1 ring-black/10 hover:ring-primary`}>
                <Navigation className="w-4 h-4" aria-hidden="true" /> Cómo llegar
              </a>
            )}
            <a href="#resenas" className={`${boton} bg-card ring-1 ring-black/10 hover:ring-primary`}>
              <PencilLine className="w-4 h-4" aria-hidden="true" /> Escribir reseña
            </a>
          </div>
        </div>

        {comercio.descripcion && (
          <section className="py-8">
            <h2 className="font-heading text-2xl font-bold mb-3">Sobre el lugar</h2>
            <p className="text-foreground/85 leading-relaxed whitespace-pre-line max-w-3xl">{comercio.descripcion}</p>
          </section>
        )}

        {comercio.amenidades && comercio.amenidades.length > 0 && (
          <section className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold mb-5">Servicios</h2>
            <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {comercio.amenidades.map((a: string) => {
                const Icon = ICONOS_AMENIDAD[a];
                return (
                  <li key={a} className="flex items-center gap-3 p-3 rounded-xl bg-card ring-1 ring-black/5">
                    {Icon ? <Icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" /> : <span className="text-primary" aria-hidden="true">✓</span>}
                    <span className="text-sm">{a}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {(menu.length > 0 || cartaImages.length > 0) && (
          <section className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold mb-5">Carta</h2>
            {menu.length > 0 && (
              <div className="grid md:grid-cols-2 gap-x-10 gap-y-6 mb-6">
                {agruparCarta(menu).map(([seccion, items]) => (
                  <div key={seccion}>
                    <h3 className="font-semibold text-primary uppercase tracking-wide text-sm mb-2">{seccion}</h3>
                    <ul className="divide-y divide-border">
                      {items.map((it) => (
                        <li key={it.id} className="py-2.5 flex gap-4 justify-between">
                          <div>
                            <p className="font-medium">{it.nombre}</p>
                            {it.descripcion && <p className="text-sm text-muted-foreground">{it.descripcion}</p>}
                          </div>
                          {it.precio && <span className="shrink-0 font-semibold">{it.precio}</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            {cartaImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {cartaImages.map((url, i) => (
                  <button key={url + i} onClick={() => setVisor({ fotos: cartaImages, i })} className="rounded-xl overflow-hidden ring-1 ring-black/10 hover:opacity-90">
                    <img src={url} alt={`Carta, página ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {comercio.mapa_iframe && (
          <section className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold mb-5">Ubicación</h2>
            <div
              className="rounded-2xl overflow-hidden ring-1 ring-black/10 h-[300px] md:h-[380px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: comercio.mapa_iframe }}
            />
          </section>
        )}

        <Resenas
          tipo="comercio"
          idLugar={comercio.id}
          nombreLugar={comercio.nombre}
          resenas={resenas}
          onAbrirImagen={(url) => {
            const fotos = resenas.flatMap((r) => r.imagenes ?? []);
            setVisor({ fotos, i: Math.max(0, fotos.indexOf(url)) });
          }}
        />
      </main>

      <PieDePagina />

      {visor && visor.fotos[visor.i] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotos"
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setVisor(null)}
        >
          <button onClick={() => setVisor(null)} className="absolute top-5 right-5 p-2 text-white/80 hover:text-white" aria-label="Cerrar">
            <X className="w-7 h-7" />
          </button>
          {visor.i > 0 && (
            <button className="absolute left-3 p-2 text-white/80 hover:text-white" aria-label="Foto anterior"
              onClick={(e) => { e.stopPropagation(); setVisor({ ...visor, i: visor.i - 1 }); }}>
              <ChevronLeft className="w-9 h-9" />
            </button>
          )}
          <img src={visor.fotos[visor.i]} alt="" className="max-h-[88vh] max-w-[92vw] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
          {visor.i < visor.fotos.length - 1 && (
            <button className="absolute right-3 p-2 text-white/80 hover:text-white" aria-label="Foto siguiente"
              onClick={(e) => { e.stopPropagation(); setVisor({ ...visor, i: visor.i + 1 }); }}>
              <ChevronRight className="w-9 h-9" />
            </button>
          )}
          <span className="absolute bottom-5 text-white/80 text-sm">{visor.i + 1} / {visor.fotos.length}</span>
        </div>
      )}
    </div>
  );
}
