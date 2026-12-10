/**
 * Horario de un negocio: se elige con botones y se guarda como texto legible,
 * por ejemplo "Lunes a viernes: 09:00 a 18:00 · Sábado: 10:00 a 14:00".
 * El mismo texto se vuelve a leer para editarlo después.
 */

export const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const;
export const DIAS_CORTOS = ["L", "M", "M", "J", "V", "S", "D"] as const;

export type Tramo = { abre: string; cierra: string };
export type Fila = { dias: number[]; tramos: Tramo[] };
export type Horario = { filas: Fila[]; nota: string };

const SEP = " · ";

/** "Lunes a viernes", "Todos los días", "Lunes, miércoles y viernes", "Sábado". */
export function textoDias(dias: number[]): string {
  const d = [...new Set(dias)].sort((a, b) => a - b);
  if (d.length === 0) return "";
  if (d.length === 7) return "Todos los días";
  const seguidos = d.length >= 3 && d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  if (seguidos) return `${DIAS[d[0]]} a ${DIAS[d[d.length - 1]].toLowerCase()}`;
  const nombres = d.map((x, i) => (i === 0 ? DIAS[x] : DIAS[x].toLowerCase()));
  if (nombres.length === 1) return nombres[0];
  return `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;
}

function textoFila(f: Fila) {
  const tramos = f.tramos.filter((t) => t.abre && t.cierra).map((t) => `${t.abre} a ${t.cierra}`);
  if (f.dias.length === 0 || tramos.length === 0) return "";
  return `${textoDias(f.dias)}: ${tramos.join(" y ")}`;
}

/** Texto que se guarda y que ven los turistas. Vacío si no hay nada elegido. */
export function horarioATexto(h: Horario): string {
  const partes = h.filas.map(textoFila).filter(Boolean);
  // Los días que no se eligieron se muestran como cerrados, para que el turista no tenga dudas.
  if (partes.length > 0) {
    const abiertos = new Set(h.filas.filter((f) => textoFila(f)).flatMap((f) => f.dias));
    const cerrados = [0, 1, 2, 3, 4, 5, 6].filter((d) => !abiertos.has(d));
    if (cerrados.length > 0) partes.push(`${textoDias(cerrados)}: cerrado`);
  }
  const nota = h.nota.trim();
  if (nota) partes.push(nota);
  return partes.join(SEP);
}

const indiceDia = (nombre: string) => DIAS.findIndex((d) => d.toLowerCase() === nombre.trim().toLowerCase());

function leerDias(t: string): number[] | null {
  if (t.trim().toLowerCase() === "todos los días") return [0, 1, 2, 3, 4, 5, 6];
  const rango = t.match(/^(\S+) a (\S+)$/);
  if (rango) {
    const a = indiceDia(rango[1]), b = indiceDia(rango[2]);
    if (a < 0 || b < 0 || b <= a) return null;
    return Array.from({ length: b - a + 1 }, (_, i) => a + i);
  }
  const lista = t.split(/, | y /).map(indiceDia);
  return lista.every((i) => i >= 0) ? lista : null;
}

const HORA = "(\\d{2}:\\d{2})";
const RE_FILA = new RegExp(`^(.+?): ${HORA} a ${HORA}(?: y ${HORA} a ${HORA})?$`);

/**
 * Lee un texto guardado. Devuelve null si fue escrito a mano con otro formato:
 * en ese caso el editor lo muestra tal cual para no perder nada.
 */
export function textoAHorario(texto: string | null | undefined): Horario | null {
  const t = (texto ?? "").trim();
  if (!t) return { filas: [], nota: "" };
  const partes = t.split(SEP);
  const filas: Fila[] = [];
  let nota = "";
  for (let i = 0; i < partes.length; i++) {
    const cerrado = partes[i].match(/^(.+?): cerrado$/);
    if (cerrado && leerDias(cerrado[1])) continue; // se recalcula al guardar
    const m = partes[i].match(RE_FILA);
    const dias = m ? leerDias(m[1]) : null;
    if (m && dias) {
      const tramos = [{ abre: m[2], cierra: m[3] }];
      if (m[4] && m[5]) tramos.push({ abre: m[4], cierra: m[5] });
      filas.push({ dias, tramos });
    } else if (i === partes.length - 1 && filas.length > 0) {
      nota = partes[i];
    } else {
      return null;
    }
  }
  return { filas, nota };
}

/** Días que ya usa otra fila, para no repetirlos. */
export const diasOcupados = (filas: Fila[], excepto: number) =>
  new Set(filas.flatMap((f, i) => (i === excepto ? [] : f.dias)));
