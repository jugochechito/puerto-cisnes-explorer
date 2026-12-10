import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_DIRECTORIO } from "./directorio-demo";

/**
 * Directorio unificado de todo lo que un turista puede buscar:
 * locales (comercios), experiencias, servicios turísticos y transporte.
 * Se carga una sola vez y se filtra en el navegador: Puerto Cisnes tiene
 * pocos cientos de registros, así que la búsqueda es instantánea.
 */

export type TipoLugar = "comercio" | "experiencia" | "servicio" | "transporte";

export interface Lugar {
  id: string;
  tipo: TipoLugar;
  nombre: string;
  categoria: string; // clave interna: restaurantes, hospedaje, trekking, etc.
  descripcion: string | null;
  slogan?: string | null;
  foto_url: string | null;
  direccion: string | null;
  horario?: string | null;
  telefono: string | null;
  whatsapp: string | null;
  /** Platos/productos de la carta (solo comercios) para que "hamburguesa" encuentre el local. */
  carta: string[];
  etiquetas: string[];
  promedio: number | null;
  totalResenas: number;
}

export interface Categoria {
  clave: string;
  titulo: string;
  emoji: string;
  /** Palabras que el turista podría escribir para referirse a esta categoría. */
  sinonimos: string[];
}

/** Categorías visibles como botones en la portada, en el orden de uso típico de un turista. */
export const CATEGORIAS: Categoria[] = [
  { clave: "restaurantes", titulo: "Dónde comer", emoji: "🍽️", sinonimos: ["comer", "comida", "restaurant", "restaurante", "almorzar", "cenar"] },
  { clave: "hospedaje", titulo: "Dónde dormir", emoji: "🛏️", sinonimos: ["dormir", "alojamiento", "cabana", "cabanas", "hostal", "hotel", "hospedaje", "camping"] },
  { clave: "experiencias", titulo: "Qué hacer", emoji: "🥾", sinonimos: ["hacer", "trekking", "sendero", "excursion", "paseo", "mirador", "playa", "tour"] },
  { clave: "servicios", titulo: "Tours y guías", emoji: "🧭", sinonimos: ["guia", "tour", "operador", "kayak", "pesca", "navegacion", "arriendo"] },
  { clave: "supermercados", titulo: "Compras", emoji: "🛒", sinonimos: ["supermercado", "almacen", "minimarket", "compras", "botilleria", "farmacia"] },
  { clave: "cafeteria", titulo: "Café y pastelería", emoji: "☕", sinonimos: ["cafe", "cafeteria", "pasteleria", "postre", "postres", "reposteria"] },
  { clave: "artesania", titulo: "Artesanía y souvenirs", emoji: "🎁", sinonimos: ["artesania", "souvenir", "souvenirs", "recuerdo", "recuerdos", "regalo", "regalos", "manualidades"] },
  { clave: "arriendo", titulo: "Arriendo de vehículos y equipos", emoji: "🚲", sinonimos: ["arriendo", "arrendar", "alquiler", "bicicleta", "bicicletas", "equipos"] },
  { clave: "transporte", titulo: "Cómo llegar", emoji: "🚌", sinonimos: ["bus", "transporte", "barcaza", "ferry", "taxi", "transfer", "llegar"] },
  { clave: "otros", titulo: "Otros servicios", emoji: "🏪", sinonimos: ["servicio", "mecanico", "lavanderia", "bencina", "combustible"] },
];

export const nombreCategoria = (clave: string) =>
  CATEGORIAS.find((c) => c.clave === clave)?.titulo ?? clave;

/** Ruta a la ficha de cada tipo de lugar (las fichas ya existían). */
export function rutaLugar(l: Pick<Lugar, "tipo" | "id">) {
  switch (l.tipo) {
    case "comercio": return `/comercio/${l.id}`;
    case "experiencia": return `/experiencia/${l.id}`;
    case "servicio": return `/servicio-turistico/${l.id}`;
    case "transporte": return `/transporte/${l.id}`;
  }
}

/** Minúsculas y sin tildes, para que "cabaña" y "cabana" coincidan. */
export function normalizar(s: string | null | undefined) {
  return (s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();
}

/** Quita una "s" final simple para que "hamburguesas" encuentre "hamburguesa". */
const raiz = (palabra: string) => (palabra.length > 4 && palabra.endsWith("s") ? palabra.slice(0, -1) : palabra);

function textoBuscable(l: Lugar) {
  return normalizar(
    [l.nombre, l.descripcion, l.slogan, l.direccion, nombreCategoria(l.categoria), ...l.carta, ...l.etiquetas].join(" "),
  );
}

/** Categoría a la que apunta la búsqueda ("donde dormir" → hospedaje), si alguna. */
export function categoriaDeBusqueda(q: string): string | null {
  const nq = normalizar(q);
  if (!nq) return null;
  for (const c of CATEGORIAS) {
    if (normalizar(c.titulo) === nq || c.sinonimos.some((s) => nq === s || nq.split(/\s+/).includes(s))) return c.clave;
  }
  return null;
}

export interface Resultado extends Lugar {
  /** Plato de la carta que coincidió, para mostrar "Tiene: Hamburguesa doble". */
  coincidenciaCarta?: string;
  puntaje: number;
}

export function buscar(lugares: Lugar[], q: string, categoria?: string | null): Resultado[] {
  const palabras = normalizar(q).split(/\s+/).filter((p) => p.length > 1).map(raiz);
  const catBuscada = categoriaDeBusqueda(q);

  const resultados: Resultado[] = [];
  for (const l of lugares) {
    if (categoria && !perteneceA(l, categoria)) continue;

    if (palabras.length === 0) {
      resultados.push({ ...l, puntaje: 0 });
      continue;
    }

    const texto = textoBuscable(l);
    const nombre = normalizar(l.nombre);
    let puntaje = 0;
    let todas = true;
    for (const p of palabras) {
      if (nombre.includes(p)) puntaje += 10;
      else if (texto.includes(p)) puntaje += 4;
      else todas = false;
    }
    // Si escribe "donde comer", vale con que el lugar sea de esa categoría.
    if (catBuscada && perteneceA(l, catBuscada)) {
      puntaje += 6;
      todas = true;
    }
    if (!todas || puntaje === 0) continue;

    const plato = l.carta.find((c) => palabras.some((p) => normalizar(c).includes(p)));
    resultados.push({ ...l, puntaje, coincidenciaCarta: plato && !nombre.includes(normalizar(plato)) ? plato : undefined });
  }

  return resultados.sort(
    (a, b) => b.puntaje - a.puntaje || (b.promedio ?? 0) - (a.promedio ?? 0) || b.totalResenas - a.totalResenas,
  );
}

export function perteneceA(l: Lugar, categoria: string) {
  if (categoria === "experiencias") return l.tipo === "experiencia";
  if (categoria === "servicios") return l.tipo === "servicio";
  if (categoria === "transporte") return l.tipo === "transporte";
  return l.tipo === "comercio" && l.categoria === categoria;
}

/** Sugerencias rápidas bajo el buscador. */
export const SUGERENCIAS = ["Hamburguesas", "Café", "Cabañas", "Mariscos", "Kayak", "Pizza"];

function promedios(filas: { id_ref: string; calificacion: number }[]) {
  const m = new Map<string, { suma: number; n: number }>();
  for (const f of filas) {
    const a = m.get(f.id_ref) ?? { suma: 0, n: 0 };
    a.suma += f.calificacion;
    a.n += 1;
    m.set(f.id_ref, a);
  }
  return m;
}

async function cargarDirectorio(): Promise<{ lugares: Lugar[]; demo: boolean }> {
  try {
    const [comercios, carta, resCom, experiencias, resExp, servicios, resSer, transporte] = await Promise.all([
      supabase.from("comercios").select("*"),
      supabase.from("comercio_menu_items").select("comercio_id,nombre,categoria_menu"),
      // La política de la base solo devuelve reseñas aprobadas al público.
      supabase.from("comercio_comentarios").select("comercio_id,calificacion"),
      supabase.from("experiencias").select("*"),
      supabase.from("experiencia_comentarios").select("experiencia_id,calificacion"),
      supabase.from("servicios_turisticos").select("*"),
      supabase.from("servicio_turistico_comentarios").select("servicio_id,calificacion"),
      supabase.from("transporte").select("*"),
    ]);
    if (comercios.error) throw comercios.error;

    const cartaPorLocal = new Map<string, string[]>();
    for (const item of carta.data ?? []) {
      const lista = cartaPorLocal.get(item.comercio_id) ?? [];
      lista.push(item.nombre);
      if (item.categoria_menu) lista.push(item.categoria_menu);
      cartaPorLocal.set(item.comercio_id, lista);
    }
    const pCom = promedios((resCom.data ?? []).map((r) => ({ id_ref: r.comercio_id, calificacion: r.calificacion })));
    const pExp = promedios((resExp.data ?? []).map((r) => ({ id_ref: r.experiencia_id, calificacion: r.calificacion })));
    const pSer = promedios((resSer.data ?? []).map((r) => ({ id_ref: r.servicio_id, calificacion: r.calificacion })));
    const rating = (m: ReturnType<typeof promedios>, id: string) => {
      const r = m.get(id);
      return { promedio: r ? r.suma / r.n : null, totalResenas: r?.n ?? 0 };
    };

    const lugares: Lugar[] = [
      ...(comercios.data ?? []).map((c): Lugar => ({
        id: c.id, tipo: "comercio", nombre: c.nombre, categoria: c.categoria, descripcion: c.descripcion,
        slogan: c.slogan, foto_url: c.foto_url, direccion: c.direccion, horario: c.horario,
        telefono: c.telefono, whatsapp: c.whatsapp, carta: cartaPorLocal.get(c.id) ?? [],
        etiquetas: c.amenidades ?? [], ...rating(pCom, c.id),
      })),
      ...(experiencias.data ?? []).map((e): Lugar => ({
        id: e.id, tipo: "experiencia", nombre: e.nombre, categoria: e.categoria, descripcion: e.descripcion,
        foto_url: e.foto_url, direccion: e.direccion, telefono: e.telefono, whatsapp: e.whatsapp,
        carta: [], etiquetas: [e.categoria, e.dificultad, e.duracion].filter(Boolean) as string[], ...rating(pExp, e.id),
      })),
      ...(servicios.data ?? []).map((s): Lugar => ({
        id: s.id, tipo: "servicio", nombre: s.nombre, categoria: s.tipo_servicio, descripcion: s.descripcion,
        foto_url: s.foto_url, direccion: s.direccion, horario: s.horario, telefono: s.telefono, whatsapp: s.whatsapp,
        carta: [], etiquetas: [s.tipo_servicio], ...rating(pSer, s.id),
      })),
      ...(transporte.data ?? []).map((t): Lugar => ({
        id: t.id, tipo: "transporte", nombre: t.nombre, categoria: "transporte", descripcion: t.descripcion,
        foto_url: t.foto_url, direccion: null, telefono: t.telefono, whatsapp: t.whatsapp,
        carta: [], etiquetas: [], promedio: null, totalResenas: 0,
      })),
    ];
    return { lugares, demo: false };
  } catch (err) {
    // Solo en desarrollo: si la base no responde, mostrar datos de ejemplo para poder ver el diseño.
    if (import.meta.env.DEV) {
      console.warn("Directorio: base de datos no disponible, usando datos de ejemplo.", err);
      return { lugares: DEMO_DIRECTORIO, demo: true };
    }
    throw err;
  }
}

export function useDirectorio() {
  return useQuery({ queryKey: ["directorio"], queryFn: cargarDirectorio, staleTime: 5 * 60 * 1000, retry: 1 });
}
