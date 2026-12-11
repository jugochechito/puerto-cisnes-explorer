import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, ChevronDown, ChevronUp, ImagePlus, Loader2 } from "lucide-react";
import MultiImageUploader from "@/components/MultiImageUploader";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import FileInputButton from "@/components/admin/FileInputButton";
import { Button } from "@/components/ui/button";

export default function RestaurantDetailManager({ comercioId }: { comercioId: string }) {
  const [images, setImages] = useState<any[]>([]);
  const [cartaUrls, setCartaUrls] = useState<string[]>([]);
  const [showImageForm, setShowImageForm] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fetchData = async () => {
    const { data: imgs } = await supabase
      .from("comercio_imagenes")
      .select("*")
      .eq("comercio_id", comercioId)
      .order("orden");
    const all = imgs || [];
    setImages(all.filter(img => (img.orden ?? 0) >= 0));
    setCartaUrls(all.filter(img => (img.orden ?? 0) < 0).map(img => img.foto_url));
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
    await supabase.from("comercio_imagenes").delete().eq("id", id);
    toast.success("Eliminada");
    fetchData();
  };

  const handleCartaChange = async (urls: string[]) => {
    // Delete all existing carta images
    await supabase
      .from("comercio_imagenes")
      .delete()
      .eq("comercio_id", comercioId)
      .lt("orden", 0);

    // Insert new ones with negative orden
    for (let i = 0; i < urls.length; i++) {
      await supabase.from("comercio_imagenes").insert({
        comercio_id: comercioId,
        foto_url: urls[i],
        orden: -(i + 1),
      } as any);
    }
    setCartaUrls(urls);
  };

  const galleryImages = images;

  return (
    <div className="mt-2 border-t border-border pt-3">
      <button onClick={() => setExpanded(!expanded)} className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground w-full">
        {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        Gestionar página ({galleryImages.length} fotos{cartaUrls.length > 0 ? `, ${cartaUrls.length} carta` : ""})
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
                <FileInputButton value={imageFile} onChange={setImageFile} label="Elegir foto" className="flex-1" />
                <Button size="sm" className="h-7 text-xs" onClick={uploadImage} disabled={saving || !imageFile}>
                  {saving ? "..." : "Subir"}
                </Button>
              </div>
            )}
            {galleryImages.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {galleryImages.map((img) => (
                  <div key={img.id} className="relative group">
                    <img src={img.foto_url} alt="Foto del comercio" className="w-16 h-16 object-cover rounded" />
                    <ConfirmDialog
                      title="¿Eliminar esta foto?"
                      onConfirm={() => deleteImage(img.id)}
                      trigger={
                        <button className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Carta / Menú - up to 4 images */}
          <div>
            <h4 className="text-xs font-semibold text-foreground mb-2">Menú / Carta (hasta 4 imágenes)</h4>
            <MultiImageUploader
              maxImages={4}
              bucket="fotos"
              folder={`comercios/${comercioId}/carta`}
              images={cartaUrls}
              onChange={handleCartaChange}
            />
          </div>
        </div>
      )}
    </div>
  );
}