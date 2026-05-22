import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Phone, MessageCircle, Clock, Activity, MapPin,
  Star, Send, ChevronLeft, ChevronRight, X, Camera,
} from "lucide-react";
import MultiImageUploader from "@/components/MultiImageUploader";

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

  // Comment form
  const [nombre, setNombre] = useState("");
  const [comentario, setComentario] = useState("");
  const [calificacion, setCalificacion] = useState(5);
  const [hoverStar, setHoverStar] = useState(0);
  const [commentImages, setCommentImages] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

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

  const submitComment = async () => {
    if (!nombre.trim() || !comentario.trim()) return;
    setSending(true);
    await supabase.from("experiencia_comentarios").insert({
      experiencia_id: id!,
      nombre_usuario: nombre.trim(),
      comentario: comentario.trim(),
      calificacion,
      imagenes: commentImages,
    } as any);
    setSending(false);
    setSent(true);
    setNombre("");
    setComentario("");
    setCalificacion(5);
    setCommentImages([]);
  };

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
    <div className="theme-cream min-h-screen bg-[#cdd0b8]">
      {/* Hero */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <img
          src={item.foto_url || "/placeholder.svg"}
          alt={item.nombre}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 60%, #cdd0b8 100%)" }}
        />
        <div className="absolute top-6 left-6 z-20">
          <BackButton />
        </div>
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

      <div className="container-narrow section-padding">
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
                    alt=""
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
                      alt=""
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
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <h2 className="font-heading text-2xl font-semibold mb-6">
            Comentarios {comments.length > 0 && `(${comments.length})`}
          </h2>

          {/* Comment form */}
          <div className="bg-card border border-border rounded-xl p-5 mb-8">
            <h3 className="font-medium text-sm mb-4">Deja tu opinión</h3>
            {sent ? (
              <div className="text-center py-6">
                <div className="text-2xl mb-2">✨</div>
                <p className="text-sm text-muted-foreground">
                  ¡Gracias por tu comentario! Será visible una vez aprobado por el administrador.
                </p>
                <button
                  onClick={() => setSent(false)}
                  className="text-primary text-sm mt-3 underline"
                >
                  Escribir otro
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Stars */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Calificación</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseEnter={() => setHoverStar(s)}
                        onMouseLeave={() => setHoverStar(0)}
                        onClick={() => setCalificacion(s)}
                        className="p-0.5"
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            s <= (hoverStar || calificacion)
                              ? "text-accent fill-accent"
                              : "text-muted-foreground"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  maxLength={100}
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm"
                />
                <textarea
                  placeholder="Escribe tu comentario..."
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm resize-none"
                />
                <MultiImageUploader
                  maxImages={4}
                  folder="comentarios"
                  images={commentImages}
                  onChange={setCommentImages}
                  disabled={sending}
                />
                <button
                  onClick={submitComment}
                  disabled={sending || !nombre.trim() || !comentario.trim()}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                  <Send className="w-4 h-4" />
                  {sending ? "Enviando..." : "Enviar comentario"}
                </button>
              </div>
            )}
          </div>

          {/* Comments list */}
          {comments.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">
              Sé el primero en dejar un comentario sobre este lugar.
            </p>
          ) : (
            <div className="space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{c.nombre_usuario}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(c.created_at).toLocaleDateString("es-CL")}
                    </span>
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= c.calificacion ? "text-accent fill-accent" : "text-muted"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{c.comentario}</p>
                  {c.imagenes && c.imagenes.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {c.imagenes.map((imgUrl: string, imgIdx: number) => {
                        const globalIdx = allImages.findIndex(
                          (a) => a.id === `comment-${c.id}-${imgIdx}`
                        );
                        return (
                          <button
                            key={imgIdx}
                            onClick={() => setLightboxIdx(globalIdx >= 0 ? globalIdx : null)}
                            className="w-20 h-20 rounded-lg overflow-hidden border border-border group"
                          >
                            <img src={imgUrl} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.section>
      </div>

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
              alt=""
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
