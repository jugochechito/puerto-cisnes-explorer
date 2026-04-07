import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, ChevronDown, ChevronUp, ImagePlus, Loader2 } from "lucide-react";

export default function RestaurantDetailManager({ comercioId }: { comercioId: string }) {
  const [images, setImages] = useState<any[]>([]);
  const [cartaUrl, setCartaUrl] = useState<string | null>(null);
  const [showImageForm, setShowImageForm] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [savingCarta, setSavingCarta] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchData = async () => {
    const [{ data: imgs }, { data: comercio }] = await Promise.all([
      supabase.from("comercio_imagenes").select("*").eq("comercio_id", comercioId).order("orden"),
      supabase.from("comercios").select("mapa_iframe").eq("id", comercioId).single(),
    ]);
    setImages(imgs || []);
    // We'll store the carta URL in a dedicated field. Using a convention:
    // we store it as a custom key in the comercio row. Since there's no dedicated column,
    // we'll use comercio_imagenes with a special orden value (-1) to mark it as carta.
    const { data: cartaImg } = await supabase
      .from("comercio_imagenes")
      .select("*")
      .eq("comercio_id", comercioId)
      .eq("orden", -1)
      .maybeSingle();
    setCartaUrl(cartaImg?.foto_url || null);
  };

  useEffect(() => { fetchData(); }, [comercioId]);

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
    fetchData();
  };

  const deleteImage = async (id: string) => {
    if (!confirm("¿Eliminar imagen?")) return;
    await supabase.from("comercio_imagenes").delete().eq("id", id);
    toast.success("Eliminada");
    fetchData();
  };

  const uploadCarta = async (file: File) => {
    setSavingCarta(true);
    const ext = file.name.split(".").pop();
    const path = `comercios/${comercioId}/carta_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("fotos").upload(path, file);
    if (error) { toast.error("Error al subir carta"); setSavingCarta(false); return; }
    const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;

    // Remove old carta if exists
    const { data: old } = await supabase
      .from("comercio_imagenes")
      .select("id")
      .eq("comercio_id", comercioId)
      .eq("orden", -1)
      .maybeSingle();
    if (old) {
      await supabase.from("comercio_imagenes").update({ foto_url: url } as any).eq("id", old.id);
    } else {
      await supabase.from("comercio_imagenes").insert({ comercio_id: comercioId, foto_url: url, orden: -1 } as any);
    }
    toast.success("Carta actualizada");
    setCartaUrl(url);
    setSavingCarta(false);
  };

  const deleteCarta = async () => {
    if (!confirm("¿Eliminar carta/menú?")) return;
    await supabase.from("comercio_imagenes").delete().eq("comercio_id", comercioId).eq("orden", -1);
    setCartaUrl(null);
    toast.success("Carta eliminada");
  };

  // Filter out carta from gallery images
  const galleryImages = images.filter(img => img.orden !== -1);

  return (
    <div className="mt-2 border-t border-border pt-3">
      <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground w-full">
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        Gestionar página ({galleryImages.length} fotos{cartaUrl ? ", carta ✓" : ""})
      </button>

      {expanded && (
        <div className="mt-3 space-y-4">
          {/* Gallery Images */}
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
            {galleryImages.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {galleryImages.map((img) => (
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

          {/* Carta / Menú */}
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-2">Menú / Carta (imagen)</h4>
            {cartaUrl ? (
              <div className="relative group inline-block">
                <img src={cartaUrl} alt="Carta" className="max-w-[200px] rounded-lg border border-border" />
                <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <label className="bg-primary text-primary-foreground rounded-full p-1 cursor-pointer">
                    <ImagePlus className="w-3 h-3" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadCarta(e.target.files[0])} />
                  </label>
                  <button onClick={deleteCarta} className="bg-destructive text-destructive-foreground rounded-full p-1">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ) : (
              <label className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center gap-2 cursor-pointer transition-colors border-border hover:border-primary/50 ${savingCarta ? "pointer-events-none opacity-50" : ""}`}>
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && uploadCarta(e.target.files[0])} />
                {savingCarta ? (
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" /> Subiendo...
                  </div>
                ) : (
                  <>
                    <ImagePlus className="w-6 h-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Sube una foto de tu carta o menú</span>
                  </>
                )}
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  );
}