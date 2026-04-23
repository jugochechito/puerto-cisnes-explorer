import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import BackButton from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CreditCard, CheckCircle, Store } from "lucide-react";
import { useNavigate } from "react-router-dom";

const MONTO_MEMBRESIA = 1000; // CLP

export default function Membresia() {
  const [comercioId, setComercioId] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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

  const handlePagar = async () => {
    if (!comercioId) {
      toast.error("Selecciona un comercio");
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
            monto: MONTO_MEMBRESIA,
            user_id: user.id,
            user_email: user.email,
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
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Selecciona tu comercio
                </label>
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

              <Button
                onClick={handlePagar}
                disabled={!comercioId || loading}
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
