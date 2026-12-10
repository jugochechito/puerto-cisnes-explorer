import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Seccion, claseCampo } from "@/components/panel/Panel";

/**
 * Carta en texto (tabla comercio_menu_items). Además de mostrarse en la ficha,
 * es lo que permite que el buscador encuentre el local por sus platos o productos.
 * Cada elemento se guarda al instante.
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
  const [masDetalles, setMasDetalles] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const secciones = [...new Set(items.map((i) => i.categoria_menu).filter(Boolean))] as string[];
  const esComida = categoria === "restaurantes" || categoria === "cafeteria";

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
    <Seccion
      titulo={esComida ? "Tu carta" : "Tus productos"}
      descripcion={
        <>
          Cada {esComida ? "plato" : "producto"} ayuda a que te encuentren en el buscador: si agregas “{esComida ? "Hamburguesa" : "Gas 15 kg"}”, apareces cuando alguien lo busca. Se guarda al instante.
        </>
      }
    >
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Cargando…</p>
      ) : items.length > 0 ? (
        <ul className="divide-y divide-border rounded-xl ring-1 ring-black/10">
          {items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{it.nombre}</p>
                {(it.categoria_menu || it.descripcion) && (
                  <p className="text-xs text-muted-foreground truncate">{[it.categoria_menu, it.descripcion].filter(Boolean).join(" · ")}</p>
                )}
              </div>
              {it.precio && <span className="font-semibold shrink-0">{it.precio}</span>}
              <button
                type="button"
                onClick={() => eliminar(it.id)}
                className="shrink-0 p-2 rounded-full text-destructive hover:bg-destructive/10"
                aria-label={`Quitar ${it.nombre}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Todavía no agregas nada.</p>
      )}

      <form onSubmit={agregar} className="rounded-xl bg-muted/40 p-4 space-y-3">
        <div className="grid grid-cols-[1fr_7.5rem] gap-2.5">
          <input
            aria-label="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            maxLength={120}
            placeholder={esComida ? "Ej: Hamburguesa doble" : "Ej: Gas licuado 15 kg"}
            className={claseCampo}
          />
          <input aria-label="Precio" value={precio} onChange={(e) => setPrecio(e.target.value)} maxLength={30} placeholder="$ precio" className={claseCampo} />
        </div>
        {masDetalles ? (
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              aria-label="Descripción"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              maxLength={200}
              placeholder={esComida ? "Descripción: con queso y papas" : "Descripción"}
              className={claseCampo}
            />
            <input
              aria-label="Sección"
              list="carta-secciones"
              value={seccion}
              onChange={(e) => setSeccion(e.target.value)}
              maxLength={60}
              placeholder={esComida ? "Sección: Sándwiches" : "Sección: Abarrotes"}
              className={claseCampo}
            />
            <datalist id="carta-secciones">{secciones.map((s) => <option key={s} value={s} />)}</datalist>
          </div>
        ) : (
          <button type="button" onClick={() => setMasDetalles(true)} className="text-sm font-semibold text-primary hover:underline">
            + Agregar descripción o sección
          </button>
        )}
        <button
          type="submit"
          disabled={!nombre.trim() || guardando}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-semibold py-2.5 hover:opacity-90 disabled:opacity-40"
        >
          <Plus className="w-4 h-4" aria-hidden="true" /> {guardando ? "Agregando…" : "Agregar a la lista"}
        </button>
      </form>
    </Seccion>
  );
}
