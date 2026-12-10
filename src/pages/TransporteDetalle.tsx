import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Phone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BarraContacto, Descripcion, EstadoFicha, Indice, Mapa, PaginaFicha, Portada, Seccion, Secciones, TarjetaEsencial } from "@/components/ficha/Ficha";
import Seo, { JsonLd, SITE_URL, negocioJsonLd } from "@/components/Seo";

export default function TransporteDetalle() {
  const { id } = useParams();
  const [item, setItem] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  const refPortada = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    supabase.from("transporte").select("*").eq("id", id).maybeSingle().then(({ data }) => {
      setItem(data);
      setCargando(false);
    });
  }, [id]);

  if (cargando) return <EstadoFicha texto="Cargando…" />;
  if (!item) {
    return <EstadoFicha texto="No encontramos este transporte." enlace={<Link to="/buscar?cat=transporte" className="text-primary font-semibold hover:underline">Ver transportes</Link>} />;
  }

  const indice = [
    item.descripcion && { id: "sobre", titulo: "Sobre el servicio" },
    item.mapa_iframe && { id: "ubicacion", titulo: "Ubicación" },
  ].filter(Boolean) as { id: string; titulo: string }[];

  return (
    <PaginaFicha>
      <Seo
        title={item.nombre}
        description={item.descripcion || `${item.nombre} — transporte en Puerto Cisnes, Región de Aysén.`}
        path={`/transporte/${item.id}`}
        image={item.foto_url}
      />
      <JsonLd
        data={negocioJsonLd({
          tipo: "Service",
          nombre: item.nombre,
          descripcion: item.descripcion,
          url: `${SITE_URL}/transporte/${item.id}`,
          imagen: item.foto_url,
          telefono: item.telefono || item.whatsapp,
          sitioWeb: item.sitio_web,
          instagram: item.instagram,
          facebook: item.facebook,
        })}
      />
      <Portada refPortada={refPortada} foto={item.foto_url} nombre={item.nombre} etiqueta="Transporte" />
      <TarjetaEsencial
        nombre={item.nombre}
        whatsapp={item.whatsapp}
        telefono={item.telefono}
        web={item.sitio_web}
        instagram={item.instagram}
        facebook={item.facebook}
        datos={[{ icon: Phone, titulo: "Teléfono", valor: item.telefono }]}
      />
      <Indice secciones={indice} />

      <Secciones>
        {item.descripcion && (
          <Seccion key="sobre" id="sobre" titulo="Sobre el servicio">
            <Descripcion texto={item.descripcion} />
          </Seccion>
        )}
        {item.mapa_iframe && (
          <Seccion key="ubicacion" id="ubicacion" titulo="Ubicación">
            <Mapa iframe={item.mapa_iframe} />
          </Seccion>
        )}
      </Secciones>

      <BarraContacto nombre={item.nombre} whatsapp={item.whatsapp} telefono={item.telefono} refPortada={refPortada} />
    </PaginaFicha>
  );
}
