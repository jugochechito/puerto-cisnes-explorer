import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Image, FolderOpen, ArrowLeft, Pencil, X, Check, Clock } from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function GalleryCategoryManager() {
  const [view, setView] = useState<"categorias" | "pendientes">("categorias");
  const [pendientes, setPendientes] = useState<any[]>([]);
  const [pendientesCount, setPendientesCount] = useState(0);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [categoriasLoading, setCategoriasLoading] = useState(true);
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
  const [catAssign, setCatAssign] = useState<Record<string, string>>({});

  const fetchCategorias = async () => {
    setCategoriasLoading(true);
    const { data } = await supabase.from("galeria_categorias").select("*").order("orden", { ascending: true });
    setCategorias(data || []);
    setCategoriasLoading(false);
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

  // Tab switcher (always visible at top)
  const TabSwitcher = () => (
    <Tabs
      value={view}
      onValueChange={(v) => {
        setView(v as typeof view);
        if (v === "pendientes") { setSelectedCat(null); fetchPendientes(); }
      }}
      className="mb-4"
    >
      <TabsList>
        <TabsTrigger value="categorias">Categorías</TabsTrigger>
        <TabsTrigger value="pendientes" className="flex items-center gap-2">
          <Clock className="w-4 h-4" /> Pendientes
          {pendientesCount > 0 && <Badge className="h-4 px-1.5 text-[10px]">{pendientesCount}</Badge>}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );

  if (view === "pendientes") {
    return (
      <div>
        <TabSwitcher />
        <h3 className="font-heading text-lg font-semibold mb-4">Fotos pendientes de aprobación</h3>
        {pendientes.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No hay fotos pendientes.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendientes.map((f) => {
              const assigned = catAssign[f.id] ?? f.categoria_id ?? "";
              return (
                <Card key={f.id} className="overflow-hidden">
                  <img src={f.foto_url} alt={f.descripcion || "Foto enviada por un visitante"} className="w-full aspect-square object-cover" />
                  <div className="p-3 space-y-2">
                    <p className="text-sm font-medium truncate">📷 {f.nombre_usuario || "Anónimo"}</p>
                    {f.descripcion && <p className="text-xs text-muted-foreground line-clamp-2">{f.descripcion}</p>}
                    <div>
                      <Label className="text-xs text-muted-foreground font-normal block mb-1">Categoría</Label>
                      <Select value={assigned} onValueChange={(v) => setCatAssign((prev) => ({ ...prev, [f.id]: v }))}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Sin categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          {categorias.map((c) => (
                            <SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex gap-2 pt-1">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 h-8 text-xs border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/10"
                        onClick={() => {
                          if (!assigned) return toast.error("Asigna una categoría antes de aprobar");
                          moderarFoto(f.id, "aprobada", assigned);
                        }}
                      >
                        <Check className="w-3.5 h-3.5" /> Aprobar
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1 h-8 text-xs" onClick={() => moderarFoto(f.id, "rechazada")}>
                        Rechazar
                      </Button>
                      <ConfirmDialog
                        title="¿Eliminar esta foto pendiente?"
                        onConfirm={() => eliminarPendiente(f.id)}
                        trigger={
                          <button className="p-1.5 bg-destructive/10 text-destructive rounded-md hover:bg-destructive/20" title="Eliminar">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        }
                      />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (!selectedCat) {
    return (
      <div>
        <TabSwitcher />
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-heading text-lg font-semibold">Categorías de Galería</h3>
            <p className="text-sm text-muted-foreground mt-0.5">Organiza las fotos de la galería pública en grupos temáticos.</p>
          </div>
          <Button onClick={() => { resetCatForm(); setShowAddCat(!showAddCat); }}>
            <Plus className="w-4 h-4" /> Nueva categoría
          </Button>
        </div>

        {showAddCat && (
          <Card className="p-4 mb-4 grid sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2 flex items-center justify-between mb-1">
              <h4 className="font-heading text-sm font-semibold">{editingCat ? "Editar categoría" : "Nueva categoría"}</h4>
              <Button variant="ghost" size="sm" onClick={resetCatForm}>Cancelar</Button>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground font-normal block mb-1">Nombre</Label>
              <Input type="text" value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Ej: Paisajes, Fauna, Eventos" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground font-normal block mb-1">Descripción</Label>
              <Input type="text" value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Opcional" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground font-normal block mb-1">Foto de portada {editingCat && "(dejar vacío para mantener)"}</Label>
              <input type="file" accept="image/*" onChange={(e) => setCatCoverFile(e.target.files?.[0] || null)} className="text-sm text-muted-foreground" />
            </div>
            <div className="flex items-end">
              <Button onClick={saveCat} disabled={saving || !catName.trim()}>
                {saving ? "Guardando..." : editingCat ? "Actualizar" : "Crear"}
              </Button>
            </div>
          </Card>
        )}

        <div className="space-y-3">
          {categoriasLoading && Array.from({ length: 2 }).map((_, i) => (
            <Card key={i} className="p-4 flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </Card>
          ))}
          {!categoriasLoading && categorias.map((cat) => (
            <Card key={cat.id} className="p-4 flex items-center gap-4">
              {cat.foto_portada_url && <img src={cat.foto_portada_url} alt={cat.nombre} className="w-16 h-16 object-cover rounded" />}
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
              <ConfirmDialog
                title="¿Eliminar esta categoría?"
                description="Las fotos de esta categoría quedarán sin categoría asignada."
                onConfirm={() => deleteCategoria(cat.id)}
                trigger={
                  <button className="p-2 bg-destructive/10 rounded-md hover:bg-destructive/20">
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </button>
                }
              />
            </Card>
          ))}
          {!categoriasLoading && categorias.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Todavía no hay categorías de galería.</p>
              <Button onClick={() => { resetCatForm(); setShowAddCat(true); }}>
                <Plus className="w-4 h-4" /> Crear la primera
              </Button>
            </div>
          )}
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

      <Card className="p-4 mb-4 flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[150px]">
          <Label className="text-xs text-muted-foreground font-normal block mb-1">Foto</Label>
          <input type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} className="text-sm text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-[150px]">
          <Label className="text-xs text-muted-foreground font-normal block mb-1">Descripción (opcional)</Label>
          <Input type="text" value={photoDesc} onChange={(e) => setPhotoDesc(e.target.value)} placeholder="Ej: Atardecer en el fiordo" />
        </div>
        <Button onClick={uploadPhoto} disabled={uploading || !photoFile}>
          <Image className="w-4 h-4" /> {uploading ? "Subiendo..." : "Subir"}
        </Button>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {fotos.map((f) => (
          <div key={f.id} className="relative group rounded-lg overflow-hidden border border-border">
            <img src={f.foto_url} alt={f.descripcion || `Foto de la categoría ${catName2}`} className="w-full aspect-square object-cover" />
            <div className="absolute inset-0 bg-background/0 group-hover:bg-background/40 transition-colors flex items-center justify-center">
              <ConfirmDialog
                title="¿Eliminar esta foto?"
                onConfirm={() => deletePhoto(f.id)}
                trigger={
                  <button className="opacity-0 group-hover:opacity-100 p-2 bg-destructive text-destructive-foreground rounded-full transition-opacity">
                    <Trash2 className="w-4 h-4" />
                  </button>
                }
              />
            </div>
            {f.descripcion && <p className="text-xs text-muted-foreground p-2 truncate">{f.descripcion}</p>}
          </div>
        ))}
      </div>
      {fotos.length === 0 && <p className="text-center text-muted-foreground py-8">Sin fotos todavía. Sube la primera.</p>}
    </div>
  );
}
