import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/BackButton";
import MultiImageUploader from "@/components/MultiImageUploader";
import {
  Phone, MessageCircle, MapPin, Clock, X, ChevronLeft, ChevronRight,
  Wifi, Tv, Flame, UtensilsCrossed, Car, Dog, Sunrise, TreePine,
  Bath, BedDouble, Shirt, Coffee, Star, Send, Camera,
} from "lucide-react";

type ComercioComment = {
  id: string;
  nombre_usuario: string;
  comentario: string;
  calificacion: number;
  created_at: string;
  imagenes: string[] | null;
};

type DisplayImage = {
  id: string;
  foto_url: string;
  autor?: string;
};

export default function ComercioDetalle() {
  const { id } = useParams();
  const [comercio, setComercio] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [cartaImages, setCartaImages] = useState<string[]>([]);
  const [comments, setComments] = useState<ComercioComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [cartaLightbox, setCartaLightbox] = useState<number | null>(null);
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
      const [comercioRes, imageRes, commentRes] = await Promise.all([
        supabase.from("comercios").select("*").eq("id", id).single(),
        supabase.from("comercio_imagenes").select("*").eq("comercio_id", id).order("orden"),
        supabase.from("comercio_comentarios" as any).select("*").eq("comercio_id", id).order("created_at", { ascending: false }),
      ]);

      setComercio(comercioRes.data);
      const allImgs = imageRes.data || [];
      setCartaImages(
        allImgs
          .filter((img: any) => (img.orden ?? 0) < 0)
          .sort((a: any, b: any) => (a.orden ?? 0) - (b.orden ?? 0))
          .map((img: any) => img.foto_url)
      );
      setImages(allImgs.filter((img: any) => (img.orden ?? 0) >= 0));
      setComments((commentRes as any).data || []);
      setLoading(false);
    };

    load();
  }, [id]);

  const submitComment = async () => {
    if (!id || !nombre.trim() || !comentario.trim()) return;
    setSending(true);
    await supabase.from("comercio_comentarios" as any).insert({
      comercio_id: id,
      nombre_usuario: nombre.trim(),
      comentario: comentario.trim(),
      calificacion,
      imagenes: commentImages,
    });
    setSending(false);
    setSent(true);
    setNombre("");
    setComentario("");
    setCalificacion(5);
    setCommentImages([]);
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!comercio) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">No encontrado</div>;

  const heroImage = comercio.foto_url || images[0]?.foto_url;

  const communityImages: DisplayImage[] = comments
    .filter((c) => c.imagenes && c.imagenes.length > 0)
    .flatMap((c) =>
      (c.imagenes || []).map((url, index) => ({
        id: `comment-${c.id}-${index}`,
        foto_url: url,
        autor: c.nombre_usuario,
      }))
    );

  const allImages: DisplayImage[] = [
    ...(comercio.foto_url ? [{ id: "hero", foto_url: comercio.foto_url }] : []),
    ...images.map((img: any, index: number) => ({ id: img.id || `gallery-${index}`, foto_url: img.foto_url })),
    ...communityImages,
  ];

  const avgRating = comments.length > 0
    ? (comments.reduce((sum, current) => sum + current.calificacion, 0) / comments.length).toFixed(1)
    : null;

  return (
    <div className="theme-cream min-h-screen bg-[#cdd0b8]">
      <div className="relative h-[45vh] md:h-[55vh] overflow-hidden">
        {heroImage ? (
          <img src={heroImage} alt={comercio.nombre} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-muted/20 flex items-center justify-center text-muted-foreground/20 text-[8rem] font-heading">
            🍽
          </div>
        )}
        <div
          className="absolute inset-0"
          style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.55) 60%, #cdd0b8 100%)" }}
        />

        <div className="absolute top-6 left-6 z-20">
          <BackButton />
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 md:p-10 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {comercio.slogan && (
              <p className="text-white/95 text-sm italic mb-2 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                "{comercio.slogan}"
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {comercio.categoria && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-white/95 text-primary font-medium capitalize shadow-sm">
                  {comercio.categoria === "hospedaje" ? "Cabañas / Hospedaje" : comercio.categoria}
                </span>
              )}
              {avgRating && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-white/95 text-accent font-medium shadow-sm">
                  <Star className="w-3 h-3 inline mr-1 fill-current" />
                  {avgRating} ({comments.length})
                </span>
              )}
            </div>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              {comercio.nombre}
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-4 py-6 border-b border-border"
        >
          {comercio.direccion && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 text-accent" /> {comercio.direccion}
            </span>
          )}
          {comercio.horario && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4 text-accent" /> {comercio.horario}
            </span>
          )}
          {comercio.telefono && (
            <a href={`tel:${comercio.telefono}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Phone className="w-4 h-4 text-accent" /> {comercio.telefono}
            </a>
          )}
          {comercio.whatsapp && (
            <a
              href={`https://wa.me/${encodeURIComponent(comercio.whatsapp)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-accent" /> WhatsApp
            </a>
          )}
        </motion.div>

        {comercio.descripcion && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="py-8">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-3">Sobre nosotros</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line">{comercio.descripcion}</p>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="flex flex-wrap gap-3 pb-8">
          {comercio.whatsapp && (
            <a
              href={`https://wa.me/${encodeURIComponent(comercio.whatsapp)}?text=${encodeURIComponent("Hola, me gustaría hacer una reserva")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <MessageCircle className="w-4 h-4" /> Reservar por WhatsApp
            </a>
          )}
          {comercio.telefono && (
            <a
              href={`tel:${comercio.telefono}`}
              className="inline-flex items-center gap-2 border border-border text-foreground px-6 py-3 rounded-full text-sm font-medium hover:bg-muted/50 transition-colors"
            >
              <Phone className="w-4 h-4" /> Llamar
            </a>
          )}
        </motion.div>

        {comercio.amenidades && comercio.amenidades.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }} className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Servicios</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {comercio.amenidades.map((a: string) => {
                const icons: Record<string, any> = {
                  WiFi: Wifi,
                  TV: Tv,
                  Calefacción: Flame,
                  "Cocina equipada": UtensilsCrossed,
                  Estacionamiento: Car,
                  "Mascotas permitidas": Dog,
                  "Vista al mar": Sunrise,
                  Jardín: TreePine,
                  Tinaja: Bath,
                  "Ropa de cama": BedDouble,
                  Lavadora: Shirt,
                  "Desayuno incluido": Coffee,
                };
                const Icon = icons[a];
                return (
                  <div key={a} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card/30">
                    {Icon ? <Icon className="w-5 h-5 text-primary flex-shrink-0" /> : <span className="text-primary">✓</span>}
                    <span className="text-sm text-foreground">{a}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {cartaImages.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Nuestra Carta</h2>
            <p className="text-sm text-muted-foreground mb-6">Explora la carta completa en imágenes</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-4xl">
              {cartaImages.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  onClick={() => setCartaLightbox(index)}
                  className="overflow-hidden rounded-xl border border-border bg-card text-left hover:opacity-90 transition-opacity"
                >
                  <img src={url} alt={`Carta ${index + 1} de ${comercio.nombre}`} className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {comercio.mapa_iframe && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.33 }} className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
              <MapPin className="w-5 h-5 inline mr-2" />
              Ubicación
            </h2>
            <div
              className="rounded-lg overflow-hidden border border-border h-[300px] md:h-[400px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: comercio.mapa_iframe }}
            />
          </motion.div>
        )}

        {allImages.filter((img) => !img.id.startsWith("comment-")).length > 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Galería</h2>
            <div className="columns-2 md:columns-3 gap-3 space-y-3">
              {allImages.filter((img) => !img.id.startsWith("comment-")).map((img) => (
                <img
                  key={img.id}
                  src={img.foto_url}
                  alt={`Imagen de ${comercio.nombre}`}
                  className="w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity break-inside-avoid"
                  onClick={() => setLightbox(allImages.findIndex((item) => item.id === img.id))}
                  loading="lazy"
                />
              ))}
            </div>
          </motion.div>
        )}

        {communityImages.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.38 }} className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">
              <Camera className="w-5 h-5 inline mr-2" />
              Fotos de visitantes
            </h2>
            <p className="text-sm text-muted-foreground mb-6">Imágenes compartidas por la comunidad</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {communityImages.map((img) => (
                <button
                  key={img.id}
                  onClick={() => setLightbox(allImages.findIndex((item) => item.id === img.id))}
                  className="aspect-square rounded-xl overflow-hidden group relative border border-border"
                >
                  <img src={img.foto_url} alt={`Foto compartida por ${img.autor}`} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                    <span className="text-xs font-medium text-foreground truncate">📷 {img.autor}</span>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="py-8 border-t border-border">
          <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
            Comentarios {comments.length > 0 && `(${comments.length})`}
          </h2>

          <div className="bg-card border border-border rounded-xl p-5 mb-8">
            <h3 className="font-medium text-sm mb-4">Deja tu opinión</h3>
            {sent ? (
              <div className="text-center py-6">
                <div className="text-2xl mb-2">✨</div>
                <p className="text-sm text-muted-foreground">¡Gracias por tu comentario! Será visible una vez aprobado por el administrador.</p>
                <button onClick={() => setSent(false)} className="text-primary text-sm mt-3 underline">Escribir otro</button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Calificación</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        onMouseEnter={() => setHoverStar(value)}
                        onMouseLeave={() => setHoverStar(0)}
                        onClick={() => setCalificacion(value)}
                        className="p-0.5"
                      >
                        <Star className={`w-6 h-6 transition-colors ${value <= (hoverStar || calificacion) ? "text-accent fill-accent" : "text-muted-foreground"}`} />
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
                <MultiImageUploader maxImages={4} folder="comentarios" images={commentImages} onChange={setCommentImages} disabled={sending} />
                <button
                  onClick={submitComment}
                  disabled={sending || !nombre.trim() || !comentario.trim()}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50 hover:opacity-90 transition-opacity"
                >
                  <Send className="w-4 h-4" />{sending ? "Enviando..." : "Enviar comentario"}
                </button>
              </div>
            )}
          </div>

          {comments.length === 0 ? (
            <p className="text-center text-muted-foreground text-sm py-8">Sé el primero en dejar un comentario sobre este lugar.</p>
          ) : (
            <div className="space-y-4">
              {comments.map((c) => (
                <div key={c.id} className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{c.nombre_usuario}</span>
                    <span className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString("es-CL")}</span>
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <Star key={value} className={`w-3.5 h-3.5 ${value <= c.calificacion ? "text-accent fill-accent" : "text-muted"}`} />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">{c.comentario}</p>
                  {c.imagenes && c.imagenes.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {c.imagenes.map((imgUrl, imgIndex) => {
                        const globalIdx = allImages.findIndex((item) => item.id === `comment-${c.id}-${imgIndex}`);
                        return (
                          <button
                            key={`${c.id}-${imgIndex}`}
                            onClick={() => setLightbox(globalIdx >= 0 ? globalIdx : null)}
                            className="w-20 h-20 rounded-lg overflow-hidden border border-border group"
                          >
                            <img src={imgUrl} alt={`Imagen compartida por ${c.nombre_usuario}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform" loading="lazy" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
        {lightbox !== null && allImages[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button onClick={() => setLightbox(null)} className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
            {lightbox > 0 && (
              <button className="absolute left-4 p-2 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); setLightbox(lightbox - 1); }}>
                <ChevronLeft className="w-8 h-8" />
              </button>
            )}
            <img src={allImages[lightbox].foto_url} alt={allImages[lightbox].autor ? `Foto compartida por ${allImages[lightbox].autor}` : comercio.nombre} className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
            {lightbox < allImages.length - 1 && (
              <button className="absolute right-4 p-2 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); setLightbox(lightbox + 1); }}>
                <ChevronRight className="w-8 h-8" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {cartaLightbox !== null && cartaImages[cartaLightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/95 flex items-center justify-center p-4"
            onClick={() => setCartaLightbox(null)}
          >
            <button onClick={() => setCartaLightbox(null)} className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
            {cartaLightbox > 0 && (
              <button className="absolute left-4 p-2 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); setCartaLightbox(cartaLightbox - 1); }}>
                <ChevronLeft className="w-8 h-8" />
              </button>
            )}
            <img src={cartaImages[cartaLightbox]} alt={`Carta ${cartaLightbox + 1} de ${comercio.nombre}`} className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
            {cartaLightbox < cartaImages.length - 1 && (
              <button className="absolute right-4 p-2 text-muted-foreground hover:text-foreground" onClick={(e) => { e.stopPropagation(); setCartaLightbox(cartaLightbox + 1); }}>
                <ChevronRight className="w-8 h-8" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
