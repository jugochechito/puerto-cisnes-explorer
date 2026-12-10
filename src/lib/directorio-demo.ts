import type { Lugar } from "./directorio";

/**
 * Datos de EJEMPLO (inventados) para ver el diseño en desarrollo cuando la
 * base de datos no responde. Nunca se usan en producción (ver useDirectorio).
 */
const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=60`;

const base = { slogan: null, horario: null, telefono: null, whatsapp: null, etiquetas: [] as string[], carta: [] as string[] };

export const DEMO_DIRECTORIO: Lugar[] = [
  { ...base, id: "demo-1", tipo: "comercio", nombre: "Fogón del Fiordo (ejemplo)", categoria: "restaurantes",
    descripcion: "Cocina patagónica casera con vista a la bahía. Mariscos frescos y cordero.",
    foto_url: u("photo-1414235077428-338989a2e8c0"), direccion: "Costanera 120", horario: "12:00 – 22:00",
    carta: ["Paila marina", "Cordero al palo", "Mariscos", "Merluza austral"], promedio: 4.7, totalResenas: 23 },
  { ...base, id: "demo-2", tipo: "comercio", nombre: "Burger Austral (ejemplo)", categoria: "restaurantes",
    descripcion: "Hamburguesas artesanales y papas caseras. Ideal para el final del día.",
    foto_url: u("photo-1568901346375-23c9450c58cd"), direccion: "Av. Arturo Prat 45", horario: "13:00 – 23:00",
    carta: ["Hamburguesa clásica", "Hamburguesa doble", "Papas fritas", "Sándwich"], promedio: 4.4, totalResenas: 11 },
  { ...base, id: "demo-3", tipo: "comercio", nombre: "Café Cisne Negro (ejemplo)", categoria: "restaurantes",
    descripcion: "Café de grano, kuchen de murta y pizzas a la piedra.",
    foto_url: u("photo-1501339847302-ac426a4a7cbb"), direccion: "Plaza de Armas", horario: "09:00 – 20:00",
    carta: ["Café", "Kuchen", "Pizza", "Té"], promedio: 4.8, totalResenas: 31 },
  { ...base, id: "demo-4", tipo: "comercio", nombre: "Cabañas Los Coigües (ejemplo)", categoria: "hospedaje",
    descripcion: "Cabañas para 2 a 6 personas con tinaja caliente y estacionamiento.",
    foto_url: u("photo-1449158743715-0a90ebb6d2d8"), direccion: "Camino a Piedra del Gato km 2",
    etiquetas: ["Wifi", "Estacionamiento", "Tinaja"], promedio: 4.6, totalResenas: 18 },
  { ...base, id: "demo-5", tipo: "comercio", nombre: "Hostal Bahía (ejemplo)", categoria: "hospedaje",
    descripcion: "Habitaciones cómodas en el centro, desayuno incluido.",
    foto_url: u("photo-1505693416388-ac5ce068fe85"), direccion: "Calle Gabriela Mistral 80",
    etiquetas: ["Desayuno", "Wifi"], promedio: 4.2, totalResenas: 9 },
  { ...base, id: "demo-6", tipo: "comercio", nombre: "Minimarket El Puerto (ejemplo)", categoria: "supermercados",
    descripcion: "Abarrotes, frutas, verduras y artículos de camping.", foto_url: null, direccion: "Av. Arturo Prat 210",
    horario: "08:30 – 21:30", promedio: null, totalResenas: 0 },
  { ...base, id: "demo-7", tipo: "experiencia", nombre: "Sendero Piedra del Gato (ejemplo)", categoria: "trekking",
    descripcion: "Caminata corta por bosque nativo hasta un mirador sobre el canal Puyuhuapi.",
    foto_url: u("photo-1551632811-561732d1e306"), direccion: "A 5 km del centro",
    etiquetas: ["Fácil", "2 horas", "Mirador"], promedio: 4.9, totalResenas: 14 },
  { ...base, id: "demo-8", tipo: "servicio", nombre: "Kayak Fiordos (ejemplo)", categoria: "Kayak",
    descripcion: "Salidas guiadas en kayak por la bahía para ver cisnes de cuello negro y toninas.",
    foto_url: u("photo-1472745942893-4b9f730c7668"), direccion: "Muelle municipal",
    etiquetas: ["Kayak", "Tour"], promedio: 5, totalResenas: 7 },
  { ...base, id: "demo-9", tipo: "transporte", nombre: "Buses Carretera Austral (ejemplo)", categoria: "transporte",
    descripcion: "Salidas diarias a Coyhaique y Puerto Aysén.", foto_url: null, direccion: null,
    promedio: null, totalResenas: 0 },
];

/* ---------- Ficha completa de ejemplo (página de cada local) ---------- */

const PRECIOS: Record<string, string> = {
  "Paila marina": "$12.900", "Cordero al palo": "$16.500", "Mariscos": "$14.900", "Merluza austral": "$11.900",
  "Hamburguesa clásica": "$7.900", "Hamburguesa doble": "$9.900", "Papas fritas": "$3.500", "Sándwich": "$6.500",
  "Café": "$2.500", "Kuchen": "$3.200", "Pizza": "$10.900", "Té": "$1.800",
};
const SECCION: Record<string, string> = {
  "Paila marina": "Del mar", "Mariscos": "Del mar", "Merluza austral": "Del mar", "Cordero al palo": "De la tierra",
  "Hamburguesa clásica": "Hamburguesas", "Hamburguesa doble": "Hamburguesas", "Papas fritas": "Para acompañar",
  "Sándwich": "Sándwiches", "Café": "Cafetería", "Té": "Cafetería", "Kuchen": "Dulces", "Pizza": "Pizzas",
};
const GALERIA_EXTRA = [
  "photo-1517248135467-4c7edcad34c4", "photo-1559339352-11d035aa65de",
  "photo-1555396273-367ea4eb4db5", "photo-1504674900247-0877df9cc836",
];
const RESENAS_DEMO = [
  { nombre: "Camila R.", estrellas: 5, texto: "Muy buena atención y la comida exquisita. Volveríamos sin pensarlo.", dias: 4 },
  { nombre: "Jorge M.", estrellas: 4, texto: "Rico y abundante. Un poco de espera en la hora punta, pero valió la pena.", dias: 12 },
  { nombre: "Anne (Francia)", estrellas: 5, texto: "Lovely place with a view of the bay. Highly recommended!", dias: 30 },
];

/** Arma todo lo que muestra la ficha de un local de ejemplo, o null si el id no es de ejemplo. */
export function demoFicha(id: string) {
  const l = DEMO_DIRECTORIO.find((x) => x.id === id && x.tipo === "comercio");
  if (!l) return null;
  const hace = (dias: number) => new Date(Date.now() - dias * 86_400_000).toISOString();
  return {
    comercio: {
      id: l.id, nombre: l.nombre, categoria: l.categoria, descripcion:
        `${l.descripcion}\n\nEste es un texto de ejemplo: aquí el dueño cuenta su historia, qué lo hace especial y cualquier dato útil para el turista (si acepta tarjetas, si tiene opciones vegetarianas, si hace falta reservar, etc.).`,
      slogan: l.categoria === "restaurantes" ? "Sabores de la Patagonia" : "Tu hogar en Puerto Cisnes",
      foto_url: l.foto_url, direccion: l.direccion, horario: l.horario ?? "Lunes a domingo, 10:00 – 20:00",
      telefono: "+56 9 0000 0000", whatsapp: "+56900000000", amenidades: l.etiquetas, mapa_iframe: null,
    },
    imagenes: GALERIA_EXTRA.map((foto, i) => ({ id: `${id}-img-${i}`, foto_url: u(foto), orden: i })),
    menu: l.carta.map((nombre, i) => ({
      id: `${id}-menu-${i}`, nombre, precio: PRECIOS[nombre] ?? null, categoria_menu: SECCION[nombre] ?? null,
      descripcion: i === 0 ? "Plato de ejemplo con su descripción opcional." : null,
    })),
    resenas: l.totalResenas === 0 ? [] : RESENAS_DEMO.map((r, i) => ({
      id: `${id}-res-${i}`, nombre_usuario: r.nombre, comentario: r.texto, calificacion: r.estrellas,
      created_at: hace(r.dias), imagenes: i === 0 && l.foto_url ? [l.foto_url] : null,
    })),
  };
}
