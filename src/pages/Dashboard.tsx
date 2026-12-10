import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Bus, Check, CheckCircle2, ChevronRight, Circle, Compass, ExternalLink, ImageIcon, PencilLine, Share2, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Cargando, PanelLayout, Seccion, useSesion } from "@/components/panel/Panel";
import { fechaLarga, useMembresiaActiva } from "@/hooks/useMembresia";
import { precioFormateado } from "@/lib/membresia";
import type { Session } from "@supabase/supabase-js";

const TIPOS = {
  comercio: { etiqueta: "Comercio", editar: "/mi-negocio", publica: "/comercio/" },
  transporte: { etiqueta: "Transporte", editar: "/mi-transporte", publica: "/transporte/" },
  servicio: { etiqueta: "Servicio turístico", editar: "/mi-servicio-turistico", publica: "/servicio-turistico/" },
} as const;

const OPCIONES = [
  { tipo: "comercio", titulo: "Comercio", texto: "Restaurante, hospedaje, tienda, almacén…", icon: Store },
  { tipo: "servicio", titulo: "Servicio turístico", texto: "Tours, kayak, pesca, cabalgatas…", icon: Compass },
  { tipo: "transporte", titulo: "Transporte", texto: "Traslados por tierra o por mar", icon: Bus },
] as const;

export default function Dashboard() {
  const { session, cargando } = useSesion();
  if (cargando || !session) return <Cargando />;
  return <Panel session={session} />;
}

function Panel({ session }: { session: Session }) {
  const navigate = useNavigate();
  const userId = session.user.id;

  const { data: perfil, isLoading: cargandoPerfil } = useQuery({
    queryKey: ["mi-perfil", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("perfiles" as any).select("*") as any).eq("user_id", userId).maybeSingle();
      return data;
    },
  });

  useEffect(() => {
    if (!cargandoPerfil && !perfil) navigate("/completar-perfil");
  }, [cargandoPerfil, perfil, navigate]);

  const { data: membresia, isLoading: cargandoMembresia } = useMembresiaActiva(userId);

  const { data: ficha, isLoading: cargandoFicha } = useQuery({
    queryKey: ["user-existing-service", userId],
    enabled: !!membresia,
    queryFn: async () => {
      const [{ data: comercio }, { data: transporte }, { data: servicio }] = await Promise.all([
        (supabase.from("comercios").select("*") as any).eq("user_id", userId).maybeSingle(),
        (supabase.from("transporte").select("*") as any).eq("user_id", userId).maybeSingle(),
        (supabase.from("servicios_turisticos").select("*") as any).eq("user_id", userId).maybeSingle(),
      ]);
      if (comercio) return { tipo: "comercio" as const, datos: comercio };
      if (servicio) return { tipo: "servicio" as const, datos: servicio };
      if (transporte) return { tipo: "transporte" as const, datos: transporte };
      return null;
    },
  });

  if (cargandoPerfil || cargandoMembresia || (membresia && cargandoFicha)) return <Cargando />;

  const nombre = perfil?.nombre ? `, ${perfil.nombre}` : "";

  return (
    <PanelLayout titulo={`Hola${nombre}`} subtitulo="Desde aquí administras tu página en la guía de Puerto Cisnes." volver={false}>
      {!membresia ? (
        <SinMembresia />
      ) : !ficha ? (
        <ElegirTipo />
      ) : (
        <MiFicha tipo={ficha.tipo} datos={ficha.datos} />
      )}

      {membresia && <MiMembresia membresia={membresia} />}
    </PanelLayout>
  );
}

/** Pasos para empezar: cuenta lista, falta activar la membresía. */
function SinMembresia() {
  const pasos = [
    { titulo: "Crea tu cuenta", hecho: true },
    { titulo: "Activa tu membresía", hecho: false, actual: true },
    { titulo: "Completa tu ficha con fotos y datos", hecho: false },
  ];
  return (
    <Seccion titulo="Empieza en 3 pasos" descripcion="Tu negocio aparecerá en la guía cuando completes los pasos.">
      <ol className="space-y-3">
        {pasos.map((p, i) => (
          <li key={p.titulo} className="flex items-center gap-3">
            <span
              className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${
                p.hecho ? "bg-primary text-primary-foreground" : p.actual ? "ring-2 ring-primary text-primary" : "bg-muted text-muted-foreground"
              }`}
            >
              {p.hecho ? <Check className="w-4 h-4" aria-label="Listo" /> : i + 1}
            </span>
            <span className={p.hecho ? "text-muted-foreground line-through" : p.actual ? "font-semibold" : "text-muted-foreground"}>{p.titulo}</span>
          </li>
        ))}
      </ol>

      <div className="rounded-xl bg-secondary p-4 flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[10rem]">
          <p className="text-sm text-muted-foreground">Membresía mensual</p>
          <p><span className="font-heading text-3xl font-bold">{precioFormateado()}</span> <span className="text-muted-foreground">CLP / mes</span></p>
        </div>
        <Link to="/membresia" className="rounded-full bg-primary text-primary-foreground font-semibold px-6 py-3 hover:opacity-90">
          Activar membresía
        </Link>
      </div>
      <p className="text-xs text-muted-foreground">Pago seguro con Mercado Pago. Puedes cancelar cuando quieras.</p>
    </Seccion>
  );
}

/** Con membresía y sin ficha: elegir qué tipo de negocio crear. */
function ElegirTipo() {
  const navigate = useNavigate();
  return (
    <Seccion titulo="Crea tu ficha" descripcion="¿Qué tipo de negocio tienes? Puedes tener una ficha por cuenta.">
      <div className="grid gap-3">
        {OPCIONES.map((o) => (
          <button
            key={o.tipo}
            onClick={() => navigate(TIPOS[o.tipo].editar)}
            className="group flex items-center gap-4 rounded-xl ring-1 ring-black/10 p-4 text-left hover:ring-2 hover:ring-primary transition"
          >
            <span className="w-12 h-12 shrink-0 rounded-xl bg-secondary text-primary flex items-center justify-center">
              <o.icon className="w-6 h-6" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-semibold">{o.titulo}</span>
              <span className="block text-sm text-muted-foreground">{o.texto}</span>
            </span>
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
          </button>
        ))}
      </div>
    </Seccion>
  );
}

/** La ficha del negocio: resumen, qué le falta y accesos para editar y ver. */
function MiFicha({ tipo, datos }: { tipo: keyof typeof TIPOS; datos: any }) {
  const info = TIPOS[tipo];
  // Lo que hace que una ficha atraiga turistas. Solo se cuenta lo que ese tipo de ficha tiene.
  const pasos = [
    { hecho: !!datos.foto_url, texto: "Foto de portada" },
    { hecho: !!datos.descripcion, texto: "Descripción" },
    { hecho: !!(datos.whatsapp || datos.telefono), texto: "WhatsApp o teléfono" },
    "direccion" in datos && { hecho: !!datos.direccion, texto: "Dirección" },
    "horario" in datos && { hecho: !!datos.horario, texto: "Horario" },
  ].filter(Boolean) as { hecho: boolean; texto: string }[];
  const listos = pasos.filter((p) => p.hecho).length;
  const completa = listos === pasos.length;
  const [copiado, setCopiado] = useState(false);
  const enlace = `${window.location.origin}${info.publica}${datos.id}`;

  const compartir = async () => {
    if (navigator.share) {
      try { await navigator.share({ title: datos.nombre, url: enlace }); } catch { /* cancelado */ }
      return;
    }
    await navigator.clipboard.writeText(enlace);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <Seccion>
      <div className="flex gap-4 items-center">
        <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 overflow-hidden rounded-xl bg-muted flex items-center justify-center">
          {datos.foto_url ? (
            <img src={datos.foto_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <ImageIcon className="w-8 h-8 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{info.etiqueta}</p>
          <h2 className="font-heading text-2xl font-bold truncate">{datos.nombre}</h2>
          <p className="text-sm text-primary font-semibold flex items-center gap-1 mt-0.5">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Publicada en la guía
          </p>
        </div>
      </div>

      <div className={`rounded-xl p-4 ${completa ? "bg-primary/10" : "bg-accent/10"}`}>
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="text-sm font-semibold">{completa ? "¡Tu ficha está completa!" : "Completa tu ficha para que más turistas te elijan"}</p>
          <span className="text-sm font-semibold tabular-nums shrink-0">{listos} de {pasos.length}</span>
        </div>
        <div className="h-2 rounded-full bg-black/10 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={pasos.length} aria-valuenow={listos} aria-label="Avance de tu ficha">
          <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${(listos / pasos.length) * 100}%` }} />
        </div>
        {!completa && (
          <ul className="mt-3 grid sm:grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            {pasos.map((p) => (
              <li key={p.texto} className={`flex items-center gap-2 ${p.hecho ? "text-muted-foreground line-through" : "font-medium"}`}>
                {p.hecho
                  ? <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  : <Circle className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />}
                {p.texto}
                <span className="sr-only">{p.hecho ? "(listo)" : "(falta)"}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <Link to={info.editar} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-semibold px-6 py-3 hover:opacity-90">
          <PencilLine className="w-4 h-4" aria-hidden="true" /> Editar mi ficha
        </Link>
        <Link
          to={info.publica + datos.id}
          target="_blank"
          className="inline-flex items-center justify-center gap-2 rounded-full ring-1 ring-black/10 bg-card font-semibold px-6 py-3 hover:ring-primary"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" /> Ver mi página
        </Link>
        <button
          onClick={compartir}
          className="inline-flex items-center justify-center gap-2 rounded-full ring-1 ring-black/10 bg-card font-semibold px-6 py-3 hover:ring-primary"
        >
          {copiado ? <Check className="w-4 h-4 text-primary" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
          {copiado ? "Enlace copiado" : "Compartir"}
        </button>
      </div>
    </Seccion>
  );
}

function MiMembresia({ membresia }: { membresia: any }) {
  const dias = membresia.fecha_fin ? Math.ceil((new Date(membresia.fecha_fin).getTime() - Date.now()) / 86_400_000) : 0;
  return (
    <Seccion titulo="Mi membresía">
      <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div className="rounded-xl bg-muted/50 p-3">
          <dt className="text-muted-foreground">Estado</dt>
          <dd className="font-semibold text-primary flex items-center gap-1"><CheckCircle2 className="w-4 h-4" aria-hidden="true" /> Activa</dd>
        </div>
        <div className="rounded-xl bg-muted/50 p-3">
          <dt className="text-muted-foreground">Valor</dt>
          <dd className="font-semibold">${Number(membresia.monto).toLocaleString("es-CL")} al mes</dd>
        </div>
        <div className="rounded-xl bg-muted/50 p-3">
          <dt className="text-muted-foreground">{membresia.auto_recurrente ? "Próximo cobro" : "Vence"}</dt>
          <dd className="font-semibold">{fechaLarga(membresia.fecha_fin)}{dias > 0 && <span className="font-normal text-muted-foreground"> · en {dias} {dias === 1 ? "día" : "días"}</span>}</dd>
        </div>
      </dl>
      <p className="text-xs text-muted-foreground">
        {membresia.auto_recurrente
          ? "Se renueva sola cada mes con Mercado Pago. Para cancelarla, entra a tu cuenta de Mercado Pago → Suscripciones."
          : "Renueva antes de la fecha para seguir apareciendo en la guía."}
      </p>
    </Seccion>
  );
}
