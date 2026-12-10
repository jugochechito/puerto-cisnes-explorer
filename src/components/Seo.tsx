import type { ReactNode } from "react";
import { Helmet } from "react-helmet-async";

export const SITE_NAME = "Puerto Cisnes Turismo";
export const SITE_URL = "https://puertocisnes.cl";
export const DEFAULT_IMAGE = "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/99e620c6-b398-464f-9a8d-767f110aa256";

interface SeoProps {
  title: string;
  description: string;
  /** Ruta relativa, ej: "/buscar". */
  path?: string;
  image?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
  children?: ReactNode;
}

/** Título, descripción, canonical y Open Graph/Twitter para una página. Un <Seo> por página basta: react-helmet-async fusiona con el de index.html. */
export default function Seo({ title, description, path = "", image, noindex, type = "website", children }: SeoProps) {
  const tituloCompleto = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${path}`;
  const img = image || DEFAULT_IMAGE;
  return (
    <Helmet>
      <title>{tituloCompleto}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={tituloCompleto} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={img} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={tituloCompleto} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={img} />
      {children}
    </Helmet>
  );
}

/** Tipo de schema.org más cercano para cada categoría de comercio, para los datos estructurados LocalBusiness. */
const TIPOS_SCHEMA_COMERCIO: Record<string, string> = {
  restaurantes: "Restaurant",
  cafeteria: "CafeOrCoffeeShop",
  hospedaje: "LodgingBusiness",
  supermercados: "GroceryStore",
  artesania: "Store",
  arriendo: "Store",
  otros: "LocalBusiness",
};
export function tipoSchemaComercio(categoria: string) {
  return TIPOS_SCHEMA_COMERCIO[categoria] ?? "LocalBusiness";
}

/** Datos estructurados LocalBusiness comunes a comercios, transporte y servicios turísticos. */
export function negocioJsonLd({
  tipo, nombre, descripcion, url, imagen, telefono, direccion, instagram, facebook, sitioWeb, promedio, totalResenas,
}: {
  tipo: string;
  nombre: string;
  descripcion?: string | null;
  url: string;
  imagen?: string | null;
  telefono?: string | null;
  direccion?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  sitioWeb?: string | null;
  promedio?: number | null;
  totalResenas?: number;
}) {
  const sameAs = [sitioWeb, instagram, facebook]
    .filter(Boolean)
    .map((v) => (v!.startsWith("http") ? v! : `https://${v}`));
  return {
    "@context": "https://schema.org",
    "@type": tipo,
    name: nombre,
    description: descripcion || undefined,
    url,
    image: imagen || undefined,
    telephone: telefono || undefined,
    address: direccion ? { "@type": "PostalAddress", streetAddress: direccion, addressLocality: "Puerto Cisnes", addressRegion: "Aysén", addressCountry: "CL" } : undefined,
    sameAs: sameAs.length > 0 ? sameAs : undefined,
    aggregateRating: promedio && totalResenas
      ? { "@type": "AggregateRating", ratingValue: promedio.toFixed(1), reviewCount: totalResenas }
      : undefined,
  };
}

/** Inserta uno o más bloques JSON-LD (schema.org) en <head>, para datos estructurados. */
export function JsonLd({ data }: { data: object | object[] }) {
  const bloques = Array.isArray(data) ? data : [data];
  return (
    <Helmet>
      {bloques.map((d, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(d)}</script>
      ))}
    </Helmet>
  );
}
