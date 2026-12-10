import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { Cargando, PanelLayout, Seccion, useSesion } from "./Panel";
import { useMembresiaActiva } from "@/hooks/useMembresia";

/**
 * Envuelve los editores: exige sesión y membresía activa.
 * Sin membresía muestra un aviso con el botón para activarla.
 */
type Tipo = "comercio" | "transporte" | "servicio";
const TABLAS = { comercio: "comercios", transporte: "transporte", servicio: "servicios_turisticos" } as const;

export default function ConMembresia({ titulo, tipo, children }: { titulo: string; tipo: Tipo; children: (session: Session) => ReactNode }) {
  const { session, cargando } = useSesion();
  const userId = session?.user.id;
  const { data: membresia, isLoading } = useMembresiaActiva(userId);

  // Una ficha por cuenta: si ya tiene una de otro tipo, no dejamos crear otra.
  const { data: otraFicha, isLoading: buscandoOtra } = useQuery({
    queryKey: ["otra-ficha", tipo, userId],
    gcTime: 0, // siempre consultar de nuevo (pudo haber borrado su ficha recién)
    enabled: !!userId,
    queryFn: async () => {
      for (const t of Object.keys(TABLAS) as Tipo[]) {
        if (t === tipo) continue;
        const { data } = await (supabase.from(TABLAS[t]).select("nombre") as any).eq("user_id", userId).maybeSingle();
        if (data) return data.nombre as string;
      }
      return null;
    },
  });

  if (cargando || !session || isLoading || buscandoOtra) return <Cargando />;

  if (otraFicha) {
    return (
      <PanelLayout titulo={titulo}>
        <Seccion titulo="Ya tienes una ficha" descripcion={<>Tu cuenta ya tiene la ficha “{otraFicha}”. Cada cuenta puede tener una sola.</>}>
          <Link to="/dashboard" className="inline-block rounded-full bg-primary text-primary-foreground font-semibold px-6 py-3 hover:opacity-90">
            Ir a mi panel
          </Link>
        </Seccion>
      </PanelLayout>
    );
  }

  if (!membresia) {
    return (
      <PanelLayout titulo={titulo}>
        <Seccion titulo="Primero activa tu membresía" descripcion="Con la membresía activa podrás crear tu ficha y aparecer en la guía.">
          <Link to="/membresia" className="inline-block rounded-full bg-primary text-primary-foreground font-semibold px-6 py-3 hover:opacity-90">
            Activar membresía
          </Link>
        </Seccion>
      </PanelLayout>
    );
  }

  return <>{children(session)}</>;
}
