import { useState, useEffect } from "react";
import Resenas from "@/components/turismo/Resenas";
import { useParams, Link } from "react-router-dom";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Phone, MessageCircle, Clock, Activity, MapPin,
  Star, ChevronLeft, ChevronRight, X, Camera,
} from "lucide-react";
import Seo, { JsonLd, SITE_URL, negocioJsonLd } from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

const difficultyColors: Record<string, string> = {
  facil: "bg-primary/20 text-primary",
  moderado: "bg-accent/20 text-accent-foreground",
  dificil: "bg-destructive/20 text-destructive",
};

const difficultyLabels: Record<string, string> = {
  facil: "Fácil",
  moderado: "Moderado",
  dificil: "Difícil",
};

export default function ExperienciaDetalle() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [theme] = useGlassTheme();

  // Comment form

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      const [expRes, imgRes, comRes] = await Promise.all([
        supabase.from("experiencias").select("*").eq("id", id).single(),
        supabase.from("experiencia_imagenes").select("*").eq("experiencia_id", id).order("orden"),
        supabase.from("experiencia_comentarios").select("*").eq("experiencia_id", id).order("created_at", { ascending: false }),
      ]);
      setItem(expRes.data);
      setImages(imgRes.data || []);
      setComments(comRes.data || []);
      setLoading(false);
    };
    load();
  }, [id]);


  // Collect approved comment images for community gallery
  const communityImages = comments
    .filter((c) => c.imagenes && c.imagenes.length > 0)
    .flatMap((c) =>
      (c.imagenes as string[]).map((url, i) => ({
        foto_url: url,
        id: `comment-${c.id}-${i}`,
        autor: c.nombre_usuario,
      }))
    );

  const allImages = [
    ...(item?.foto_url ? [{ foto_url: item.foto_url, id: "hero" }] : []),
    ...images,
    ...communityImages,
  ];

  const avgRating = comments.length > 0
    ? (comments.reduce((s, c) => s + c.calificacion, 0) / comments.length).toFixed(1)
    : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Cargando...</div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Lugar no encontrado</p>
        <Link to="/" className="text-primary underline">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
      <Encabezado conBuscador={false} />
      <Seo
        title={item.nombre}
        description={item.descripcion || `${item.nombre} — qué hacer en Puerto Cisnes, Patagonia chilena.`}
        path={`/experiencia/${item.id}`}
        image={item.foto_url}
      />
      <JsonLd
        data={negocioJsonLd({
          tipo: "TouristAttraction",
          nombre: item.nombre,
          descripcion: item.descripcion,
          url: `${SITE_URL}/experiencia/${item.id}`,
          imagen: item.foto_url,
          telefono: item.telefono || item.whatsapp,
          direccion: item.direccion,
          promedio: avgRating ? Number(avgRating) : null,
          totalResenas: comments.length,
        })}
      />
      {/* Hero */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <img
          src={item.foto_url || "/placeholder.svg"}
          alt={item.nombre}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 60%, hsl(var(--background)) 100%)" }}
        />
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="container-narrow">
            <div className="flex flex-wrap gap-2 mb-3">
              {item.dificultad && (
                <span className="text-xs px-3 py-1.5 rounded-full font-medium bg-white/95 text-primary shadow-sm">
                  <Activity className="w-3 h-3 inline mr-1" />
                  {difficultyLabels[item.dificultad] || item.dificultad}
                </span>
              )}
              {item.duracion && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-white/95 text-foreground font-medium shadow-sm">
                  <Clock className="w-3 h-3 inline mr-1" />
                  {item.duracion}
                </span>
              )}
              {avgRating && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-white/95 text-accent font-medium shadow-sm">
                  <Star className="w-3 h-3 inline mr-1 fill-current" />
                  {avgRating} ({comments.length})
                </span>
              )}
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-heading text-3xl md:text-5xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]"
            >
              {item.nombre}
            </motion.h1>
            {item.direccion && (
              <p className="text-white/90 mt-2 flex items-center gap-1 text-sm drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                <MapPin className="w-4 h-4" /> {item.direccion}
              </p>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 container-narrow section-padding">
        {/* Description */}
        {item.descripcion && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">Sobre este lugar</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-base">
              {item.descripcion}
            </p>
          </motion.section>
        )}

        {/* Contact */}
        {(item.telefono || item.whatsapp) && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">Contacto</h2>
            <div className="flex flex-wrap gap-3">
              {item.telefono && (
                <a
                  href={`tel:${item.telefono}`}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  <Phone className="w-4 h-4" /> {item.telefono}
                </a>
              )}
              {item.whatsapp && (
                <a
                  href={`https://wa.me/${encodeURIComponent(item.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-forest text-primary-foreground px-5 py-3 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
              )}
            </div>
          </motion.section>
        )}

        {/* Gallery */}
        {allImages.length > 1 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">
              <Camera className="w-5 h-5 inline mr-2" />
              Galería
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {allImages.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setLightboxIdx(idx)}
                  className="aspect-[4/3] rounded-lg overflow-hidden group relative"
                >
                  <img
                    src={img.foto_url}
                    alt={`${item.nombre} — foto ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-colors" />
                </button>
              ))}
            </div>
          </motion.section>
        )}

        {/* Map */}
        {item.mapa_iframe && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">
              <MapPin className="w-5 h-5 inline mr-2" />
              Ubicación
            </h2>
            <div
              className="rounded-lg overflow-hidden border border-border h-[300px] md:h-[400px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: item.mapa_iframe }}
            />
          </motion.section>
        )}

        {/* Community photo gallery */}
        {communityImages.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-2">
              <Camera className="w-5 h-5 inline mr-2" />
              Fotos de la comunidad
            </h2>
            <p className="text-sm text-muted-foreground mb-4">
              Fotos compartidas por visitantes
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {communityImages.map((img, idx) => {
                const globalIdx = allImages.findIndex((a) => a.id === img.id);
                return (
                  <button
                    key={img.id}
                    onClick={() => setLightboxIdx(globalIdx)}
                    className="aspect-square rounded-xl overflow-hidden group relative border border-border"
                  >
                    <img
                      src={img.foto_url}
                      alt={`Foto de ${item.nombre} compartida por ${img.autor}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                      <span className="text-xs font-medium text-foreground truncate">
                        📷 {img.autor}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Comments */}
        <Resenas
          tipo="experiencia"
          idLugar={id!}
          nombreLugar={item.nombre}
          resenas={comments}
          onAbrirImagen={(url) => setLightboxIdx(Math.max(0, allImages.findIndex((img: any) => img.foto_url === url)))}
        />
      </main>

      <PieDePagina />

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 flex items-center justify-center"
            onClick={() => setLightboxIdx(null)}
          >
            <button
              onClick={() => setLightboxIdx(null)}
              className="absolute top-4 right-4 p-2 bg-card rounded-full z-10"
            >
              <X className="w-5 h-5" />
            </button>
            {lightboxIdx > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx - 1); }}
                className="absolute left-4 p-2 bg-card rounded-full z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {lightboxIdx < allImages.length - 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx + 1); }}
                className="absolute right-4 p-2 bg-card rounded-full z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            <img
              src={allImages[lightboxIdx].foto_url}
              alt={item.nombre}
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
