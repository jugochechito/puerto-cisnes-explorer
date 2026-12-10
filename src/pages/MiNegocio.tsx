import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BedDouble, Car, Coffee, ExternalLink, Gift, ShoppingBasket, Store, UtensilsCrossed } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ConMembresia from "@/components/panel/Requisitos";
import EditorCarta from "@/components/negocio/EditorCarta";
import { SelectorHorario } from "@/components/panel/SelectorHorario";
import {
  BarraGuardar, CampoMapa, Cargando, FotoPortada, GaleriaFotos, Opciones, PanelLayout, SaltarA, Seccion, Texto, ZonaEliminar,
  hayDiferencias, subirFoto,
} from "@/components/panel/Panel";
import type { Session } from "@supabase/supabase-js";

const CATEGORIAS = [
  { value: "restaurantes", label: "Restaurante", icon: UtensilsCrossed },
  { value: "hospedaje", label: "Hospedaje o cabañas", icon: BedDouble },
  { value: "supermercados", label: "Almacén o supermercado", icon: ShoppingBasket },
  { value: "cafeteria", label: "Café o pastelería", icon: Coffee },
  { value: "artesania", label: "Artesanía o souvenirs", icon: Gift },
  { value: "arriendo", label: "Arriendo de vehículos o equipos", icon: Car },
  { value: "otros", label: "Otro tipo de negocio", icon: Store },
];

const AMENIDADES = ["WiFi", "Estacionamiento", "Tinaja", "TV", "Cocina", "Calefacción", "Quincho", "Piscina"];

export default function MiNegocio() {
  return <ConMembresia titulo="Mi negocio" tipo="comercio">{(session) => <Contenido session={session} />}</ConMembresia>;
}

function Contenido({ session }: { session: Session }) {
  const userId = session.user.id;
  const { data: comercio, isLoading } = useQuery({
    queryKey: ["mi-comercio", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("comercios").select("*") as any).eq("user_id", userId).maybeSingle();
      return data;
    },
  });

  if (isLoading) return <Cargando />;
  return comercio ? <Editor key={comercio.id} comercio={comercio} /> : <Crear userId={userId} />;
}

/** Paso 1: solo nombre y tipo. El resto se completa después en el editor. */
function Crear({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("");
  const [creando, setCreando] = useState(false);

  const crear = async () => {
    if (!nombre.trim() || !categoria) return;
    setCreando(true);
    const { error } = await supabase.from("comercios").insert({ user_id: userId, nombre: nombre.trim(), categoria } as any);
    setCreando(false);
    if (error) {
      toast.error("No se pudo crear: " + error.message);
      return;
    }
    toast.success("¡Ficha creada! Ahora agrega fotos y datos");
    queryClient.invalidateQueries({ queryKey: ["mi-comercio"] });
    queryClient.invalidateQueries({ queryKey: ["user-existing-service"] });
  };

  return (
    <PanelLayout titulo="Crea la ficha de tu negocio" subtitulo="Empecemos por lo básico. Las fotos y el resto los agregas en el siguiente paso.">
      <Seccion>
        <Texto id="nombre" etiqueta="¿Cómo se llama tu negocio?" valor={nombre} onCambio={setNombre} placeholder="Ej: Cabañas El Mirador" maximo={120} />
        <fieldset>
          <legend className="text-sm font-semibold mb-2">¿Qué tipo de negocio es?</legend>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {CATEGORIAS.map((c) => (
              <label
                key={c.value}
                className={`flex items-center gap-3 rounded-xl p-3.5 cursor-pointer ring-1 transition ${
                  categoria === c.value ? "ring-2 ring-primary bg-secondary" : "ring-black/10 hover:ring-primary/60"
                }`}
              >
                <input type="radio" name="categoria" value={c.value} checked={categoria === c.value} onChange={() => setCategoria(c.value)} className="sr-only" />
                <c.icon className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                <span className="font-medium">{c.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          onClick={crear}
          disabled={!nombre.trim() || !categoria || creando}
          className="w-full rounded-full bg-primary text-primary-foreground font-semibold py-3 hover:opacity-90 disabled:opacity-40"
        >
          {creando ? "Creando…" : "Crear y seguir"}
        </button>
      </Seccion>
    </PanelLayout>
  );
}

const desdeComercio = (c: any) => ({
  nombre: c.nombre ?? "",
  categoria: c.categoria ?? "",
  slogan: c.slogan ?? "",
  descripcion: c.descripcion ?? "",
  whatsapp: c.whatsapp ?? "",
  telefono: c.telefono ?? "",
  instagram: c.instagram ?? "",
  facebook: c.facebook ?? "",
  direccion: c.direccion ?? "",
  horario: c.horario ?? "",
  mapa_iframe: c.mapa_iframe ?? "",
  amenidades: (c.amenidades ?? []) as string[],
});

function Editor({ comercio }: { comercio: any }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const original = useMemo(() => desdeComercio(comercio), [comercio]);
  const [form, setForm] = useState(original);
  const [guardando, setGuardando] = useState(false);
  const [subiendo, setSubiendo] = useState<"" | "portada" | "galeria" | "carta">("");

  const set = (campo: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [campo]: v }));
  const refrescar = () => {
    queryClient.invalidateQueries({ queryKey: ["mi-comercio"] });
    queryClient.invalidateQueries({ queryKey: ["user-existing-service"] });
  };

  const { data: imagenes = [], refetch } = useQuery({
    queryKey: ["mi-comercio-images", comercio.id],
    queryFn: async () => {
      const { data } = await supabase.from("comercio_imagenes").select("*").eq("comercio_id", comercio.id).order("orden");
      return data || [];
    },
  });
  // Galería: orden >= 0. Fotos de la carta: orden -1 a -4.
  const galeria = imagenes.filter((i: any) => (i.orden ?? 0) >= 0).map((i: any) => ({ id: i.id, url: i.foto_url }));
  const carta = imagenes.filter((i: any) => (i.orden ?? 0) < 0).sort((a: any, b: any) => b.orden - a.orden).map((i: any) => ({ id: i.id, url: i.foto_url, orden: i.orden }));

  const esRestaurante = form.categoria === "restaurantes" || form.categoria === "cafeteria";
  const esHospedaje = form.categoria === "hospedaje";
  const hayCambios = hayDiferencias(form, original);

  const guardar = async () => {
    if (!form.nombre.trim()) {
      toast.error("El nombre no puede quedar vacío");
      return;
    }
    setGuardando(true);
    const vacioANull = (s: string) => s.trim() || null;
    const { error } = await supabase.from("comercios").update({
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      slogan: vacioANull(form.slogan),
      descripcion: vacioANull(form.descripcion),
      whatsapp: vacioANull(form.whatsapp),
      telefono: vacioANull(form.telefono),
      instagram: vacioANull(form.instagram),
      facebook: vacioANull(form.facebook),
      direccion: vacioANull(form.direccion),
      horario: vacioANull(form.horario),
      mapa_iframe: vacioANull(form.mapa_iframe),
      amenidades: form.amenidades,
    }).eq("id", comercio.id);
    setGuardando(false);
    if (error) toast.error("No se pudo guardar: " + error.message);
    else {
      toast.success("Cambios guardados");
      refrescar();
    }
  };

  const cambiarPortada = async (archivo: File) => {
    setSubiendo("portada");
    const url = await subirFoto(`${comercio.user_id}/comercios/${comercio.id}`, archivo);
    if (url) await supabase.from("comercios").update({ foto_url: url }).eq("id", comercio.id);
    setSubiendo("");
    if (!url) return toast.error("No se pudo subir la foto");
    toast.success("Foto de portada actualizada");
    refrescar();
  };

  const agregarFotos = async (archivos: File[], tipo: "galeria" | "carta") => {
    setSubiendo(tipo);
    let fallas = 0;
    const libres = [-1, -2, -3, -4].filter((o) => !carta.some((c) => c.orden === o));
    for (const [i, archivo] of archivos.entries()) {
      const orden = tipo === "carta" ? libres[i] : 0;
      if (orden === undefined) break;
      const url = await subirFoto(`${comercio.user_id}/comercios/${comercio.id}`, archivo);
      if (!url) { fallas++; continue; }
      await supabase.from("comercio_imagenes").insert({ comercio_id: comercio.id, foto_url: url, orden } as any);
    }
    setSubiendo("");
    if (fallas) toast.error(`No se pudieron subir ${fallas} foto(s)`);
    refetch();
  };

  const quitarFoto = async (id: string) => {
    await supabase.from("comercio_imagenes").delete().eq("id", id);
    refetch();
  };

  const eliminar = async () => {
    const { error } = await supabase.from("comercios").delete().eq("id", comercio.id);
    if (error) return void toast.error("No se pudo eliminar: " + error.message);
    toast.success("Ficha eliminada");
    refrescar();
    navigate("/dashboard");
  };

  return (
    <PanelLayout
      titulo="Mi negocio"
      subtitulo={comercio.nombre}
      acciones={
        <Link to={`/comercio/${comercio.id}`} target="_blank" className="inline-flex items-center gap-1.5 rounded-full ring-1 ring-black/10 bg-card px-4 py-2 text-sm font-semibold hover:ring-primary">
          <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver mi página
        </Link>
      }
    >
      <SaltarA
        partes={[
          { id: "parte-portada", texto: "Portada" },
          { id: "parte-basico", texto: "Lo básico" },
          { id: "parte-contacto", texto: "Contacto" },
          { id: "parte-horario", texto: "Horario" },
          ...(esHospedaje ? [{ id: "parte-comodidades", texto: "Comodidades" }] : []),
          { id: "parte-fotos", texto: "Fotos" },
          ...(!esHospedaje ? [{ id: "parte-carta", texto: esRestaurante ? "Carta" : "Productos" }] : []),
        ]}
      />

      <Seccion id="parte-portada" titulo="Foto de portada" descripcion="Es lo primero que ven los turistas. Usa una foto horizontal y luminosa.">
        <FotoPortada url={comercio.foto_url} onElegir={cambiarPortada} subiendo={subiendo === "portada"} />
      </Seccion>

      <Seccion id="parte-basico" titulo="Lo básico">
        <Texto id="nombre" etiqueta="Nombre" valor={form.nombre} onCambio={set("nombre")} maximo={120} />
        <Opciones id="categoria" etiqueta="Tipo de negocio" valor={form.categoria} onCambio={set("categoria")} opciones={CATEGORIAS} />
        <Texto id="slogan" etiqueta="Frase corta" opcional valor={form.slogan} onCambio={set("slogan")} placeholder="Ej: La mejor vista de la bahía" maximo={120} />
        <Texto
          id="descripcion"
          etiqueta="Descripción"
          valor={form.descripcion}
          onCambio={set("descripcion")}
          lineas={5}
          placeholder="Cuenta qué ofreces, qué te hace especial y lo que el turista debe saber."
        />
      </Seccion>

      <Seccion id="parte-contacto" titulo="Contacto y ubicación" descripcion="Los turistas te escriben directo por WhatsApp desde tu página.">
        <div className="grid sm:grid-cols-2 gap-4">
          <Texto id="whatsapp" etiqueta="WhatsApp" tipo="tel" valor={form.whatsapp} onCambio={set("whatsapp")} placeholder="+56 9 1234 5678" />
          <Texto id="telefono" etiqueta="Teléfono" opcional tipo="tel" valor={form.telefono} onCambio={set("telefono")} placeholder="+56 9 1234 5678" />
        </div>
        <Texto id="direccion" etiqueta="Dirección" valor={form.direccion} onCambio={set("direccion")} placeholder="Ej: Av. Costanera 123" />
        <div className="grid sm:grid-cols-2 gap-4">
          <Texto id="instagram" etiqueta="Instagram" opcional valor={form.instagram} onCambio={set("instagram")} placeholder="@tunegocio" />
          <Texto id="facebook" etiqueta="Facebook" opcional valor={form.facebook} onCambio={set("facebook")} placeholder="tunegocio" />
        </div>
        <CampoMapa valor={form.mapa_iframe} onCambio={set("mapa_iframe")} />
      </Seccion>

      <Seccion id="parte-horario" titulo="Horario" descripcion="Marca los días que abres y elige la hora. Los días sin marcar aparecerán como cerrados.">
        <SelectorHorario
          etiqueta="¿Cuándo abres?"
          valor={form.horario}
          onCambio={set("horario")}
          ejemploNota={esHospedaje ? "Ej: Check-in desde las 15:00" : "Ej: Festivos cerrado"}
        />
      </Seccion>

      {esHospedaje && (
        <Seccion id="parte-comodidades" titulo="Comodidades" descripcion="Marca lo que ofreces.">
          <div className="flex flex-wrap gap-2">
            {AMENIDADES.map((a) => {
              const activa = form.amenidades.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={activa}
                  onClick={() => setForm((f) => ({ ...f, amenidades: activa ? f.amenidades.filter((x) => x !== a) : [...f.amenidades, a] }))}
                  className={`rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${activa ? "bg-primary text-primary-foreground ring-primary" : "ring-black/15 hover:ring-primary"}`}
                >
                  {a}
                </button>
              );
            })}
          </div>
        </Seccion>
      )}

      <Seccion id="parte-fotos" titulo="Más fotos" descripcion="El interior, los platos, las habitaciones, la vista… Se guardan al instante.">
        <GaleriaFotos fotos={galeria} onAgregar={(f) => agregarFotos(f, "galeria")} onQuitar={quitarFoto} subiendo={subiendo === "galeria"} />
      </Seccion>

      {!esHospedaje && <div id="parte-carta" className="scroll-mt-24"><EditorCarta comercioId={comercio.id} categoria={form.categoria} /></div>}

      {esRestaurante && (
        <Seccion id="parte-carta-impresa" titulo="Fotos de tu carta impresa" descripcion="Opcional: hasta 4 fotos de tu menú. Se guardan al instante.">
          <GaleriaFotos fotos={carta} maximo={4} textoAgregar={`Agregar (${carta.length}/4)`} onAgregar={(f) => agregarFotos(f, "carta")} onQuitar={quitarFoto} subiendo={subiendo === "carta"} />
        </Seccion>
      )}

      <ZonaEliminar nombre={comercio.nombre} onEliminar={eliminar} />

      <BarraGuardar hayCambios={hayCambios} guardando={guardando} onGuardar={guardar} />
    </PanelLayout>
  );
}
