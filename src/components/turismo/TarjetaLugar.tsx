import { Link } from "react-router-dom";
import { Clock, MapPin, MessageCircle, UtensilsCrossed } from "lucide-react";
import { CATEGORIAS, rutaLugar, type Lugar } from "@/lib/directorio";
import { ResumenCalificacion } from "./Estrellas";
import { enlaceWhatsapp } from "@/components/ficha/Ficha";

const etiquetaTipo: Record<Lugar["tipo"], string> = {
  comercio: "",
  experiencia: "Qué hacer",
  servicio: "Tour / guía",
  transporte: "Transporte",
};

function etiqueta(l: Lugar) {
  if (l.tipo !== "comercio") return etiquetaTipo[l.tipo];
  return CATEGORIAS.find((c) => c.clave === l.categoria)?.titulo.replace(/^Dónde /, "") ?? l.categoria;
}

function emoji(l: Lugar) {
  if (l.tipo === "experiencia") return "🥾";
  if (l.tipo === "servicio") return "🧭";
  if (l.tipo === "transporte") return "🚌";
  return CATEGORIAS.find((c) => c.clave === l.categoria)?.emoji ?? "📍";
}

export default function TarjetaLugar({ lugar, coincidenciaCarta }: { lugar: Lugar; coincidenciaCarta?: string }) {
  return (
    <article className="group relative flex flex-col rounded-2xl bg-card overflow-hidden shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-shadow">
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {lugar.foto_url ? (
          <img
            src={lugar.foto_url}
            alt={lugar.nombre}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl" aria-hidden="true">{emoji(lugar)}</div>
        )}
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-neutral-800 shadow-sm capitalize">
          {etiqueta(lugar)}
        </span>
      </div>

      <div className="flex flex-col flex-1 p-4 gap-1.5">
        <h3 className="font-heading text-lg font-bold leading-snug text-foreground">
          {/* El enlace cubre toda la tarjeta (ver ::after) para que sea fácil tocar en el celular. */}
          <Link to={rutaLugar(lugar)} className="after:absolute after:inset-0 focus:outline-none focus-visible:underline">
            {lugar.nombre}
          </Link>
        </h3>
        <ResumenCalificacion promedio={lugar.promedio} total={lugar.totalResenas} />

        {coincidenciaCarta && (
          <p className="inline-flex items-center gap-1.5 text-sm text-primary font-medium">
            <UtensilsCrossed className="w-3.5 h-3.5" aria-hidden="true" /> Tiene: {coincidenciaCarta}
          </p>
        )}
        {lugar.descripcion && <p className="text-sm text-muted-foreground line-clamp-2">{lugar.descripcion}</p>}

        <div className="mt-auto pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {lugar.direccion && (
            <span className="inline-flex items-center gap-1"><MapPin className="w-3.5 h-3.5" aria-hidden="true" />{lugar.direccion}</span>
          )}
          {lugar.horario && (
            <span className="inline-flex items-center gap-1 min-w-0"><Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /><span className="truncate">{lugar.horario.split(" · ")[0]}</span></span>
          )}
        </div>

        {lugar.whatsapp && (
          <a
            href={enlaceWhatsapp(lugar.whatsapp, lugar.nombre)}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] text-white text-sm font-semibold py-2 hover:opacity-90"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" /> Escribir por WhatsApp
          </a>
        )}
      </div>
    </article>
  );
}
