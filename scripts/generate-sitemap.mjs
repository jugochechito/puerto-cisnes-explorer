// Regenera public/sitemap.xml con las rutas estáticas y cada negocio/experiencia publicados.
// Uso: node --env-file=.env scripts/generate-sitemap.mjs
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const SITE_URL = "https://puertocisnes.cl";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error("Faltan VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY. Ejecuta con: node --env-file=.env scripts/generate-sitemap.mjs");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const RUTAS_ESTATICAS = [
  { loc: "/", changefreq: "daily", priority: "1.0" },
  { loc: "/buscar", changefreq: "daily", priority: "0.9" },
  { loc: "/galeria", changefreq: "weekly", priority: "0.6" },
  { loc: "/para-negocios", changefreq: "monthly", priority: "0.6" },
  { loc: "/privacidad", changefreq: "yearly", priority: "0.2" },
  { loc: "/terminos", changefreq: "yearly", priority: "0.2" },
];

async function listado(tabla, ruta) {
  const { data, error } = await supabase.from(tabla).select("id, created_at");
  if (error) {
    console.error(`No se pudo leer ${tabla}:`, error.message);
    return [];
  }
  return (data ?? []).map((r) => ({ loc: `${ruta}/${r.id}`, lastmod: r.created_at, changefreq: "weekly", priority: "0.8" }));
}

const [comercios, transporte, servicios, experiencias] = await Promise.all([
  listado("comercios", "/comercio"),
  listado("transporte", "/transporte"),
  listado("servicios_turisticos", "/servicio-turistico"),
  listado("experiencias", "/experiencia"),
]);

const urls = [...RUTAS_ESTATICAS, ...comercios, ...transporte, ...servicios, ...experiencias];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${SITE_URL}${u.loc}</loc>
${u.lastmod ? `    <lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>\n` : ""}    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;

writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml generado con ${urls.length} URLs (${RUTAS_ESTATICAS.length} estáticas + ${urls.length - RUTAS_ESTATICAS.length} negocios/experiencias).`);
