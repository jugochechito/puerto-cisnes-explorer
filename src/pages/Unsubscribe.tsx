import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

type Status = "loading" | "valid" | "already" | "invalid" | "success" | "error";

const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>("loading");
  const [theme] = useGlassTheme();

  useEffect(() => {
    if (!token) {
      setStatus("invalid");
      return;
    }
    fetch(`${SUPABASE_URL}/functions/v1/handle-email-unsubscribe?token=${token}`, {
      headers: { apikey: SUPABASE_KEY },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.valid === false && data.reason === "already_unsubscribed") {
          setStatus("already");
        } else if (data.valid) {
          setStatus("valid");
        } else {
          setStatus("invalid");
        }
      })
      .catch(() => setStatus("error"));
  }, [token]);

  const handleUnsubscribe = async () => {
    if (!token) return;
    try {
      const { data } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (data?.success) {
        setStatus("success");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="theme-glass min-h-screen flex items-center justify-center p-4" data-theme={theme}>
      <Seo title="Darse de baja" description="Darse de baja de los correos de Puerto Cisnes Turismo." noindex />
      <div className="max-w-md w-full bg-card rounded-xl p-8 text-center shadow-lg border border-border">
        {status === "loading" && (
          <p className="text-muted-foreground">Verificando...</p>
        )}
        {status === "valid" && (
          <>
            <h1 className="text-xl font-bold text-foreground mb-4">
              Cancelar suscripción
            </h1>
            <p className="text-muted-foreground mb-6">
              ¿Estás seguro de que deseas dejar de recibir correos de PuertoCisnes.cl?
            </p>
            <button
              onClick={handleUnsubscribe}
              className="bg-destructive text-destructive-foreground px-6 py-2 rounded-lg hover:opacity-90 transition"
            >
              Confirmar cancelación
            </button>
          </>
        )}
        {status === "already" && (
          <>
            <h1 className="text-xl font-bold text-foreground mb-4">Ya cancelaste tu suscripción</h1>
            <p className="text-muted-foreground">No recibirás más correos de nuestra parte.</p>
          </>
        )}
        {status === "success" && (
          <>
            <h1 className="text-xl font-bold text-foreground mb-4">✅ Suscripción cancelada</h1>
            <p className="text-muted-foreground">No recibirás más correos de PuertoCisnes.cl.</p>
          </>
        )}
        {status === "invalid" && (
          <>
            <h1 className="text-xl font-bold text-foreground mb-4">Enlace inválido</h1>
            <p className="text-muted-foreground">Este enlace no es válido o ha expirado.</p>
          </>
        )}
        {status === "error" && (
          <>
            <h1 className="text-xl font-bold text-foreground mb-4">Error</h1>
            <p className="text-muted-foreground">Ocurrió un error. Intenta nuevamente más tarde.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default Unsubscribe;
