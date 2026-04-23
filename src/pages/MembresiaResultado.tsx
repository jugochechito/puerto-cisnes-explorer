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

  useEffect(() => {
    const checkMembership = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setStatus("failure");
          setChecking(false);
          return;
        }

        // Poll for membership activation (webhook may take a few seconds)
        let attempts = 0;
        const maxAttempts = 10;
        
        const poll = async (): Promise<string> => {
          const { data } = await supabase
            .from("membresias")
            .select("estado")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

          if (data?.estado === "activa") return "approved";
          if (data?.estado === "rechazada") return "failure";
          
          attempts++;
          if (attempts < maxAttempts) {
            await new Promise(r => setTimeout(r, 3000));
            return poll();
          }
          
          // After polling, if still pending, show pending status
          return data?.estado === "pendiente" ? "pending" : "pending";
        };

        const result = await poll();
        setStatus(result);
      } catch (err) {
        console.error("Error checking membership:", err);
        // Fallback to URL param
        setStatus(searchParams.get("status") || "pending");
      } finally {
        setChecking(false);
      }
    };

    checkMembership();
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
