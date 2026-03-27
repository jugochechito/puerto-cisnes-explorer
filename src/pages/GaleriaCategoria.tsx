import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { ArrowLeft, X } from "lucide-react";
import BackgroundLayout from "@/components/BackgroundLayout";

export default function GaleriaCategoria() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState<any>(null);
  const [fotos, setFotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      const [catRes, fotosRes] = await Promise.all([
        supabase.from("galeria_categorias").select("*").eq("id", id).single(),
        supabase.from("galeria_fotos").select("*").eq("categoria_id", id).eq("estado", "aprobada").order("created_at", { ascending: false }),
      ]);
      setCategoria(catRes.data);
      setFotos(fotosRes.data || []);
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!categoria) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Categoría no encontrada</div>;

  return (
    <BackgroundLayout>
    <div className="min-h-screen text-foreground">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div>
            <h1 className="font-heading text-2xl font-bold">{categoria.nombre}</h1>
            {categoria.descripcion && <p className="text-sm text-muted-foreground">{categoria.descripcion}</p>}
          </div>
        </div>
      </div>

      {/* Masonry grid */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        {fotos.length === 0 ? (
          <p className="text-center text-muted-foreground py-20">Aún no hay fotos en esta categoría.</p>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {fotos.map((f, i) => (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="break-inside-avoid cursor-pointer group"
                onClick={() => setSelectedImg(f.foto_url)}
              >
                <div className="relative rounded-lg overflow-hidden">
                  <img
                    src={f.foto_url}
                    alt={f.descripcion || "Foto de galería"}
                    className="w-full rounded-lg transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-colors rounded-lg" />
                </div>
                {(f.nombre_usuario || f.descripcion) && (
                  <div className="mt-2 px-1">
                    {f.descripcion && <p className="text-sm text-foreground/80">{f.descripcion}</p>}
                    {f.nombre_usuario && <p className="text-xs text-muted-foreground mt-1">📷 {f.nombre_usuario}</p>}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedImg && (
        <div className="fixed inset-0 z-50 bg-background/90 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedImg(null)}>
          <button onClick={() => setSelectedImg(null)} className="absolute top-6 right-6 p-2 rounded-full bg-card/50 hover:bg-card transition-colors">
            <X className="w-6 h-6 text-foreground" />
          </button>
          <img src={selectedImg} alt="" className="max-w-full max-h-[90vh] rounded-lg" />
        </div>
      )}
    </div>
    </BackgroundLayout>
  );
}
