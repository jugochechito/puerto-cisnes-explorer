import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Camera, Upload, X } from "lucide-react";
import { toast } from "sonner";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import { Visor } from "@/components/ficha/Ficha";
import { claseCampo } from "@/components/panel/Panel";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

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
  const [selectedImg, setSelectedImg] = useState<number | null>(null);
  const [theme] = useGlassTheme();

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

  const urls = fotos.map((f) => f.foto_url as string);
  const vistaPrevia = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => { if (vistaPrevia) URL.revokeObjectURL(vistaPrevia); }, [vistaPrevia]);

  return (
    <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
      <Seo
        title="Galería de fotos — Mi Puerto Cisnes"
        description="Fotos de Puerto Cisnes compartidas por visitantes y vecinos: paisajes, fiordos y vida del pueblo en la Patagonia chilena."
        path="/galeria"
      />
      <Encabezado />

      <main className="flex-1">
        {/* Cabecera breve con el llamado a compartir */}
        <section className="bg-secondary">
          <div className="max-w-6xl mx-auto px-4 py-10 md:py-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-sm font-semibold text-primary mb-2">Galería de la comunidad</p>
              <h1 className="font-heading text-3xl md:text-5xl font-bold">Puerto Cisnes en fotos</h1>
              <p className="text-muted-foreground mt-3 max-w-xl">
                Imágenes compartidas por visitantes y vecinos. ¿Tienes una buena foto del pueblo? Compártela.
              </p>
            </div>
            <button
              onClick={() => setShowUpload(true)}
              className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-semibold px-6 py-3 shadow-sm hover:opacity-90"
            >
              <Upload className="w-4 h-4" aria-hidden="true" /> Compartir una foto
            </button>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-8 md:py-12">
          {loading ? (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className={`rounded-2xl bg-muted animate-pulse ${i % 3 === 0 ? "h-64" : "h-44"}`} />
              ))}
            </div>
          ) : fotos.length === 0 ? (
            <div className="text-center py-20">
              <Camera className="w-12 h-12 mx-auto mb-4 text-primary/40" aria-hidden="true" />
              <p className="text-lg font-semibold mb-1">Todavía no hay fotos</p>
              <p className="text-muted-foreground">Sé el primero en compartir cómo se ve Puerto Cisnes.</p>
            </div>
          ) : (
            <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3">
              {fotos.map((f, i) => (
                <motion.button
                  key={f.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4 }}
                  onClick={() => setSelectedImg(i)}
                  className="group relative block w-full break-inside-avoid overflow-hidden rounded-2xl bg-muted text-left"
                  aria-label={f.descripcion || "Ver foto"}
                >
                  <img src={f.foto_url} alt={f.descripcion || "Foto de Puerto Cisnes"} loading="lazy" className="w-full transition-transform duration-700 group-hover:scale-105" />
                  {f.nombre_usuario && (
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-6 pb-2 text-xs text-white">
                      📷 {f.nombre_usuario}
                    </span>
                  )}
                </motion.button>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Formulario para compartir una foto */}
      {showUpload && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4" onClick={() => setShowUpload(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-subir"
            className="bg-background w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 id="titulo-subir" className="font-heading text-2xl font-bold">Comparte tu foto</h2>
              <button onClick={() => setShowUpload(false)} className="w-9 h-9 rounded-full hover:bg-muted flex items-center justify-center" aria-label="Cerrar">
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 cursor-pointer p-6 text-center transition">
                {vistaPrevia ? (
                  <>
                    <img src={vistaPrevia} alt="" className="max-h-40 rounded-xl" />
                    <span className="text-sm font-semibold text-primary">Cambiar foto</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-8 h-8 text-primary" aria-hidden="true" />
                    <span className="font-semibold">Elige una foto</span>
                    <span className="text-xs text-muted-foreground">Hasta 10 MB</span>
                  </>
                )}
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold">¿De qué es la foto?</span>
                <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} className={claseCampo + " mt-1.5"}>
                  <option value="">Elige una opción…</option>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-sm font-semibold">Tu nombre <span className="font-normal text-muted-foreground">(opcional)</span></span>
                <input type="text" value={nombre} maxLength={100} onChange={(e) => setNombre(e.target.value)} className={claseCampo + " mt-1.5"} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold">Descripción <span className="font-normal text-muted-foreground">(opcional)</span></span>
                <textarea value={descripcion} maxLength={300} rows={2} onChange={(e) => setDescripcion(e.target.value)} className={claseCampo + " mt-1.5"} />
              </label>
              <p className="text-xs text-muted-foreground">La revisamos antes de publicarla.</p>
              <button
                onClick={handleUpload}
                disabled={uploading || !file || !categoriaId}
                className="w-full rounded-full bg-primary text-primary-foreground font-semibold py-3 hover:opacity-90 disabled:opacity-50"
              >
                {uploading ? "Enviando…" : "Enviar foto"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Visor fotos={urls} indice={selectedImg} onCerrar={() => setSelectedImg(null)} onCambiar={setSelectedImg} />
      <PieDePagina />
    </div>
  );
}
