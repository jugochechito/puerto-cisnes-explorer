import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";
import { Check, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Cargando, PanelLayout, Seccion, Texto, useSesion } from "@/components/panel/Panel";
import { precioFormateado } from "@/lib/membresia";
import { useMembresiaActiva } from "@/hooks/useMembresia";

const correoValido = z.string().trim().email().max(255);

const INCLUYE = [
  "Tu propia página en la guía, con fotos y descripción",
  "Botón directo a tu WhatsApp y teléfono",
  "Carta o lista de productos con precios",
  "Reseñas y estrellas de los turistas",
];

export default function Membresia() {
  const navigate = useNavigate();
  const { session, cargando } = useSesion();
  const { data: activa, isLoading: cargandoMembresia } = useMembresiaActiva(session?.user.id);
  const [correo, setCorreo] = useState("");
  const [otroPagador, setOtroPagador] = useState(false);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (session?.user.email) setCorreo(session.user.email);
  }, [session]);

  // Si ya tiene una membresía activa, no tiene sentido pagar de nuevo.
  useEffect(() => {
    if (activa) {
      toast.info("Tu membresía ya está activa");
      navigate("/dashboard");
    }
  }, [activa, navigate]);

  if (cargando || !session || cargandoMembresia) return <Cargando />;

  const valido = correoValido.safeParse(correo).success;

  const pagar = async () => {
    if (!valido) {
      toast.error("Revisa el correo de Mercado Pago");
      return;
    }
    setEnviando(true);
    try {
      const { data, error } = await supabase.functions.invoke("crear-preferencia-mercadopago", {
        body: { payer_email_mp: correo.trim() },
      });
      if (error) throw error;
      if (!data?.init_point) throw new Error("No se recibió el enlace de pago");
      window.location.href = data.init_point;
    } catch (err: any) {
      console.error(err);
      toast.error("No se pudo abrir el pago: " + (err.message || "intenta nuevamente"));
      setEnviando(false);
    }
  };

  return (
    <PanelLayout titulo="Activa tu membresía" subtitulo="Un pago mensual para aparecer en la guía de Puerto Cisnes.">
      <Seccion>
        <div className="flex items-end gap-2">
          <span className="font-heading text-5xl font-bold">{precioFormateado()}</span>
          <span className="text-muted-foreground pb-1.5">CLP al mes</span>
        </div>
        <ul className="space-y-2.5">
          {INCLUYE.map((t) => (
            <li key={t} className="flex gap-2.5">
              <Check className="w-5 h-5 text-primary shrink-0" aria-hidden="true" /> {t}
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">Se cobra automáticamente cada mes. Puedes cancelar cuando quieras desde Mercado Pago.</p>
      </Seccion>

      <Seccion titulo="Pagar con Mercado Pago">
        {!otroPagador ? (
          <div className="rounded-xl bg-muted/50 p-4 text-sm">
            <p>Pagarás con la cuenta de Mercado Pago de:</p>
            <p className="font-semibold text-base mt-0.5 break-all">{correo}</p>
            <button type="button" onClick={() => setOtroPagador(true)} className="mt-2 text-primary font-semibold hover:underline">
              Usar otro correo
            </button>
          </div>
        ) : (
          <Texto
            id="correo-mp"
            etiqueta="Correo de la cuenta de Mercado Pago que pagará"
            tipo="email"
            valor={correo}
            onCambio={setCorreo}
            placeholder="ejemplo@correo.cl"
            maximo={255}
            ayuda="Útil si otra persona (un socio o familiar) paga por ti."
          />
        )}
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">Importante:</strong> en Mercado Pago debes entrar con <strong className="text-foreground">ese mismo correo</strong>; si no, no te dejará confirmar.
        </p>
        <button
          type="button"
          onClick={pagar}
          disabled={!valido || enviando}
          className="w-full rounded-full bg-primary text-primary-foreground font-semibold py-3.5 hover:opacity-90 disabled:opacity-50"
        >
          {enviando ? "Abriendo Mercado Pago…" : `Pagar ${precioFormateado()} con Mercado Pago`}
        </button>
        <p className="text-xs text-muted-foreground flex items-center justify-center gap-1.5">
          <Lock className="w-3.5 h-3.5" aria-hidden="true" /> El pago se hace en la página segura de Mercado Pago.
        </p>
      </Seccion>
    </PanelLayout>
  );
}
