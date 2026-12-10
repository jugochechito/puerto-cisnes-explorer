import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/**
 * Carta en texto (tabla comercio_menu_items). Además de mostrarse en la ficha,
 * es lo que permite que el buscador encuentre el local por sus platos o productos.
 */
export default function EditorCarta({ comercioId, categoria }: { comercioId: string; categoria: string }) {
  const queryClient = useQueryClient();
  const clave = ["mi-carta", comercioId];
  const { data: items = [], isLoading } = useQuery({
    queryKey: clave,
    queryFn: async () => {
      const { data, error } = await supabase.from("comercio_menu_items").select("*").eq("comercio_id", comercioId).order("orden");
      if (error) throw error;
      return data;
    },
  });

  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [seccion, setSeccion] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const secciones = [...new Set(items.map((i) => i.categoria_menu).filter(Boolean))] as string[];
  const esComida = categoria === "restaurantes";

  const agregar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    setGuardando(true);
    const { error } = await supabase.from("comercio_menu_items").insert({
      comercio_id: comercioId,
      nombre: nombre.trim(),
      precio: precio.trim() || null,
      categoria_menu: seccion.trim() || null,
      descripcion: descripcion.trim() || null,
      orden: items.length,
    });
    setGuardando(false);
    if (error) {
      toast.error("No se pudo agregar: " + error.message);
      return;
    }
    setNombre("");
    setPrecio("");
    setDescripcion("");
    queryClient.invalidateQueries({ queryKey: clave });
  };

  const eliminar = async (id: string) => {
    const { error } = await supabase.from("comercio_menu_items").delete().eq("id", id);
    if (error) toast.error("No se pudo eliminar: " + error.message);
    else queryClient.invalidateQueries({ queryKey: clave });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{esComida ? "Tu carta (platos y bebidas)" : "Tus productos o servicios"}</CardTitle>
        <p className="text-sm text-muted-foreground flex gap-2">
          <Search className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          Cada {esComida ? "plato" : "producto"} que agregues ayuda a que los turistas te encuentren en el buscador.
          Por ejemplo, si agregas “Hamburguesa”, tu local aparecerá cuando alguien busque hamburguesas.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <form onSubmit={agregar} className="grid gap-3 sm:grid-cols-[2fr_1fr] rounded-lg border border-border p-4">
          <div className="sm:col-span-2 grid gap-3 sm:grid-cols-[2fr_1fr]">
            <div>
              <label htmlFor="carta-nombre" className="text-sm font-medium block mb-1">Nombre *</label>
              <input id="carta-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={120}
                placeholder={esComida ? "Ej: Hamburguesa doble" : "Ej: Gas licuado 15 kg"}
                className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
            </div>
            <div>
              <label htmlFor="carta-precio" className="text-sm font-medium block mb-1">Precio</label>
              <input id="carta-precio" value={precio} onChange={(e) => setPrecio(e.target.value)} maxLength={30}
                placeholder="Ej: $8.900" className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
            </div>
          </div>
          <div>
            <label htmlFor="carta-desc" className="text-sm font-medium block mb-1">Descripción (opcional)</label>
            <input id="carta-desc" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} maxLength={200}
              placeholder={esComida ? "Ej: Con queso, tocino y papas" : ""}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
          </div>
          <div>
            <label htmlFor="carta-seccion" className="text-sm font-medium block mb-1">Sección (opcional)</label>
            <input id="carta-seccion" list="carta-secciones" value={seccion} onChange={(e) => setSeccion(e.target.value)} maxLength={60}
              placeholder={esComida ? "Ej: Sándwiches" : "Ej: Abarrotes"}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
            <datalist id="carta-secciones">{secciones.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
          <Button type="submit" disabled={!nombre.trim() || guardando} className="sm:col-span-2">
            <Plus className="w-4 h-4 mr-2" /> {guardando ? "Agregando…" : "Agregar"}
          </Button>
        </form>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">Cargando…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">Todavía no agregas nada.</p>
        ) : (
          <ul className="divide-y divide-border rounded-lg border border-border">
            {items.map((it) => (
              <li key={it.id} className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{it.nombre}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {[it.categoria_menu, it.descripcion].filter(Boolean).join(" · ")}
                  </p>
                </div>
                {it.precio && <span className="text-sm font-semibold shrink-0">{it.precio}</span>}
                <button
                  type="button"
                  onClick={() => eliminar(it.id)}
                  className="shrink-0 p-2 rounded-md text-destructive hover:bg-destructive/10"
                  aria-label={`Eliminar ${it.nombre}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
