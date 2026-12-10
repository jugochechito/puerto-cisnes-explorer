import { useEffect, useRef, useState } from "react";
import { Clock, Plus, Trash2, X } from "lucide-react";
import { DIAS, DIAS_CORTOS, diasOcupados, horarioATexto, textoAHorario, type Fila, type Horario } from "@/lib/horario";
import { claseCampo } from "./Panel";

const ATAJOS = [
  { texto: "Lunes a viernes", dias: [0, 1, 2, 3, 4] },
  { texto: "Lunes a sábado", dias: [0, 1, 2, 3, 4, 5] },
  { texto: "Todos los días", dias: [0, 1, 2, 3, 4, 5, 6] },
];

const filaNueva = (dias: number[] = []): Fila => ({ dias, tramos: [{ abre: "09:00", cierra: "18:00" }] });

/**
 * Horario con botones: se marcan los días y se eligen las horas de apertura y cierre.
 * Guarda un texto legible ("Lunes a viernes: 09:00 a 18:00 · …").
 */
export function SelectorHorario({ valor, onCambio, etiqueta = "Horario", ejemploNota }: {
  valor: string;
  onCambio: (v: string) => void;
  etiqueta?: string;
  ejemploNota: string;
}) {
  const [horario, setHorario] = useState<Horario | null>(() => textoAHorario(valor));
  const [aMano, setAMano] = useState(() => textoAHorario(valor) === null);
  const ultimoTexto = useRef(valor);

  // Si el valor cambia desde afuera (al cargar o descartar cambios), se vuelve a leer.
  useEffect(() => {
    if (valor === ultimoTexto.current) return;
    ultimoTexto.current = valor;
    const leido = textoAHorario(valor);
    setHorario(leido);
    setAMano(leido === null);
  }, [valor]);

  const actualizar = (h: Horario) => {
    setHorario(h);
    const texto = horarioATexto(h);
    ultimoTexto.current = texto;
    onCambio(texto);
  };

  const h = horario ?? { filas: [], nota: "" };
  const cambiarFila = (i: number, f: Fila) => actualizar({ ...h, filas: h.filas.map((x, j) => (j === i ? f : x)) });
  const quitarFila = (i: number) => actualizar({ ...h, filas: h.filas.filter((_, j) => j !== i) });
  const usados = new Set(h.filas.flatMap((f) => f.dias));
  const libres = [0, 1, 2, 3, 4, 5, 6].filter((d) => !usados.has(d));
  const vistaPrevia = horarioATexto(h);

  if (aMano) {
    return (
      <div>
        <label htmlFor="horario-texto" className="block text-sm font-semibold mb-1.5">{etiqueta}</label>
        <textarea id="horario-texto" value={valor} onChange={(e) => { ultimoTexto.current = e.target.value; onCambio(e.target.value); }} rows={2} className={claseCampo} />
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="text-muted-foreground">¿Prefieres elegirlo con botones?</span>
          <button
            type="button"
            onClick={() => {
              setAMano(false);
              // Si el texto todavía tiene el formato del selector, se conserva; si no, se empieza de cero.
              actualizar(textoAHorario(valor) ?? { filas: [filaNueva([0, 1, 2, 3, 4])], nota: "" });
            }}
            className="font-semibold text-primary hover:underline"
          >
            {textoAHorario(valor) ? "Usar el selector" : "Usar el selector (empieza de cero)"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <fieldset>
      <legend className="text-sm font-semibold mb-1.5 flex items-center gap-1.5">
        <Clock className="w-4 h-4 text-primary" aria-hidden="true" /> {etiqueta}
      </legend>

      {h.filas.length === 0 ? (
        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-sm text-muted-foreground mb-3">¿Qué días atiendes? Elige uno para empezar:</p>
          <div className="flex flex-wrap gap-2">
            {ATAJOS.map((a) => (
              <button key={a.texto} type="button" onClick={() => actualizar({ ...h, filas: [filaNueva(a.dias)] })}
                className="rounded-full bg-card ring-1 ring-black/10 px-4 py-2 text-sm font-semibold hover:ring-primary hover:text-primary">
                {a.texto}
              </button>
            ))}
            <button type="button" onClick={() => actualizar({ ...h, filas: [filaNueva()] })}
              className="rounded-full px-4 py-2 text-sm font-semibold text-primary hover:underline">
              Elegir días sueltos
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {h.filas.map((f, i) => (
            <FilaHorario
              key={i}
              fila={f}
              ocupados={diasOcupados(h.filas, i)}
              onCambio={(nf) => cambiarFila(i, nf)}
              onQuitar={() => quitarFila(i)}
              puedeQuitar
            />
          ))}
          {libres.length > 0 && (
            <button type="button" onClick={() => actualizar({ ...h, filas: [...h.filas, filaNueva(libres.includes(5) ? [5] : [libres[0]])] })}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
              <Plus className="w-4 h-4" aria-hidden="true" /> Otros días con distinto horario
            </button>
          )}
        </div>
      )}

      <div className="mt-4">
        <label htmlFor="horario-nota" className="block text-sm font-semibold mb-1.5">
          Nota <span className="font-normal text-muted-foreground">(opcional)</span>
        </label>
        <input id="horario-nota" value={h.nota} maxLength={120} placeholder={ejemploNota}
          onChange={(e) => actualizar({ ...h, nota: e.target.value.replace(/ · /g, ", ") })} className={claseCampo} />
      </div>

      {vistaPrevia && (
        <div className="mt-3 rounded-xl bg-primary/5 ring-1 ring-primary/15 px-4 py-3 text-sm">
          <span className="block text-xs font-semibold text-primary mb-0.5">Así lo verán los turistas</span>
          {vistaPrevia.split(" · ").map((linea) => <span key={linea} className="block">{linea}</span>)}
        </div>
      )}

      <button type="button" onClick={() => setAMano(true)} className="mt-2 text-xs text-muted-foreground hover:text-foreground hover:underline">
        Prefiero escribirlo a mano
      </button>
    </fieldset>
  );
}

function FilaHorario({ fila, ocupados, onCambio, onQuitar, puedeQuitar }: {
  fila: Fila;
  ocupados: Set<number>;
  onCambio: (f: Fila) => void;
  onQuitar: () => void;
  puedeQuitar: boolean;
}) {
  const alternar = (d: number) =>
    onCambio({ ...fila, dias: fila.dias.includes(d) ? fila.dias.filter((x) => x !== d) : [...fila.dias, d] });
  const cambiarTramo = (j: number, campo: "abre" | "cierra", v: string) =>
    onCambio({ ...fila, tramos: fila.tramos.map((t, k) => (k === j ? { ...t, [campo]: v } : t)) });

  return (
    <div className="rounded-xl ring-1 ring-black/10 bg-background p-3.5 sm:p-4">
      <div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5 max-w-sm" role="group" aria-label="Días">
          {DIAS_CORTOS.map((corto, d) => {
            const activo = fila.dias.includes(d);
            const tomado = ocupados.has(d);
            return (
              <button
                key={d}
                type="button"
                disabled={tomado}
                aria-pressed={activo}
                aria-label={DIAS[d]}
                title={tomado ? `${DIAS[d]} ya tiene otro horario` : DIAS[d]}
                onClick={() => alternar(d)}
                className={`aspect-square w-full max-w-10 rounded-full text-sm font-bold transition ${
                  activo ? "bg-primary text-primary-foreground shadow-sm"
                    : tomado ? "bg-muted text-muted-foreground/40 cursor-not-allowed line-through"
                    : "bg-card ring-1 ring-black/15 hover:ring-primary"
                }`}
              >
                {corto}
              </button>
            );
          })}
        </div>
      </div>
      {fila.dias.length === 0 && <p className="text-xs text-accent mt-2">Marca al menos un día.</p>}

      <div className="mt-3 space-y-2">
        {fila.tramos.map((t, j) => (
          <div key={j} className="flex items-center gap-2">
            <label className="flex-1 min-w-0">
              <span className="block text-xs text-muted-foreground mb-1">{j === 0 ? "Abre" : "Vuelve a abrir"}</span>
              <input type="time" value={t.abre} onChange={(e) => cambiarTramo(j, "abre", e.target.value)} className={claseCampo} />
            </label>
            <span className="pt-5 text-muted-foreground" aria-hidden="true">–</span>
            <label className="flex-1 min-w-0">
              <span className="block text-xs text-muted-foreground mb-1">Cierra</span>
              <input type="time" value={t.cierra} onChange={(e) => cambiarTramo(j, "cierra", e.target.value)} className={claseCampo} />
            </label>
            {j > 0 && (
              <button type="button" onClick={() => onCambio({ ...fila, tramos: fila.tramos.slice(0, 1) })}
                className="mt-5 w-9 h-9 shrink-0 rounded-full hover:bg-muted flex items-center justify-center" aria-label="Quitar segundo horario">
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 pt-1">
          {fila.tramos.length === 1 ? (
            <button type="button" onClick={() => onCambio({ ...fila, tramos: [{ ...fila.tramos[0], cierra: "13:00" }, { abre: "15:00", cierra: fila.tramos[0].cierra }] })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Cierro a mediodía
            </button>
          ) : <span />}
          {puedeQuitar && (
            <button type="button" onClick={onQuitar} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-destructive" aria-label="Quitar estos días">
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Quitar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
