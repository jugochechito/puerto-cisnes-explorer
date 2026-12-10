import { useState, type FormEvent } from "react";
import { Star, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import MultiImageUploader from "@/components/MultiImageUploader";
import Estrellas from "./Estrellas";

export type Resena = {
  id: string;
  nombre_usuario: string;
  comentario: string;
  calificacion: number;
  created_at: string;
  imagenes: string[] | null;
};

/** Cada tipo de ficha guarda sus reseñas en su propia tabla. */
const TABLAS = {
  comercio: { tabla: "comercio_comentarios", columna: "comercio_id" },
  experiencia: { tabla: "experiencia_comentarios", columna: "experiencia_id" },
  servicio: { tabla: "servicio_turistico_comentarios", columna: "servicio_id" },
} as const;

const TEXTO_ESTRELLAS = ["", "Malo", "Regular", "Bueno", "Muy bueno", "Excelente"];

export function promedioResenas(resenas: Resena[]) {
  return resenas.length ? resenas.reduce((s, r) => s + r.calificacion, 0) / resenas.length : null;
}

interface Props {
  tipo: keyof typeof TABLAS;
  idLugar: string;
  nombreLugar: string;
  resenas: Resena[];
  onAbrirImagen?: (url: string) => void;
  /** Sin borde ni márgenes propios, para ir dentro de una sección que ya los pone. */
  sinBorde?: boolean;
}

/**
 * Sección completa de reseñas: resumen con barras, formulario (sin cuenta,
 * moderado por el administrador) y lista. Va en la ficha con id="resenas"
 * para que el botón "Escribir reseña" de arriba pueda saltar hasta aquí.
 */
export default function Resenas({ tipo, idLugar, nombreLugar, resenas, onAbrirImagen, sinBorde }: Props) {
  const [calificacion, setCalificacion] = useState(0);
  const [hover, setHover] = useState(0);
  const [nombre, setNombre] = useState("");
  const [comentario, setComentario] = useState("");
  const [imagenes, setImagenes] = useState<string[]>([]);
  const [enviando, setEnviando] = useState(false);
  const [enviada, setEnviada] = useState(false);

  const promedio = promedioResenas(resenas);
  const conteo = [5, 4, 3, 2, 1].map((n) => ({ n, total: resenas.filter((r) => r.calificacion === n).length }));
  const listo = calificacion > 0 && nombre.trim().length > 1 && comentario.trim().length > 4;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!listo || enviando) return;
    setEnviando(true);
    const { tabla, columna } = TABLAS[tipo];
    const { error } = await supabase.from(tabla).insert({
      [columna]: idLugar,
      nombre_usuario: nombre.trim(),
      comentario: comentario.trim(),
      calificacion,
      imagenes,
    } as never);
    setEnviando(false);
    if (error) {
      toast.error("No pudimos enviar tu reseña. Inténtalo de nuevo en un momento.");
      return;
    }
    setEnviada(true);
    setNombre("");
    setComentario("");
    setCalificacion(0);
    setImagenes([]);
  };

  return (
    <section id="resenas" className={sinBorde ? "scroll-mt-32" : "scroll-mt-24 py-8 border-t border-border"} aria-labelledby="titulo-resenas">
      <h2 id="titulo-resenas" className={`font-heading font-bold mb-6 ${sinBorde ? "text-3xl md:text-4xl" : "text-2xl md:text-3xl"}`}>Reseñas</h2>

      <div className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-6 md:gap-10 mb-8">
        {/* Resumen */}
        <div className="rounded-2xl bg-card ring-1 ring-black/5 p-6">
          {promedio ? (
            <>
              <div className="flex items-center gap-4 mb-4">
                <span className="font-heading text-5xl font-bold">{promedio.toFixed(1)}</span>
                <div>
                  <Estrellas valor={promedio} size={18} />
                  <p className="text-sm text-muted-foreground mt-1">
                    {resenas.length} {resenas.length === 1 ? "reseña" : "reseñas"}
                  </p>
                </div>
              </div>
              <ul className="space-y-1.5" aria-label="Distribución de calificaciones">
                {conteo.map(({ n, total }) => (
                  <li key={n} className="flex items-center gap-2 text-sm">
                    <span className="w-3 text-right">{n}</span>
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" aria-hidden="true" />
                    <span className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <span className="block h-full bg-amber-500 rounded-full" style={{ width: `${(total / resenas.length) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right text-muted-foreground">{total}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="text-center py-4">
              <p className="font-semibold mb-1">Aún no hay reseñas</p>
              <p className="text-sm text-muted-foreground">¿Estuviste en {nombreLugar}? Sé el primero en contar cómo te fue.</p>
            </div>
          )}
        </div>

        {/* Formulario */}
        <div className="rounded-2xl bg-card ring-1 ring-black/5 p-6">
          {enviada ? (
            <div className="text-center py-8" role="status">
              <p className="text-3xl mb-2" aria-hidden="true">🙌</p>
              <p className="font-semibold mb-1">¡Gracias por tu reseña!</p>
              <p className="text-sm text-muted-foreground">La publicaremos apenas la revisemos.</p>
              <button onClick={() => setEnviada(false)} className="text-primary text-sm font-semibold mt-4 hover:underline">
                Escribir otra
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="space-y-4">
              <h3 className="font-semibold text-lg">Deja tu reseña</h3>
              <fieldset>
                <legend className="text-sm text-muted-foreground mb-1.5">¿Cómo lo calificarías?</legend>
                <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onMouseEnter={() => setHover(v)}
                      onClick={() => setCalificacion(v)}
                      aria-label={`${v} ${v === 1 ? "estrella" : "estrellas"}: ${TEXTO_ESTRELLAS[v]}`}
                      aria-pressed={calificacion === v}
                      className="p-1 rounded focus-visible:ring-2 focus-visible:ring-primary outline-none"
                    >
                      <Star className={`w-8 h-8 transition-colors ${v <= (hover || calificacion) ? "fill-amber-500 text-amber-500" : "text-foreground/25"}`} />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-medium text-muted-foreground">{TEXTO_ESTRELLAS[hover || calificacion]}</span>
                </div>
              </fieldset>

              <div>
                <label htmlFor="resena-nombre" className="text-sm text-muted-foreground mb-1 block">Tu nombre</label>
                <input
                  id="resena-nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  maxLength={100}
                  autoComplete="given-name"
                  className="w-full px-4 py-2.5 rounded-xl border border-input bg-background"
                />
              </div>
              <div>
                <label htmlFor="resena-texto" className="text-sm text-muted-foreground mb-1 block">Tu experiencia</label>
                <textarea
                  id="resena-texto"
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="¿Qué te gustó? ¿Qué recomendarías?"
                  className="w-full px-4 py-2.5 rounded-xl border border-input bg-background resize-none"
                />
              </div>
              <MultiImageUploader maxImages={4} folder="comentarios" images={imagenes} onChange={setImagenes} disabled={enviando} />
              <button
                type="submit"
                disabled={!listo || enviando}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-full font-semibold disabled:opacity-50 hover:opacity-90"
              >
                <Send className="w-4 h-4" aria-hidden="true" /> {enviando ? "Enviando…" : "Publicar reseña"}
              </button>
              {!listo && <p className="text-xs text-muted-foreground">Elige las estrellas, escribe tu nombre y unas palabras.</p>}
            </form>
          )}
        </div>
      </div>

      {resenas.length > 0 && (
        <ul className="space-y-4">
          {resenas.map((r) => (
            <li key={r.id} className="rounded-2xl bg-card ring-1 ring-black/5 p-5">
              <div className="flex items-center gap-3 mb-2">
                <span className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center font-semibold text-sm uppercase" aria-hidden="true">
                  {r.nombre_usuario.trim().charAt(0)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{r.nombre_usuario}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" })}
                  </p>
                </div>
                <Estrellas valor={r.calificacion} />
              </div>
              <p className="text-foreground/85 whitespace-pre-line">{r.comentario}</p>
              {r.imagenes && r.imagenes.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {r.imagenes.map((url, i) => (
                    <button
                      key={url + i}
                      type="button"
                      onClick={() => onAbrirImagen?.(url)}
                      className="w-20 h-20 rounded-lg overflow-hidden ring-1 ring-black/10"
                    >
                      <img src={url} alt={`Foto de ${r.nombre_usuario}`} className="w-full h-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
