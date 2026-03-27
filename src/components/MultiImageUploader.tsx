import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { X, ImagePlus, Loader2 } from "lucide-react";

interface MultiImageUploaderProps {
  maxImages?: number;
  bucket?: string;
  folder?: string;
  images: string[];
  onChange: (urls: string[]) => void;
  disabled?: boolean;
}

export default function MultiImageUploader({
  maxImages = 4,
  bucket = "fotos",
  folder = "comentarios",
  images,
  onChange,
  disabled = false,
}: MultiImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter((f) =>
        f.type.startsWith("image/")
      );
      const remaining = maxImages - images.length;
      if (remaining <= 0 || fileArray.length === 0) return;

      const toUpload = fileArray.slice(0, remaining);
      setUploading(true);

      const uploaded: string[] = [];
      for (const file of toUpload) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${folder}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from(bucket)
          .upload(path, file, { upsert: true });

        if (!error) {
          const { data } = supabase.storage.from(bucket).getPublicUrl(path);
          uploaded.push(data.publicUrl);
        }
      }

      if (uploaded.length > 0) {
        onChange([...images, ...uploaded]);
      }
      setUploading(false);
    },
    [images, maxImages, bucket, folder, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (!disabled && e.dataTransfer.files.length > 0) {
        uploadFiles(e.dataTransfer.files);
      }
    },
    [disabled, uploadFiles]
  );

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const canAdd = images.length < maxImages && !disabled;

  return (
    <div className="space-y-2">
      {/* Preview grid */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((url, idx) => (
            <div key={url} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      {canAdd && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors ${
            dragOver
              ? "border-primary bg-primary/10"
              : "border-border hover:border-primary/50"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => e.target.files && uploadFiles(e.target.files)}
          />
          {uploading ? (
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Subiendo...
            </div>
          ) : (
            <div className="flex flex-col items-center gap-1 text-muted-foreground">
              <ImagePlus className="w-5 h-5" />
              <span className="text-xs">
                Arrastra o selecciona hasta {maxImages - images.length} {maxImages - images.length === 1 ? "imagen" : "imágenes"}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
