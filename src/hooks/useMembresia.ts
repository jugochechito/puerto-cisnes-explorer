import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Membresía vigente del usuario (o null).
 * Si no hay una activa pero sí un pago pendiente, le pregunta a Mercado Pago si ya se autorizó:
 * así se activa aunque el aviso automático (webhook) no haya llegado.
 */
export function useMembresiaActiva(userId: string | undefined) {
  return useQuery({
    queryKey: ["mi-membresia", userId],
    enabled: !!userId,
    queryFn: async () => {
      const buscarActiva = async () => {
        const { data } = await (supabase.from("membresias").select("*") as any)
          .eq("user_id", userId)
          .eq("estado", "activa")
          .gte("fecha_fin", new Date().toISOString())
          .order("fecha_fin", { ascending: false })
          .limit(1)
          .maybeSingle();
        return data;
      };

      const activa = await buscarActiva();
      if (activa) return activa;

      const { data: pendiente } = await (supabase.from("membresias").select("id") as any)
        .eq("user_id", userId)
        .eq("estado", "pendiente")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!pendiente) return null;

      const { data: sync } = await supabase.functions.invoke("mercadopago-webhook", {
        body: { action: "sync_membership", membership_id: pendiente.id },
      });
      return sync?.estado === "activa" ? await buscarActiva() : null;
    },
  });
}

export const fechaLarga = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }) : "—";
