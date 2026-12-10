import { Star } from "lucide-react";

interface Props {
  valor: number;
  className?: string;
  /** Tamaño de cada estrella en px. */
  size?: number;
}

/** Estrellas de solo lectura; la última se rellena en proporción (4.7 = 4 llenas y una al 70 %). */
export default function Estrellas({ valor, className = "", size = 14 }: Props) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} role="img" aria-label={`${valor.toFixed(1)} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => {
        // Parte llena de esta estrella (0 a 1): con 4.7 la quinta queda llena al 70 %.
        const llena = Math.min(1, Math.max(0, valor - (i - 1)));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
            <Star style={{ width: size, height: size }} className="absolute inset-0 text-foreground/25" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${llena * 100}%` }}>
              <Star style={{ width: size, height: size }} className="fill-amber-500 text-amber-500" />
            </span>
          </span>
        );
      })}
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
