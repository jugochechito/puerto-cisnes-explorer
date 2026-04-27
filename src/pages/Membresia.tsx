import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import BackButton from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { CreditCard, CheckCircle, Store, AlertTriangle, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MONTO_MEMBRESIA = 1000; // CLP

const emailSchema = z
  .string()
  .trim()
  .min(1, "Ingresa el correo de MercadoPago")
  .email("Correo inválido")
  .max(255, "Correo demasiado largo");

export default function Membresia() {
  const [comercioId, setComercioId] = useState("");
  const [payerEmailMp, setPayerEmailMp] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Pre-llenar con el correo de la cuenta autenticada
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email && !payerEmailMp) {
        setPayerEmailMp(user.email);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { data: comercios } = useQuery({
    queryKey: ["comercios-membresia"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("comercios")
        .select("id, nombre")
        .order("nombre");
      if (error) throw error;
      return data;
    },
  });

  const selectedComercio = comercios?.find((c) => c.id === comercioId);

  const validateEmail = (value: string) => {
    const result = emailSchema.safeParse(value);
    if (!result.success) {
      setEmailError(result.error.issues[0]?.message || "Correo inválido");
      return false;
    }
    setEmailError(null);
    return true;
  };

  const isEmailValid = emailSchema.safeParse(payerEmailMp).success;

  const handlePagar = async () => {
    if (!comercioId) {
      toast.error("Selecciona un comercio");
      return;
    }

    if (!validateEmail(payerEmailMp)) {
      toast.error("Revisa el correo de MercadoPago");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Debes iniciar sesión para pagar");
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "crear-preferencia-mercadopago",
        {
          body: {
            comercio_id: comercioId,
            comercio_nombre: selectedComercio?.nombre,
            payer_email_mp: payerEmailMp.trim(),
          },
        }
      );
      if (error) throw error;
      if (data?.init_point) {
        window.location.href = data.init_point;
      } else {
        throw new Error("No se recibió el enlace de pago");
      }
    } catch (err: any) {
      console.error(err);
      toast.error("Error al generar el pago: " + (err.message || "Intenta nuevamente"));
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <BackButton />

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Membresía para Comercios
          </h1>
          <p className="text-muted-foreground">
            Mantén tu comercio visible en puertocisnes.cl con una membresía mensual
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Store className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Plan Mensual</CardTitle>
            <CardDescription>
              Tu comercio destacado en el directorio de Puerto Cisnes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <span className="text-4xl font-bold text-foreground">
                ${MONTO_MEMBRESIA.toLocaleString("es-CL")}
              </span>
              <span className="text-muted-foreground">/mes</span>
            </div>

            <ul className="space-y-3 mb-8">
              {[
                "Visibilidad permanente en el directorio",
                "Perfil completo con fotos y menú",
                "Contacto directo con turistas",
                "Mapa de ubicación integrado",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-foreground mb-2 block">
                  Selecciona tu comercio
                </Label>
                <Select value={comercioId} onValueChange={setComercioId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Elige tu comercio..." />
                  </SelectTrigger>
                  <SelectContent>
                    {comercios?.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="payer-email" className="text-sm font-medium text-foreground mb-2 block">
                  Correo de MercadoPago del pagador
                </Label>
                <Input
                  id="payer-email"
                  type="email"
                  value={payerEmailMp}
                  onChange={(e) => {
                    setPayerEmailMp(e.target.value);
                    if (emailError) validateEmail(e.target.value);
                  }}
                  onBlur={(e) => validateEmail(e.target.value)}
                  placeholder="ejemplo@correo.cl"
                  maxLength={255}
                  aria-invalid={!!emailError}
                  className={emailError ? "border-destructive" : ""}
                />
                {emailError ? (
                  <p className="text-xs text-destructive mt-1">{emailError}</p>
                ) : (
                  <p className="text-xs text-muted-foreground mt-1">
                    Es el correo de la cuenta MercadoPago de quien va a pagar.
                    Si otra persona pagará por ti (familiar, socio, etc.), escribe
                    el correo de <strong>su</strong> cuenta MercadoPago.
                  </p>
                )}
              </div>

              <Alert className="border-yellow-500/50 bg-yellow-500/10">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <AlertDescription className="text-sm text-foreground">
                  Para que el pago funcione, el pagador debe iniciar sesión en
                  MercadoPago con <strong>exactamente este mismo correo</strong>.
                  Si no coincide, el botón "Confirmar" quedará deshabilitado.
                </AlertDescription>
              </Alert>

              {isEmailValid && comercioId && (
                <div className="flex items-start gap-2 text-xs text-muted-foreground bg-muted/50 rounded-md p-3">
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Pagarás <strong>CLP {MONTO_MEMBRESIA.toLocaleString("es-CL")}/mes</strong>{" "}
                    con la cuenta MercadoPago: <strong>{payerEmailMp.trim()}</strong>
                  </span>
                </div>
              )}

              <Button
                onClick={handlePagar}
                disabled={!comercioId || !isEmailValid || loading}
                className="w-full"
                size="lg"
              >
                <CreditCard className="w-5 h-5 mr-2" />
                {loading ? "Generando enlace de pago..." : "Pagar con MercadoPago"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-muted-foreground">
          Pago seguro procesado por MercadoPago
        </p>
      </div>
    </div>
  );
}
