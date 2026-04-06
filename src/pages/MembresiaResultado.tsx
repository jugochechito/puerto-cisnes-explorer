import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    desc: "Tu pago está siendo procesado. Te notificaremos cuando se confirme.",
    color: "text-yellow-500",
  },
};

export default function MembresiaResultado() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const status = searchParams.get("status") || "failure";
  const info = config[status] || config.failure;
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
