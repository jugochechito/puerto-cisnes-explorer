import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Cargando, PanelLayout, Seccion, Texto, useSesion } from "@/components/panel/Panel";

export default function CompletarPerfil() {
  const navigate = useNavigate();
  const { session, cargando } = useSesion();
  const [revisando, setRevisando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [telefono, setTelefono] = useState("+56 9 ");
  const [descripcion, setDescripcion] = useState("");

  useEffect(() => {
    if (!session) return;
    // Si entró con Google, ya conocemos su nombre: lo dejamos escrito (puede cambiarlo).
    const meta = session.user.user_metadata ?? {};
    const [primero, ...resto] = String(meta.full_name ?? meta.name ?? "").trim().split(/\s+/);
    setNombre(meta.given_name ?? primero ?? "");
    setApellido(meta.family_name ?? resto.join(" "));
    supabase.from("perfiles" as any).select("id").eq("user_id", session.user.id).maybeSingle().then(({ data }) => {
      if (data) navigate("/dashboard");
      else setRevisando(false);
    });
  }, [session, navigate]);

  if (cargando || !session || revisando) return <Cargando />;

  const soloDigitos = telefono.replace(/\D/g, "");

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !apellido.trim() || !descripcion.trim()) {
      toast.error("Completa tu nombre, apellido y qué ofreces");
      return;
    }
    if (!soloDigitos.startsWith("56") || soloDigitos.length < 11) {
      toast.error("Revisa el teléfono: debe ser como +56 9 1234 5678");
      return;
    }
    setGuardando(true);
    const { error } = await (supabase.from("perfiles" as any).insert({
      user_id: session.user.id,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: session.user.email ?? "",
      telefono: telefono.trim(),
      descripcion_servicio: descripcion.trim(),
    }) as any);
    setGuardando(false);
    if (error) {
      toast.error("No se pudo guardar: " + error.message);
      return;
    }
    toast.success("¡Listo! Tu perfil quedó guardado");
    navigate("/dashboard");
  };

  return (
    <PanelLayout titulo="Cuéntanos de ti" subtitulo="Solo lo usamos para contactarte; no se muestra en la guía." volver={false}>
      <form onSubmit={guardar}>
        <Seccion>
          <div className="grid sm:grid-cols-2 gap-4">
            <Texto id="nombre" etiqueta="Nombre" valor={nombre} onCambio={setNombre} placeholder="Tu nombre" />
            <Texto id="apellido" etiqueta="Apellido" valor={apellido} onCambio={setApellido} placeholder="Tu apellido" />
          </div>
          <Texto id="telefono" etiqueta="Teléfono" tipo="tel" valor={telefono} onCambio={setTelefono} placeholder="+56 9 1234 5678" />
          <Texto
            id="descripcion"
            etiqueta="¿Qué ofreces?"
            valor={descripcion}
            onCambio={setDescripcion}
            lineas={3}
            placeholder="Ej: Tengo una cabaña frente al mar / Hago tours en kayak"
            ayuda="Una o dos frases bastan."
          />
          <p className="text-sm text-muted-foreground">Correo de la cuenta: <strong className="text-foreground">{session.user.email}</strong></p>
          <button type="submit" disabled={guardando} className="w-full rounded-full bg-primary text-primary-foreground font-semibold py-3 hover:opacity-90 disabled:opacity-50">
            {guardando ? "Guardando…" : "Continuar"}
          </button>
        </Seccion>
      </form>
    </PanelLayout>
  );
}
