import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ConMembresia from "./Requisitos";
import { SelectorHorario } from "./SelectorHorario";
import {
  BarraGuardar, CampoMapa, Cargando, FotoPortada, Opciones, PanelLayout, Seccion, Texto, ZonaEliminar, hayDiferencias, subirFoto,
} from "./Panel";

/**
 * Editor de las fichas de transporte y de servicio turístico (comparten casi todo).
 * Los comercios tienen su propio editor en pages/MiNegocio, con galería y carta.
 */
export type Variante = "transporte" | "servicio";

const TIPOS_SERVICIO = [
  { value: "tour", label: "Tour guiado" },
  { value: "kayak", label: "Kayak" },
  { value: "cabalgata", label: "Cabalgata" },
  { value: "pesca", label: "Pesca deportiva" },
  { value: "navegacion", label: "Navegación" },
  { value: "avistamiento", label: "Avistamiento de fauna" },
  { value: "otro", label: "Otro" },
];

const CONFIG = {
  transporte: {
    tabla: "transporte",
    carpeta: "transporte",
    titulo: "Mi transporte",
    publica: "/transporte/",
    ejemploNombre: "Ej: Traslados Queulat",
    ejemploDescripcion: "Rutas, horarios de salida, capacidad del vehículo o la lancha…",
  },
  servicio: {
    tabla: "servicios_turisticos",
    carpeta: "servicios",
    titulo: "Mi servicio turístico",
    publica: "/servicio-turistico/",
    ejemploNombre: "Ej: Kayak Bahía Cisnes",
    ejemploDescripcion: "Qué incluye, cuánto dura, qué hay que llevar, para quién es…",
  },
} as const;

const desdeFicha = (d: any) => ({
  nombre: d?.nombre ?? "",
  tipo_servicio: d?.tipo_servicio ?? "tour",
  descripcion: d?.descripcion ?? "",
  precio: d?.precio ?? "",
  horario: d?.horario ?? "",
  whatsapp: d?.whatsapp ?? "",
  telefono: d?.telefono ?? "",
  direccion: d?.direccion ?? "",
  sitio_web: d?.sitio_web ?? "",
  instagram: d?.instagram ?? "",
  facebook: d?.facebook ?? "",
  mapa_iframe: d?.mapa_iframe ?? "",
});
type Form = ReturnType<typeof desdeFicha>;

/** Solo los campos que existen en cada tabla. */
function aFila(v: Variante, f: Form) {
  const n = (s: string) => s.trim() || null;
  const base = {
    nombre: f.nombre.trim(),
    descripcion: n(f.descripcion),
    whatsapp: n(f.whatsapp),
    telefono: n(f.telefono),
    sitio_web: n(f.sitio_web),
    instagram: n(f.instagram),
    facebook: n(f.facebook),
    mapa_iframe: n(f.mapa_iframe),
  };
  if (v === "transporte") return base;
  return { ...base, tipo_servicio: f.tipo_servicio, precio: n(f.precio), horario: n(f.horario), direccion: n(f.direccion) };
}

export default function PaginaFicha({ variante }: { variante: Variante }) {
  return (
    <ConMembresia titulo={CONFIG[variante].titulo} tipo={variante}>
      {(session) => <Contenido variante={variante} userId={session.user.id} />}
    </ConMembresia>
  );
}

function Contenido({ variante, userId }: { variante: Variante; userId: string }) {
  const cfg = CONFIG[variante];
  const { data: ficha, isLoading } = useQuery({
    queryKey: ["mi-ficha", variante, userId],
    queryFn: async () => {
      const { data } = await (supabase.from(cfg.tabla).select("*") as any).eq("user_id", userId).maybeSingle();
      return data;
    },
  });
  if (isLoading) return <Cargando />;
  return <Editor key={ficha?.id ?? "nueva"} variante={variante} userId={userId} ficha={ficha} />;
}

function Editor({ variante, userId, ficha }: { variante: Variante; userId: string; ficha: any | null }) {
  const cfg = CONFIG[variante];
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const original = useMemo(() => desdeFicha(ficha), [ficha]);
  const [form, setForm] = useState(original);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const set = (campo: keyof Form) => (v: string) => setForm((f) => ({ ...f, [campo]: v }));
  const esServicio = variante === "servicio";
  const nueva = !ficha;

  const refrescar = () => {
    queryClient.invalidateQueries({ queryKey: ["mi-ficha", variante] });
    queryClient.invalidateQueries({ queryKey: ["user-existing-service"] });
  };

  const guardar = async () => {
    if (!form.nombre.trim()) {
      toast.error("Escribe el nombre");
      return;
    }
    setGuardando(true);
    const fila = aFila(variante, form);
    const { error } = nueva
      ? await supabase.from(cfg.tabla).insert({ ...fila, user_id: userId } as any)
      : await supabase.from(cfg.tabla).update(fila as any).eq("id", ficha.id);
    setGuardando(false);
    if (error) return void toast.error("No se pudo guardar: " + error.message);
    toast.success(nueva ? "¡Ficha creada! Ahora sube una foto de portada" : "Cambios guardados");
    refrescar();
  };

  const cambiarPortada = async (archivo: File) => {
    setSubiendo(true);
    const url = await subirFoto(`${userId}/${cfg.carpeta}/${ficha.id}`, archivo);
    if (url) await supabase.from(cfg.tabla).update({ foto_url: url } as any).eq("id", ficha.id);
    setSubiendo(false);
    if (!url) return void toast.error("No se pudo subir la foto");
    toast.success("Foto de portada actualizada");
    refrescar();
  };

  const eliminar = async () => {
    const { error } = await supabase.from(cfg.tabla).delete().eq("id", ficha.id);
    if (error) return void toast.error("No se pudo eliminar: " + error.message);
    toast.success("Ficha eliminada");
    refrescar();
    navigate("/dashboard");
  };

  return (
    <PanelLayout
      titulo={nueva ? `Crea tu ficha de ${esServicio ? "servicio turístico" : "transporte"}` : cfg.titulo}
      subtitulo={nueva ? "Completa lo que puedas; podrás cambiarlo cuando quieras." : ficha.nombre}
      acciones={
        !nueva && (
          <Link to={cfg.publica + ficha.id} target="_blank" className="inline-flex items-center gap-1.5 rounded-full ring-1 ring-black/10 bg-card px-4 py-2 text-sm font-semibold hover:ring-primary">
            <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver mi página
          </Link>
        )
      }
    >
      <Seccion titulo="Foto de portada" descripcion={nueva ? "Podrás subirla después de guardar la ficha." : "Es lo primero que ven los turistas. Se guarda al instante."}>
        {nueva ? (
          <div className="aspect-[16/9] rounded-xl border-2 border-dashed border-border bg-muted/40 flex items-center justify-center text-sm text-muted-foreground p-4 text-center">
            Guarda la ficha y luego sube aquí tu foto.
          </div>
        ) : (
          <FotoPortada url={ficha.foto_url} onElegir={cambiarPortada} subiendo={subiendo} />
        )}
      </Seccion>

      <Seccion titulo="Lo básico">
        <Texto id="nombre" etiqueta="Nombre" valor={form.nombre} onCambio={set("nombre")} placeholder={cfg.ejemploNombre} maximo={120} />
        {esServicio && <Opciones id="tipo" etiqueta="Tipo de actividad" valor={form.tipo_servicio} onCambio={set("tipo_servicio")} opciones={TIPOS_SERVICIO} />}
        <Texto id="descripcion" etiqueta="Descripción" valor={form.descripcion} onCambio={set("descripcion")} lineas={5} placeholder={cfg.ejemploDescripcion} />
        {esServicio && <Texto id="precio" etiqueta="Precio" opcional valor={form.precio} onCambio={set("precio")} placeholder="Ej: $25.000 por persona" />}
      </Seccion>

      {esServicio && (
        <Seccion titulo="Días y horario" descripcion="Marca los días que ofreces la actividad y en qué horario.">
          <SelectorHorario
            etiqueta="¿Cuándo atiendes?"
            valor={form.horario}
            onCambio={set("horario")}
            ejemploNota="Ej: Solo de octubre a marzo, salidas 10:00 y 15:00"
          />
        </Seccion>
      )}

      <Seccion titulo="Contacto" descripcion="Los turistas te escriben directo por WhatsApp desde tu página.">
        <div className="grid sm:grid-cols-2 gap-4">
          <Texto id="whatsapp" etiqueta="WhatsApp" tipo="tel" valor={form.whatsapp} onCambio={set("whatsapp")} placeholder="+56 9 1234 5678" />
          <Texto id="telefono" etiqueta="Teléfono" opcional tipo="tel" valor={form.telefono} onCambio={set("telefono")} placeholder="+56 9 1234 5678" />
        </div>
        {esServicio && <Texto id="direccion" etiqueta="Punto de encuentro" opcional valor={form.direccion} onCambio={set("direccion")} placeholder="Ej: Muelle de Puerto Cisnes" />}
        <Texto id="web" etiqueta="Sitio web" opcional tipo="url" valor={form.sitio_web} onCambio={set("sitio_web")} placeholder="https://…" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Texto id="instagram" etiqueta="Instagram" opcional valor={form.instagram} onCambio={set("instagram")} placeholder="@tunegocio" />
          <Texto id="facebook" etiqueta="Facebook" opcional valor={form.facebook} onCambio={set("facebook")} placeholder="tunegocio" />
        </div>
        <CampoMapa valor={form.mapa_iframe} onCambio={set("mapa_iframe")} />
      </Seccion>

      {!nueva && <ZonaEliminar nombre={ficha.nombre} onEliminar={eliminar} />}

      <BarraGuardar
        hayCambios={nueva ? !!form.nombre.trim() : hayDiferencias(form, original)}
        guardando={guardando}
        onGuardar={guardar}
        texto={nueva ? "Crear ficha" : "Guardar cambios"}
      />
    </PanelLayout>
  );
}
