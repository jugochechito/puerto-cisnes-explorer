import { Star } from "lucide-react";

interface Props {
  valor: number;
  className?: string;
  /** Tamaño de cada estrella en px. */
  size?: number;
}

/** Estrellas de solo lectura (admite medias estrellas visualmente redondeando). */
export default function Estrellas({ valor, className = "", size = 14 }: Props) {
  const llenas = Math.round(valor);
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${valor.toFixed(1)} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          style={{ width: size, height: size }}
          className={i <= llenas ? "fill-amber-500 text-amber-500" : "text-foreground/25"}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

/** "★ 4.7 (23 reseñas)" o "Sin reseñas aún". */
export function ResumenCalificacion({ promedio, total }: { promedio: number | null; total: number }) {
  if (!promedio || total === 0) return <span className="text-xs text-muted-foreground">Sin reseñas aún</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Star className="w-4 h-4 fill-amber-500 text-amber-500" aria-hidden="true" />
      <span className="font-semibold text-foreground">{promedio.toFixed(1)}</span>
      <span className="text-muted-foreground">({total} {total === 1 ? "reseña" : "reseñas"})</span>
    </span>
  );
}
