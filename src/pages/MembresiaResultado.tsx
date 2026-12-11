import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

type Estado = "verificando" | "aprobado" | "rechazado" | "pendiente";

export default function MembresiaResultado() {
  const [params] = useSearchParams();
  const [estado, setEstado] = useState<Estado>("verificando");
  const [demora, setDemora] = useState(false);
  const [theme] = useGlassTheme();

  // Si la verificación tarda, ofrecemos ir al panel sin esperar.
  useEffect(() => {
    const t = setTimeout(() => setDemora(true), 12000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelado = false;
    const membershipId = params.get("membership_id");
    const estadoUrl = params.get("status");

    (async () => {
      try {
        // Mercado Pago puede volver antes de que llegue su aviso: preguntamos varias veces.
        for (let intento = 0; intento < 20 && !cancelado; intento++) {
          let actual: string | null = null;
          if (membershipId) {
            const { data } = await supabase.functions.invoke("mercadopago-webhook", {
              body: { action: "sync_membership", membership_id: membershipId },
            });
            actual = data?.estado ?? null;
          }
          if (!actual) {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              const { data } = await supabase.from("membresias").select("estado").eq("user_id", user.id)
                .order("created_at", { ascending: false }).limit(1).maybeSingle();
              actual = data?.estado ?? null;
            }
          }
          if (actual === "activa") { if (!cancelado) setEstado("aprobado"); return; }
          if (actual === "rechazada") { if (!cancelado) setEstado("rechazado"); return; }
          await new Promise((r) => setTimeout(r, 3000));
        }
        if (!cancelado) setEstado(estadoUrl === "rejected" || estadoUrl === "failure" ? "rechazado" : "pendiente");
      } catch (err) {
        console.error("Error al verificar el pago:", err);
        if (!cancelado) setEstado("pendiente");
      }
    })();

    return () => { cancelado = true; };
  }, [params]);

  const vistas = {
    verificando: { icon: Loader2, color: "text-primary animate-spin", titulo: "Verificando tu pago…", texto: "Esto toma unos segundos." },
    aprobado: { icon: CheckCircle2, color: "text-primary", titulo: "¡Pago aprobado!", texto: "Tu membresía está activa. Ahora crea tu ficha con fotos y datos." },
    pendiente: { icon: Clock, color: "text-accent", titulo: "Pago en proceso", texto: "Mercado Pago aún no lo confirma. Tu membresía se activará sola; revisa tu panel en unos minutos." },
    rechazado: { icon: XCircle, color: "text-destructive", titulo: "El pago no se completó", texto: "No se hizo ningún cobro. Puedes intentarlo de nuevo desde tu panel." },
  } as const;
  const v = vistas[estado];
  const mostrarBoton = estado !== "verificando" || demora;

  return (
    <div className="theme-glass min-h-screen flex items-center justify-center p-4" data-theme={theme}>
      <Seo title="Resultado de tu pago" description="Resultado del pago de tu membresía en Puerto Cisnes Turismo." noindex />
      <div className="max-w-md w-full rounded-3xl bg-card ring-1 ring-black/5 shadow-md p-8 text-center">
        <v.icon className={`w-16 h-16 mx-auto mb-4 ${v.color}`} aria-hidden="true" />
        <h1 className="font-heading text-2xl font-bold mb-2">{v.titulo}</h1>
        <p className="text-muted-foreground">{v.texto}</p>
        {estado === "verificando" && demora && (
          <p className="text-sm text-muted-foreground mt-3">Está tardando más de lo normal. Tu pago no se pierde: puedes ir a tu panel y la membresía se activará sola.</p>
        )}
        {mostrarBoton && (
          <Link to="/dashboard" className="inline-block mt-6 rounded-full bg-primary text-primary-foreground font-semibold px-7 py-3 hover:opacity-90">
            {estado === "aprobado" ? "Crear mi ficha" : "Ir a mi panel"}
          </Link>
        )}
      </div>
    </div>
  );
}
