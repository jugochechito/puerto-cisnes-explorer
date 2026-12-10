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
