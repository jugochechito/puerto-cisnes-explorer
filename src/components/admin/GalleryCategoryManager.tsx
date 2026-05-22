import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Image, FolderOpen, ArrowLeft, Pencil, X, Check, Clock } from "lucide-react";

export default function GalleryCategoryManager() {
  const [view, setView] = useState<"categorias" | "pendientes">("categorias");
  const [pendientes, setPendientes] = useState<any[]>([]);
  const [pendientesCount, setPendientesCount] = useState(0);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [fotos, setFotos] = useState<any[]>([]);
  const [showAddCat, setShowAddCat] = useState(false);
  const [editingCat, setEditingCat] = useState<any | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catCoverFile, setCatCoverFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoDesc, setPhotoDesc] = useState("");
  const [photoNombre, setPhotoNombre] = useState("");
  const [uploading, setUploading] = useState(false);

  const fetchCategorias = async () => {
    const { data } = await supabase.from("galeria_categorias").select("*").order("orden", { ascending: true });
    setCategorias(data || []);
  };

  const fetchFotos = async (catId: string) => {
    const { data } = await supabase.from("galeria_fotos").select("*").eq("categoria_id", catId).eq("estado", "aprobada").order("created_at", { ascending: false });
    setFotos(data || []);
  };

  const fetchPendientes = async () => {
    const { data } = await supabase
      .from("galeria_fotos")
      .select("*, galeria_categorias(nombre)")
      .eq("estado", "pendiente")
      .order("created_at", { ascending: false });
    setPendientes(data || []);
    setPendientesCount((data || []).length);
  };

  useEffect(() => { fetchCategorias(); fetchPendientes(); }, []);
  useEffect(() => { if (selectedCat) fetchFotos(selectedCat); }, [selectedCat]);

  const moderarFoto = async (id: string, estado: "aprobada" | "rechazada", categoria_id?: string) => {
    const payload: any = { estado };
    if (categoria_id) payload.categoria_id = categoria_id;
    const { error } = await supabase.from("galeria_fotos").update(payload).eq("id", id);
    if (error) return toast.error("Error al moderar");
    toast.success(estado === "aprobada" ? "Foto aprobada" : "Foto rechazada");
    fetchPendientes();
  };

  const eliminarPendiente = async (id: string) => {
    if (!confirm("¿Eliminar esta foto pendiente?")) return;
    await supabase.from("galeria_fotos").delete().eq("id", id);
    toast.success("Foto eliminada");
    fetchPendientes();
  };

  const resetCatForm = () => {
    setCatName(""); setCatDesc(""); setCatCoverFile(null); setShowAddCat(false); setEditingCat(null);
  };

  const openEditCat = (cat: any) => {
    setEditingCat(cat);
    setCatName(cat.nombre);
    setCatDesc(cat.descripcion || "");
    setCatCoverFile(null);
    setShowAddCat(true);
  };

  const saveCat = async () => {
    if (!catName.trim()) return toast.error("Nombre requerido");
    setSaving(true);
    let foto_portada_url: string | null = null;
    if (catCoverFile) {
      const ext = catCoverFile.name.split(".").pop();
      const path = `galeria/covers/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("fotos").upload(path, catCoverFile);
      if (!error) foto_portada_url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    }

    if (editingCat) {
      const payload: any = { nombre: catName, descripcion: catDesc || null };
      if (foto_portada_url) payload.foto_portada_url = foto_portada_url;
      const { error } = await supabase.from("galeria_categorias").update(payload).eq("id", editingCat.id);
      if (error) toast.error("Error al actualizar");
      else { toast.success("Categoría actualizada"); resetCatForm(); fetchCategorias(); }
    } else {
      const { error } = await supabase.from("galeria_categorias").insert({
        nombre: catName, descripcion: catDesc || null, foto_portada_url, orden: categorias.length,
      } as any);
      if (error) toast.error("Error al crear categoría");
      else { toast.success("Categoría creada"); resetCatForm(); fetchCategorias(); }
    }
    setSaving(false);
  };

  const deleteCategoria = async (id: string) => {
    if (!confirm("¿Eliminar esta categoría? Las fotos quedarán sin categoría.")) return;
    await supabase.from("galeria_categorias").delete().eq("id", id);
    toast.success("Categoría eliminada");
    if (selectedCat === id) { setSelectedCat(null); setFotos([]); }
    fetchCategorias();
  };

  const uploadPhoto = async () => {
    if (!photoFile || !selectedCat) return;
    setUploading(true);
    const ext = photoFile.name.split(".").pop();
    const path = `galeria/${Date.now()}.${ext}`;
    const { error: ue } = await supabase.storage.from("fotos").upload(path, photoFile);
    if (ue) { toast.error("Error al subir"); setUploading(false); return; }
    const { data: { publicUrl } } = supabase.storage.from("fotos").getPublicUrl(path);
    await supabase.from("galeria_fotos").insert({
      foto_url: publicUrl, nombre_usuario: photoNombre || "Administrador",
      descripcion: photoDesc || null, estado: "aprobada", categoria_id: selectedCat,
    } as any);
    toast.success("Foto subida");
    setPhotoFile(null); setPhotoDesc(""); setPhotoNombre("");
    setUploading(false);
    fetchFotos(selectedCat);
  };

  const deletePhoto = async (id: string) => {
    await supabase.from("galeria_fotos").delete().eq("id", id);
    toast.success("Foto eliminada");
    if (selectedCat) fetchFotos(selectedCat);
  };

  if (!selectedCat) {
    return (
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-heading text-lg font-semibold">Categorías de Galería</h3>
          <button onClick={() => { resetCatForm(); setShowAddCat(!showAddCat); }} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90">
            <Plus className="w-4 h-4" /> Nueva Categoría
          </button>
        </div>

        {showAddCat && (
          <div className="bg-card border border-border rounded-lg p-4 mb-4 grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2 flex items-center justify-between mb-1">
              <h4 className="font-heading text-sm font-semibold">{editingCat ? "Editar categoría" : "Nueva categoría"}</h4>
              <button onClick={resetCatForm} className="text-xs text-muted-foreground hover:text-foreground">Cancelar</button>
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Nombre</label>
              <input type="text" value={catName} onChange={(e) => setCatName(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Descripción</label>
              <input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground block mb-1">Foto de portada {editingCat && "(dejar vacío para mantener)"}</label>
              <input type="file" accept="image/*" onChange={(e) => setCatCoverFile(e.target.files?.[0] || null)} className="text-sm" />
            </div>
            <div className="flex items-end">
              <button onClick={saveCat} disabled={saving}
                className="bg-primary text-primary-foreground px-6 py-2 rounded-md text-sm font-medium disabled:opacity-50">
                {saving ? "Guardando..." : editingCat ? "Actualizar" : "Crear"}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {categorias.map((cat) => (
            <div key={cat.id} className="bg-card border border-border rounded-lg p-4 flex items-center gap-4">
              {cat.foto_portada_url && <img src={cat.foto_portada_url} alt="" className="w-16 h-16 object-cover rounded" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{cat.nombre}</p>
                <p className="text-xs text-muted-foreground truncate">{cat.descripcion || ""}</p>
              </div>
              <button onClick={() => setSelectedCat(cat.id)} className="p-2 bg-primary/10 rounded-md hover:bg-primary/20" title="Ver fotos">
                <FolderOpen className="w-4 h-4 text-primary" />
              </button>
              <button onClick={() => openEditCat(cat)} className="p-2 bg-muted rounded-md hover:bg-muted/80" title="Editar">
                <Pencil className="w-4 h-4 text-foreground" />
              </button>
              <button onClick={() => deleteCategoria(cat.id)} className="p-2 bg-destructive/10 rounded-md hover:bg-destructive/20">
                <Trash2 className="w-4 h-4 text-destructive" />
              </button>
            </div>
          ))}
          {categorias.length === 0 && <p className="text-center text-muted-foreground py-8">No hay categorías. Crea una para empezar.</p>}
        </div>
      </div>
    );
  }

  const catName2 = categorias.find((c) => c.id === selectedCat)?.nombre || "Categoría";
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => { setSelectedCat(null); setFotos([]); }} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>
        <h3 className="font-heading text-lg font-semibold">Fotos en "{catName2}"</h3>
      </div>

      <div className="bg-card border border-border rounded-lg p-4 mb-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-muted-foreground block mb-1">Foto</label>
          <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="text-sm" />
        </div>
        <div className="flex-1 min-w-[150px]">
          <label className="text-xs text-muted-foreground block mb-1">Descripción</label>
          <input type="text" value={photoDesc} onChange={(e) => setPhotoDesc(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
        </div>
        <button onClick={uploadPhoto} disabled={uploading || !photoFile}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50">
          <Image className="w-4 h-4" /> {uploading ? "Subiendo..." : "Subir"}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {fotos.map((f) => (
          <div key={f.id} className="relative group rounded-lg overflow-hidden border border-border">
            <img src={f.foto_url} alt={f.descripcion || ""} className="w-full aspect-square object-cover" />
            <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors flex items-center justify-center">
              <button onClick={() => deletePhoto(f.id)}
                className="opacity-0 group-hover:opacity-100 p-2 bg-destructive text-destructive-foreground rounded-full transition-opacity">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            {f.descripcion && <p className="text-xs text-muted-foreground p-2 truncate">{f.descripcion}</p>}
          </div>
        ))}
      </div>
      {fotos.length === 0 && <p className="text-center text-muted-foreground py-8">Sin fotos. Sube la primera.</p>}
    </div>
  );
}
