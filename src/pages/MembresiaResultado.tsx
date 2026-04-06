import { useParams } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const config: Record<string, { icon: typeof CheckCircle; title: string; desc: string; color: string }> = {
  exito: {
    icon: CheckCircle,
    title: "¡Pago exitoso!",
    desc: "Tu membresía ha sido activada. Tu comercio ahora está visible en el directorio.",
    color: "text-green-500",
  },
  error: {
    icon: XCircle,
    title: "Error en el pago",
    desc: "No se pudo procesar tu pago. Intenta nuevamente o contacta soporte.",
    color: "text-red-500",
  },
  pendiente: {
    icon: Clock,
    title: "Pago pendiente",
    desc: "Tu pago está siendo procesado. Te notificaremos cuando se confirme.",
    color: "text-yellow-500",
  },
};

export default function MembresiaResultado() {
  const { estado } = useParams<{ estado: string }>();
  const navigate = useNavigate();
  const info = config[estado || ""] || config.error;
  const Icon = info.icon;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-8 text-center space-y-4">
          <Icon className={`w-16 h-16 mx-auto ${info.color}`} />
          <h1 className="text-2xl font-bold text-foreground">{info.title}</h1>
          <p className="text-muted-foreground">{info.desc}</p>
          <Button onClick={() => navigate("/")} className="mt-4">
            Volver al inicio
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
