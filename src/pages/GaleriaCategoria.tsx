import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, Camera } from "lucide-react";
import BackButton from "@/components/BackButton";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

export default function GaleriaCategoria() {
  const { id } = useParams<{ id: string }>();
  const [categoria, setCategoria] = useState<any>(null);
  const [fotos, setFotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [theme] = useGlassTheme();

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      const [catRes, fotosRes] = await Promise.all([
        supabase.from("galeria_categorias").select("*").eq("id", id).single(),
        supabase.from("galeria_fotos").select("*").eq("categoria_id", id).eq("estado", "aprobada").order("created_at", { ascending: false }),
      ]);
      setCategoria(catRes.data);
      setFotos(fotosRes.data || []);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const navigateLightbox = (dir: number) => {
    if (selectedIdx === null) return;
    const next = selectedIdx + dir;
    if (next >= 0 && next < fotos.length) setSelectedIdx(next);
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!categoria) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Categoría no encontrada</div>;

  return (
    <div className="theme-glass min-h-screen text-foreground" data-theme={theme}>
      <Seo
        title={`${categoria.nombre} — Galería`}
        description={categoria.descripcion || `Fotos de ${categoria.nombre} en Puerto Cisnes, compartidas por la comunidad.`}
        path={`/galeria/${categoria.id}`}
        image={categoria.foto_portada_url}
      />
      <div className="min-h-screen">
        {/* Hero header */}
        <div className="relative overflow-hidden">
          {categoria.foto_portada_url ? (
            <div className="relative h-[45vh] md:h-[55vh]">
              <img
                src={categoria.foto_portada_url}
                alt={categoria.nombre}
                className="w-full h-full object-cover"
              />
              {/* Suave fade desde la imagen hacia el color del cuerpo, sin línea visible */}
              <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-b from-transparent via-background/70 to-background" />
              <div className="absolute top-6 left-6 z-20">
                <BackButton label="Galería" to="/" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 z-10 p-6 md:p-10 max-w-6xl mx-auto">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/20 text-primary">
                      <Camera className="w-5 h-5" />
                    </span>
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                      {fotos.length} {fotos.length === 1 ? "foto" : "fotos"}
                    </span>
                  </div>
                  <h1 className="font-heading text-4xl md:text-5xl font-bold">{categoria.nombre}</h1>
                  {categoria.descripcion && (
                    <p className="text-muted-foreground mt-2 max-w-2xl">{categoria.descripcion}</p>
                  )}
                </motion.div>
              </div>
            </div>
          ) : (
            <div className="pt-24 pb-10 px-6 max-w-6xl mx-auto">
              <div className="mb-6">
                <BackButton label="Galería" to="/" variant="inline" />
              </div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center gap-3 mb-3">
                  <span className="flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 text-primary border border-primary/20">
                    <Camera className="w-6 h-6" />
                  </span>
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                    {fotos.length} {fotos.length === 1 ? "foto" : "fotos"}
                  </span>
                </div>
                <h1 className="font-heading text-4xl md:text-5xl font-bold">{categoria.nombre}</h1>
                {categoria.descripcion && (
                  <p className="text-muted-foreground mt-2 max-w-2xl">{categoria.descripcion}</p>
                )}
              </motion.div>
            </div>
          )}
        </div>

        {/* Masonry grid */}
        <div className="max-w-6xl mx-auto px-6 py-8">
          {fotos.length === 0 ? (
            <div className="text-center py-20">
              <Camera className="w-16 h-16 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">Aún no hay fotos en esta categoría.</p>
            </div>
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
              {fotos.map((f, i) => (
                <motion.div
                  key={f.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="break-inside-avoid cursor-pointer group"
                  onClick={() => setSelectedIdx(i)}
                >
                  <div className="relative rounded-xl overflow-hidden border border-border/50 shadow-sm group-hover:shadow-lg group-hover:border-primary/20 transition-all duration-300">
                    <img
                      src={f.foto_url}
                      alt={f.descripcion || "Foto de galería"}
                      className="w-full transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    {(f.nombre_usuario || f.descripcion) && (
                      <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        {f.descripcion && <p className="text-sm text-foreground font-medium line-clamp-2">{f.descripcion}</p>}
                        {f.nombre_usuario && <p className="text-xs text-foreground/70 mt-1">📷 {f.nombre_usuario}</p>}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Lightbox */}
        <AnimatePresence>
          {selectedIdx !== null && fotos[selectedIdx] && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex items-center justify-center"
              onClick={() => setSelectedIdx(null)}
            >
              {/* Close */}
              <button
                onClick={() => setSelectedIdx(null)}
                className="absolute top-6 right-6 z-10 p-2.5 rounded-full bg-card/60 border border-border/50 hover:bg-card transition-colors"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>

              {/* Nav buttons */}
              {selectedIdx > 0 && (
                <button
                  onClick={(e) => { e.stopPropagation(); navigateLightbox(-1); }}
                  className="absolute left-4 md:left-8 z-10 p-3 rounded-full bg-card/60 border border-border/50 hover:bg-card transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 text-foreground" />
                </button>
              )}
              {selectedIdx < fotos.length - 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); navigateLightbox(1); }}
                  className="absolute right-4 md:right-8 z-10 p-3 rounded-full bg-card/60 border border-border/50 hover:bg-card transition-colors"
                >
                  <ChevronRight className="w-6 h-6 text-foreground" />
                </button>
              )}

              {/* Image */}
              <motion.img
                key={fotos[selectedIdx].id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                src={fotos[selectedIdx].foto_url}
                alt={fotos[selectedIdx].descripcion || ""}
                className="max-w-[90vw] max-h-[85vh] rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />

              {/* Caption */}
              {(fotos[selectedIdx].descripcion || fotos[selectedIdx].nombre_usuario) && (
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-card/80 backdrop-blur-md border border-border/50 rounded-xl px-5 py-3 text-center max-w-md">
                  {fotos[selectedIdx].descripcion && (
                    <p className="text-sm text-foreground">{fotos[selectedIdx].descripcion}</p>
                  )}
                  {fotos[selectedIdx].nombre_usuario && (
                    <p className="text-xs text-muted-foreground mt-1">📷 {fotos[selectedIdx].nombre_usuario}</p>
                  )}
                </div>
              )}

              {/* Counter */}
              <div className="absolute top-6 left-6 text-xs text-muted-foreground bg-card/60 backdrop-blur-md border border-border/50 rounded-full px-3 py-1.5">
                {selectedIdx + 1} / {fotos.length}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
