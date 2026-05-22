import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Camera, Upload, X } from "lucide-react";
import { toast } from "sonner";
import SectionHero from "@/components/SectionHero";

export default function Galeria() {
  const [fotos, setFotos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoriaId, setCategoriaId] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [selectedImg, setSelectedImg] = useState<string | null>(null);

  const fetchData = async () => {
    const [fotosRes, catsRes] = await Promise.all([
      supabase.from("galeria_fotos").select("*").eq("estado", "aprobada").order("created_at", { ascending: false }),
      supabase.from("galeria_categorias").select("id, nombre").order("orden", { ascending: true }),
    ]);
    setFotos(fotosRes.data || []);
    setCategorias(catsRes.data || []);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleUpload = async () => {
    if (!file) return toast.error("Selecciona una foto");
    if (file.size > 10 * 1024 * 1024) return toast.error("La imagen no puede superar 10MB");
    if (!file.type.startsWith("image/")) return toast.error("Solo se permiten imágenes");
    if (!categoriaId) return toast.error("Selecciona una categoría");

    setUploading(true);
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `galeria/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from("fotos").upload(path, file);
    if (uploadErr) { toast.error("Error al subir la foto"); setUploading(false); return; }

    const { data: { publicUrl } } = supabase.storage.from("fotos").getPublicUrl(path);

    const { error } = await supabase.from("galeria_fotos").insert({
      foto_url: publicUrl,
      nombre_usuario: nombre.trim() || "Anónimo",
      descripcion: descripcion.trim() || null,
      categoria_id: categoriaId,
      estado: "pendiente",
    });

    if (error) {
      toast.error("Error al guardar la foto");
    } else {
      toast.success("¡Foto enviada! Será revisada antes de publicarse.");
      setShowUpload(false);
      setFile(null); setNombre(""); setDescripcion(""); setCategoriaId("");
    }
    setUploading(false);
  };

  return (
    <div className="theme-cream min-h-screen bg-[#cdd0b8]">
      <SectionHero
        title="Galería Comunitaria"
        subtitle="Fotos compartidas por nuestros visitantes y locales"
        imageUrl="https://images.unsplash.com/photo-1500964757637-c85e8a162699?auto=format&fit=crop&w=1920&q=70"
      />
      <div className="container-narrow pb-20 pt-8 px-4 md:px-8 lg:px-16">
        <div className="flex items-center justify-between mb-8">
          <p className="text-muted-foreground">Descubre la belleza de Puerto Cisnes a través de los ojos de la comunidad</p>
          <button onClick={() => setShowUpload(true)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shadow-md">
            <Upload className="w-4 h-4" /> Subir Foto
          </button>
        </div>


        {/* Upload modal */}
        {showUpload && (
          <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4" onClick={() => setShowUpload(false)}>
            <div className="bg-card rounded-lg p-6 w-full max-w-md shadow-2xl border border-border" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-heading text-xl font-semibold">Subir tu foto</h3>
                <button onClick={() => setShowUpload(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="space-y-3">
                <input type="text" placeholder="Tu nombre (opcional)" value={nombre} maxLength={100}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
                <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm">
                  <option value="">Selecciona una categoría...</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </select>
                <textarea placeholder="Descripción (opcional)" value={descripcion} maxLength={300}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" rows={2} />
                <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full text-sm" />
                <p className="text-xs text-muted-foreground">Máx 10MB. Tu foto será revisada por el administrador antes de publicarse.</p>
                <button onClick={handleUpload} disabled={uploading || !file || !categoriaId}
                  className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                  {uploading ? "Subiendo..." : "Enviar para revisión"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lightbox */}
        {selectedImg && (
          <div className="fixed inset-0 z-50 bg-foreground/80 flex items-center justify-center p-4" onClick={() => setSelectedImg(null)}>
            <img src={selectedImg} alt="" className="max-w-full max-h-[90vh] rounded-lg" />
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Cargando...</div>
        ) : fotos.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <Camera className="w-12 h-12 mx-auto mb-4 opacity-40" />
            <p>Aún no hay fotos. ¡Sé el primero en compartir!</p>
          </div>
        ) : (
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
            {fotos.map((f) => (
              <motion.div key={f.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                className="break-inside-avoid cursor-pointer" onClick={() => setSelectedImg(f.foto_url)}>
                <img src={f.foto_url} alt={f.descripcion || "Foto de visitante"} className="w-full rounded-lg" loading="lazy" />
                {f.nombre_usuario && (
                  <p className="text-xs text-muted-foreground mt-1">📷 {f.nombre_usuario}</p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
