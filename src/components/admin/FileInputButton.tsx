import { useRef } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileInputButtonProps {
  value: File | null;
  onChange: (file: File | null) => void;
  label?: string;
  className?: string;
}

export default function FileInputButton({ value, onChange, label = "Elegir foto", className }: FileInputButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={cn("inline-flex", className)}>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-input bg-background text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground transition-colors"
      >
        <Upload className="w-4 h-4" />
        <span className="truncate max-w-[220px]">{value ? value.name : label}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
      />
    </div>
  );
}
