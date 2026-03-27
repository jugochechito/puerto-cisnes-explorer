import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Image, ChevronDown, ChevronUp } from "lucide-react";

export default function RestaurantDetailManager({ comercioId }: { comercioId: string }) {
  const [images, setImages] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [showImageForm, setShowImageForm] = useState(false);
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [menuForm, setMenuForm] = useState({ nombre: "", descripcion: "", precio: "", categoria_menu: "principal", foto_url: "" });
  const [menuFile, setMenuFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetch = async () => {
    const [{ data: imgs }, { data: menu }] = await Promise.all([
      supabase.from("comercio_imagenes").select("*").eq("comercio_id", comercioId).order("orden"),
      supabase.from("comercio_menu_items").select("*").eq("comercio_id", comercioId).order("orden"),
    ]);
    setImages(imgs || []);
    setMenuItems(menu || []);
  };

  useEffect(() => { fetch(); }, [comercioId]);

  const uploadImage = async () => {
    if (!imageFile) return;
    setSaving(true);
    const ext = imageFile.name.split(".").pop();
    const path = `comercios/${comercioId}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("fotos").upload(path, imageFile);
    if (error) { toast.error("Error al subir"); setSaving(false); return; }
    const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    await supabase.from("comercio_imagenes").insert({ comercio_id: comercioId, foto_url: url } as any);
    toast.success("Imagen agregada");
    setImageFile(null);
    setShowImageForm(false);
    setSaving(false);
    fetch();
  };

  const deleteImage = async (id: string) => {
    if (!confirm("¿Eliminar imagen?")) return;
    await supabase.from("comercio_imagenes").delete().eq("id", id);
    toast.success("Eliminada");
    fetch();
  };

  const saveMenuItem = async () => {
    if (!menuForm.nombre) return toast.error("Nombre requerido");
    setSaving(true);
    let foto_url: string | undefined;
    if (menuFile) {
      const ext = menuFile.name.split(".").pop();
      const path = `comercios/${comercioId}/menu_${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("fotos").upload(path, menuFile);
      if (!error) foto_url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    }
    await supabase.from("comercio_menu_items").insert({
      comercio_id: comercioId,
      nombre: menuForm.nombre,
      descripcion: menuForm.descripcion || null,
      precio: menuForm.precio || null,
      categoria_menu: menuForm.categoria_menu || "principal",
      ...(foto_url ? { foto_url } : {}),
    } as any);
    toast.success("Plato agregado");
    setMenuForm({ nombre: "", descripcion: "", precio: "", categoria_menu: "principal", foto_url: "" });
    setMenuFile(null);
    setShowMenuForm(false);
    setSaving(false);
    fetch();
  };

  const deleteMenuItem = async (id: string) => {
    if (!confirm("¿Eliminar plato?")) return;
    await supabase.from("comercio_menu_items").delete().eq("id", id);
    toast.success("Eliminado");
    fetch();
  };

  return (
    <div className="mt-2 border-t border-border pt-3">
      <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground w-full">
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        Gestionar página ({images.length} fotos, {menuItems.length} platos)
      </button>

      {expanded && (
        <div className="mt-3 space-y-4">
          {/* Images */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-foreground">Galería de fotos</h4>
              <button onClick={() => setShowImageForm(!showImageForm)} className="text-xs text-primary hover:underline flex items-center gap-1">
                <Plus className="w-3 h-3" /> Agregar
              </button>
            </div>
            {showImageForm && (
              <div className="flex gap-2 items-end mb-2">
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-xs flex-1" />
                <button onClick={uploadImage} disabled={saving || !imageFile} className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-md disabled:opacity-50">
                  {saving ? "..." : "Subir"}
                </button>
              </div>
            )}
            {images.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {images.map((img) => (
                  <div key={img.id} className="relative group">
                    <img src={img.foto_url} alt="" className="w-16 h-16 object-cover rounded" />
                    <button onClick={() => deleteImage(img.id)}
                      className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Menu */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-foreground">Menú / Carta</h4>
              <button onClick={() => setShowMenuForm(!showMenuForm)} className="text-xs text-primary hover:underline flex items-center gap-1">
                <Plus className="w-3 h-3" /> Agregar plato
              </button>
            </div>
            {showMenuForm && (
              <div className="grid grid-cols-2 gap-2 mb-3 bg-muted/30 p-3 rounded-lg">
                <input placeholder="Nombre *" value={menuForm.nombre} onChange={(e) => setMenuForm({ ...menuForm, nombre: e.target.value })}
                  className="col-span-2 px-3 py-2 rounded-md border border-input bg-background text-sm" />
                <input placeholder="Descripción" value={menuForm.descripcion} onChange={(e) => setMenuForm({ ...menuForm, descripcion: e.target.value })}
                  className="px-3 py-2 rounded-md border border-input bg-background text-sm" />
                <input placeholder="Precio (ej: 8.500)" value={menuForm.precio} onChange={(e) => setMenuForm({ ...menuForm, precio: e.target.value })}
                  className="px-3 py-2 rounded-md border border-input bg-background text-sm" />
                <select value={menuForm.categoria_menu} onChange={(e) => setMenuForm({ ...menuForm, categoria_menu: e.target.value })}
                  className="px-3 py-2 rounded-md border border-input bg-background text-sm">
                  <option value="entrada">Entrada</option>
                  <option value="principal">Plato Principal</option>
                  <option value="postre">Postre</option>
                  <option value="bebida">Bebida</option>
                  <option value="otro">Otro</option>
                </select>
                <input type="file" accept="image/*" onChange={(e) => setMenuFile(e.target.files?.[0] || null)} className="text-xs" />
                <div className="col-span-2">
                  <button onClick={saveMenuItem} disabled={saving} className="text-xs bg-primary text-primary-foreground px-4 py-2 rounded-md disabled:opacity-50">
                    {saving ? "Guardando..." : "Guardar plato"}
                  </button>
                </div>
              </div>
            )}
            {menuItems.length > 0 && (
              <div className="space-y-1">
                {menuItems.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 text-sm py-1.5 px-2 rounded hover:bg-muted/30">
                    {m.foto_url && <img src={m.foto_url} alt="" className="w-8 h-8 rounded object-cover" />}
                    <span className="flex-1 text-foreground">{m.nombre}</span>
                    {m.precio && <span className="text-accent text-xs">${m.precio}</span>}
                    <span className="text-xs text-muted-foreground capitalize">{m.categoria_menu}</span>
                    <button onClick={() => deleteMenuItem(m.id)} className="p-1 hover:bg-destructive/10 rounded">
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
