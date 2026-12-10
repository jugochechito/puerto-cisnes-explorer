import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Clock, MapPin, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Resenas, { promedioResenas, type Resena } from "@/components/turismo/Resenas";
import {
  BarraContacto, Descripcion, EstadoFicha, Indice, Mapa, Mosaico, PaginaFicha, Portada, Seccion, Secciones, TarjetaEsencial, Visor,
} from "@/components/ficha/Ficha";
import Seo, { JsonLd, SITE_URL, negocioJsonLd } from "@/components/Seo";

const TIPOS: Record<string, string> = {
  tour: "Tour guiado",
  kayak: "Kayak",
  cabalgata: "Cabalgata",
  pesca: "Pesca deportiva",
  navegacion: "Navegación",
  avistamiento: "Avistamiento de fauna",
  otro: "Experiencia",
};

export default function ServicioTuristicoDetalle() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<any>(null);
  const [fotosGaleria, setFotosGaleria] = useState<string[]>([]);
  const [resenas, setResenas] = useState<Resena[]>([]);
  const [cargando, setCargando] = useState(true);
  const [visor, setVisor] = useState<{ fotos: string[]; i: number } | null>(null);
  const refPortada = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setCargando(true);
      const [srv, img, com] = await Promise.all([
        supabase.from("servicios_turisticos").select("*").eq("id", id).maybeSingle(),
        supabase.from("servicio_turistico_imagenes").select("*").eq("servicio_id", id).order("orden"),
        supabase.from("servicio_turistico_comentarios" as any).select("*").eq("servicio_id", id).order("created_at", { ascending: false }),
      ]);
      setItem(srv.data);
      setFotosGaleria((img.data || []).map((x: any) => x.foto_url));
      setResenas(((com as any).data || []) as Resena[]);
      setCargando(false);
    })();
  }, [id]);

  if (cargando) return <EstadoFicha texto="Cargando…" />;
  if (!item) {
    return <EstadoFicha texto="No encontramos este servicio." enlace={<Link to="/buscar" className="text-primary font-semibold hover:underline">Ver todos los lugares</Link>} />;
  }

  const fotos = [item.foto_url, ...fotosGaleria].filter(Boolean) as string[];
  const fotosVisitantes = resenas.flatMap((r) => r.imagenes ?? []);
  const promedio = promedioResenas(resenas);
  const hayUbicacion = !!(item.mapa_iframe || item.direccion);

  const indice = [
    item.descripcion && { id: "sobre", titulo: "La experiencia" },
    fotos.length > 1 && { id: "fotos", titulo: "Fotos" },
    hayUbicacion && { id: "ubicacion", titulo: "Punto de encuentro" },
    { id: "resenas", titulo: "Reseñas" },
  ].filter(Boolean) as { id: string; titulo: string }[];

  return (
    <PaginaFicha>
      <Seo
        title={item.nombre}
        description={item.descripcion || `${item.nombre} — ${TIPOS[item.tipo_servicio] ?? "servicio turístico"} en Puerto Cisnes, Patagonia chilena.`}
        path={`/servicio-turistico/${item.id}`}
        image={item.foto_url}
      />
      <JsonLd
        data={negocioJsonLd({
          tipo: "TouristAttraction",
          nombre: item.nombre,
          descripcion: item.descripcion,
          url: `${SITE_URL}/servicio-turistico/${item.id}`,
          imagen: item.foto_url,
          telefono: item.telefono || item.whatsapp,
          direccion: item.direccion,
          sitioWeb: item.sitio_web,
          instagram: item.instagram,
          facebook: item.facebook,
          promedio,
          totalResenas: resenas.length,
        })}
      />
      <Portada
        refPortada={refPortada}
        foto={item.foto_url}
        nombre={item.nombre}
        etiqueta={TIPOS[item.tipo_servicio] ?? "Servicio turístico"}
        promedio={promedio}
        totalResenas={resenas.length}
        totalFotos={fotos.length}
        onVerFotos={() => setVisor({ fotos, i: 0 })}
      />
      <TarjetaEsencial
        nombre={item.nombre}
        whatsapp={item.whatsapp}
        telefono={item.telefono}
        web={item.sitio_web}
        instagram={item.instagram}
        facebook={item.facebook}
        direccion={item.direccion}
        datos={[
          { icon: Wallet, titulo: "Precio", valor: item.precio },
          { icon: Clock, titulo: "Horario", valor: item.horario },
          { icon: MapPin, titulo: "Punto de encuentro", valor: item.direccion },
        ]}
      />
      <Indice secciones={indice} />

      <Secciones>
        {item.descripcion && (
          <Seccion key="sobre" id="sobre" titulo="La experiencia">
            <Descripcion texto={item.descripcion} />
          </Seccion>
        )}
        {fotos.length > 1 && (
          <Seccion key="fotos" id="fotos" titulo="Fotos">
            <Mosaico fotos={fotos} onAbrir={(i) => setVisor({ fotos, i })} nombre={item.nombre} />
          </Seccion>
        )}
        {hayUbicacion && (
          <Seccion key="ubicacion" id="ubicacion" titulo="Punto de encuentro">
            <Mapa iframe={item.mapa_iframe} direccion={item.direccion} />
          </Seccion>
        )}
        <Seccion key="resenas" id="bloque-resenas">
          <Resenas
            sinBorde
            tipo="servicio"
            idLugar={item.id}
            nombreLugar={item.nombre}
            resenas={resenas}
            onAbrirImagen={(url) => setVisor({ fotos: fotosVisitantes, i: Math.max(0, fotosVisitantes.indexOf(url)) })}
          />
        </Seccion>
      </Secciones>

      <BarraContacto nombre={item.nombre} whatsapp={item.whatsapp} telefono={item.telefono} refPortada={refPortada} />
      <Visor fotos={visor?.fotos ?? []} indice={visor?.i ?? null} onCerrar={() => setVisor(null)} onCambiar={(i) => setVisor((v) => v && { ...v, i })} />
    </PaginaFicha>
  );
}
