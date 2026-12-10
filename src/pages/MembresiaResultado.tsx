import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MembresiaResultado() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [status, setStatus] = useState<string>("pending");
  const [demora, setDemora] = useState(false);

  // Si la verificación tarda, ofrecemos ir al panel sin esperar.
  useEffect(() => {
    const t = setTimeout(() => setDemora(true), 12000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const checkMembership = async () => {
      try {
        const membershipId = searchParams.get("membership_id");
        const urlStatus = searchParams.get("status");

        // Poll for membership activation. MercadoPago can redirect back before
        // its webhook reaches Supabase, so we also ask the webhook function to
        // sync directly against MercadoPago when we have the membership id.
        for (let attempt = 0; attempt < 20 && !cancelled; attempt++) {
          let currentEstado: string | null = null;

          if (membershipId) {
            const { data: syncData } = await supabase.functions.invoke("mercadopago-webhook", {
              body: {
                action: "sync_membership",
                membership_id: membershipId,
              },
            });
            currentEstado = syncData?.estado ?? null;
          }

          if (!currentEstado) {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
              const { data } = await supabase
                .from("membresias")
                .select("estado")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })
                .limit(1)
                .maybeSingle();
              currentEstado = data?.estado ?? null;
            }
          }

          if (currentEstado === "activa") {
            if (!cancelled) setStatus("approved");
            return;
          }

          if (currentEstado === "rechazada") {
            if (!cancelled) setStatus("failure");
            return;
          }

          await new Promise((resolve) => setTimeout(resolve, 3000));
        }

        // Never show failure just because the webhook is delayed. Only show
        // failure when MercadoPago/database explicitly reports rejection.
        if (!cancelled) {
          setStatus(urlStatus === "rejected" || urlStatus === "failure" ? "failure" : "pending");
        }
      } catch (err) {
        console.error("Error checking membership:", err);
        if (!cancelled) setStatus("pending");
      } finally {
        if (!cancelled) setChecking(false);
      }
    };

    checkMembership();

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  const config: Record<string, { icon: typeof CheckCircle; title: string; desc: string; color: string }> = {
    approved: {
      icon: CheckCircle,
      title: "¡Pago exitoso!",
      desc: "Tu membresía ha sido activada. Ya puedes configurar tu negocio desde el panel.",
      color: "text-green-500",
    },
    failure: {
      icon: XCircle,
      title: "Error en el pago",
      desc: "No se pudo procesar tu pago. Intenta nuevamente desde tu panel.",
      color: "text-red-500",
    },
    pending: {
      icon: Clock,
      title: "Pago pendiente",
      desc: "Tu pago está siendo procesado. Esto puede tardar unos minutos. Revisa tu panel más tarde.",
      color: "text-yellow-500",
    },
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 text-center space-y-4">
            <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin" />
            <h1 className="text-2xl font-bold text-foreground">Verificando tu pago...</h1>
            <p className="text-muted-foreground">Esto puede tardar unos segundos</p>
            {demora && (
              <div className="space-y-3 pt-2">
                <p className="text-sm text-muted-foreground">
                  Mercado Pago está tardando en confirmar. Tu pago no se pierde: la membresía se activará sola en tu panel.
                </p>
                <Button variant="outline" onClick={() => navigate("/dashboard")}>
                  Ir a mi panel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  const info = config[status] || config.pending;
  const Icon = info.icon;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 text-center space-y-4">
          <Icon className={`w-16 h-16 mx-auto ${info.color}`} />
          <h1 className="text-2xl font-bold text-foreground">{info.title}</h1>
          <p className="text-muted-foreground">{info.desc}</p>
          <Button onClick={() => navigate("/dashboard")} className="mt-4">
            Ir a mi panel
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
