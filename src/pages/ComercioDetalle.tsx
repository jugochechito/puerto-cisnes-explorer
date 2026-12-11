import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bath, BedDouble, Car, Clock, Coffee, Dog, Flame, MapPin, Shirt, Sunrise, TreePine, Tv, UtensilsCrossed, Wifi,
  type LucideIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Resenas, { promedioResenas, type Resena } from "@/components/turismo/Resenas";
import AvisoDemo from "@/components/turismo/AvisoDemo";
import { nombreCategoria } from "@/lib/directorio";
import { demoFicha } from "@/lib/directorio-demo";
import Seo, { JsonLd, SITE_URL, negocioJsonLd, tipoSchemaComercio } from "@/components/Seo";
import {
  BarraContacto, Carta, Descripcion, Etiquetas, EstadoFicha, Indice, Mapa, Mosaico, PaginaFicha, Portada, Seccion, Secciones,
  TarjetaEsencial, Visor, type ItemCarta,
} from "@/components/ficha/Ficha";

const ICONOS_AMENIDAD: Record<string, LucideIcon> = {
  WiFi: Wifi, TV: Tv, Calefacción: Flame, Cocina: UtensilsCrossed, "Cocina equipada": UtensilsCrossed, Estacionamiento: Car,
  "Mascotas permitidas": Dog, "Vista al mar": Sunrise, Jardín: TreePine, Tinaja: Bath, Quincho: Flame,
  "Ropa de cama": BedDouble, Lavadora: Shirt, "Desayuno incluido": Coffee,
};

export default function ComercioDetalle() {
  const { id } = useParams();
  const [comercio, setComercio] = useState<any>(null);
  const [fotosGaleria, setFotosGaleria] = useState<string[]>([]);
  const [fotosCarta, setFotosCarta] = useState<string[]>([]);
  const [menu, setMenu] = useState<ItemCarta[]>([]);
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [cargando, setCargando] = useState(true);
  const [esDemo, setEsDemo] = useState(false);
  /** Fotos abiertas en el visor y cuál se está mirando. */
  const [visor, setVisor] = useState<{ fotos: string[]; i: number } | null>(null);
  const refPortada = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setCargando(true);
      // Solo en desarrollo: los lugares "demo-…" muestran una ficha de ejemplo completa.
      const demo = import.meta.env.DEV ? demoFicha(id) : null;
      if (demo) {
        setComercio(demo.comercio);
        setFotosGaleria(demo.imagenes.map((i) => i.foto_url));
        setFotosCarta([]);
        setMenu(demo.menu);
        setResenas(demo.resenas);
        setEsDemo(true);
        setCargando(false);
        return;
      }
      const [c, img, res, men] = await Promise.all([
        supabase.from("comercios").select("*").eq("id", id).maybeSingle(),
        supabase.from("comercio_imagenes").select("*").eq("comercio_id", id).order("orden"),
        supabase.from("comercio_comentarios").select("*").eq("comercio_id", id).order("created_at", { ascending: false }),
        supabase.from("comercio_menu_items").select("*").eq("comercio_id", id).order("orden"),
      ]);
      const imgs = img.data || [];
      setComercio(c.data);
      // Orden negativo = fotos de la carta impresa (convención del panel del dueño).
      setFotosCarta(imgs.filter((x) => (x.orden ?? 0) < 0).sort((a, b) => (b.orden ?? 0) - (a.orden ?? 0)).map((x) => x.foto_url));
      setFotosGaleria(imgs.filter((x) => (x.orden ?? 0) >= 0).map((x) => x.foto_url));
      setResenas(res.data || []);
      setMenu(men.data || []);
      setCargando(false);
    })();
  }, [id]);

  if (cargando) return <EstadoFicha texto="Cargando…" />;
  if (!comercio) {
    return <EstadoFicha texto="No encontramos este lugar." enlace={<Link to="/buscar" className="text-primary font-semibold hover:underline">Ver todos los lugares</Link>} />;
  }

  const fotos = [comercio.foto_url, ...fotosGaleria].filter(Boolean) as string[];
  const promedio = promedioResenas(resenas);
  const amenidades: string[] = comercio.amenidades ?? [];
  const esRestaurante = comercio.categoria === "restaurantes";
  const hayCarta = menu.length > 0 || fotosCarta.length > 0;
  const hayUbicacion = !!(comercio.mapa_iframe || comercio.direccion);

  const indice = [
    comercio.descripcion && { id: "sobre", titulo: "Sobre el lugar" },
    fotos.length > 1 && { id: "fotos", titulo: "Fotos" },
    amenidades.length > 0 && { id: "servicios", titulo: "Servicios" },
    hayCarta && { id: "carta", titulo: esRestaurante ? "Carta" : "Productos" },
    hayUbicacion && { id: "ubicacion", titulo: "Ubicación" },
    { id: "resenas", titulo: "Reseñas" },
  ].filter(Boolean) as { id: string; titulo: string }[];

  return (
    <PaginaFicha>
      <Seo
        title={comercio.nombre}
        description={comercio.slogan || comercio.descripcion || `${comercio.nombre} — ${nombreCategoria(comercio.categoria)} en Puerto Cisnes.`}
        path={`/comercio/${comercio.id}`}
        image={comercio.foto_url}
      />
      <JsonLd
        data={negocioJsonLd({
          tipo: tipoSchemaComercio(comercio.categoria),
          nombre: comercio.nombre,
          descripcion: comercio.descripcion || comercio.slogan,
          url: `${SITE_URL}/comercio/${comercio.id}`,
          imagen: comercio.foto_url,
          telefono: comercio.telefono || comercio.whatsapp,
          direccion: comercio.direccion,
          instagram: comercio.instagram,
          facebook: comercio.facebook,
          promedio,
          totalResenas: resenas.length,
        })}
      />
      {esDemo && <AvisoDemo />}
      <Portada
        refPortada={refPortada}
        foto={comercio.foto_url}
        nombre={comercio.nombre}
        etiqueta={nombreCategoria(comercio.categoria)}
        frase={comercio.slogan}
        promedio={promedio}
        totalResenas={resenas.length}
        totalFotos={fotos.length}
        onVerFotos={() => setVisor({ fotos, i: 0 })}
      />
      <TarjetaEsencial
        nombre={comercio.nombre}
        whatsapp={comercio.whatsapp}
        telefono={comercio.telefono}
        instagram={comercio.instagram}
        facebook={comercio.facebook}
        direccion={comercio.direccion}
        datos={[
          { icon: Clock, titulo: "Horario", valor: comercio.horario },
          { icon: MapPin, titulo: "Dirección", valor: comercio.direccion },
        ]}
      />
      <Indice secciones={indice} />

      <Secciones>
        {comercio.descripcion && (
          <Seccion key="sobre" id="sobre" titulo="Sobre el lugar">
            <Descripcion texto={comercio.descripcion} />
          </Seccion>
        )}
        {fotos.length > 1 && (
          <Seccion key="fotos" id="fotos" titulo="Fotos">
            <Mosaico fotos={fotos} onAbrir={(i) => setVisor({ fotos, i })} nombre={comercio.nombre} />
          </Seccion>
        )}
        {amenidades.length > 0 && (
          <Seccion key="servicios" id="servicios" titulo="Servicios" subtitulo="Lo que encontrarás en tu estadía.">
            <Etiquetas items={amenidades} iconos={ICONOS_AMENIDAD} />
          </Seccion>
        )}
        {hayCarta && (
          <Seccion key="carta" id="carta" titulo={esRestaurante ? "Carta" : "Productos"} subtitulo={esRestaurante ? "Precios referenciales; confírmalos en el local." : undefined}>
            {menu.length > 0 && <Carta items={menu} />}
            {fotosCarta.length > 0 && (
              <div className={menu.length > 0 ? "mt-8" : ""}>
                {menu.length > 0 && <h3 className="font-semibold mb-3">Carta impresa</h3>}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {fotosCarta.map((url, i) => (
                    <button key={url + i} onClick={() => setVisor({ fotos: fotosCarta, i })} className="group aspect-[3/4] overflow-hidden rounded-2xl ring-1 ring-black/10 bg-white">
                      <img src={url} alt={`Carta, página ${i + 1}`} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Seccion>
        )}
        {hayUbicacion && (
          <Seccion key="ubicacion" id="ubicacion" titulo="Ubicación">
            <Mapa iframe={comercio.mapa_iframe} direccion={comercio.direccion} />
          </Seccion>
        )}
        <Seccion key="resenas" id="bloque-resenas">
          <Resenas
            sinBorde
            tipo="comercio"
            idLugar={comercio.id}
            nombreLugar={comercio.nombre}
            resenas={resenas}
            onAbrirImagen={(url) => {
              const fotosResenas = resenas.flatMap((r) => r.imagenes ?? []);
              setVisor({ fotos: fotosResenas, i: Math.max(0, fotosResenas.indexOf(url)) });
            }}
          />
        </Seccion>
      </Secciones>

      <BarraContacto nombre={comercio.nombre} whatsapp={comercio.whatsapp} telefono={comercio.telefono} refPortada={refPortada} />
      <Visor
        fotos={visor?.fotos ?? []}
        indice={visor?.i ?? null}
        onCerrar={() => setVisor(null)}
        onCambiar={(i) => setVisor((v) => v && { ...v, i })}
      />
    </PaginaFicha>
  );
}
