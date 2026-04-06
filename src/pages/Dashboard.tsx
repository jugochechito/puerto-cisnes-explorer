import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft, Store, CreditCard, LogOut, CheckCircle, XCircle,
  Bus, MapPin, ChevronRight, Rocket
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";

const MONTO_MEMBRESIA = 5000;

export default function Dashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!session) { navigate("/login"); return null; }

  return <DashboardView session={session} />;
}

function DashboardView({ session }: { session: Session }) {
  const navigate = useNavigate();
  const userId = session.user.id;

  const { data: membresia, isLoading: loadingMembresia } = useQuery({
    queryKey: ["mi-membresia", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("membresias").select("*") as any)
        .eq("user_id", userId)
        .eq("estado", "activa")
        .gte("fecha_fin", new Date().toISOString())
        .order("fecha_fin", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  // Check if user already has a service created
  const { data: comercio, isLoading: l1 } = useQuery({
    queryKey: ["mi-comercio", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("comercios").select("id, nombre, foto_url") as any)
        .eq("user_id", userId).maybeSingle();
      return data;
    },
  });

  const { data: transporte, isLoading: l2 } = useQuery({
    queryKey: ["mi-transporte", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("transporte").select("id, nombre, foto_url") as any)
        .eq("user_id", userId).maybeSingle();
      return data;
    },
  });

  const { data: servicioTuristico, isLoading: l3 } = useQuery({
    queryKey: ["mi-servicio-turistico", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("servicios_turisticos").select("id, nombre, foto_url") as any)
        .eq("user_id", userId).maybeSingle();
      return data;
    },
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const handlePagar = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("crear-preferencia-mercadopago", {
        body: { comercio_id: comercio?.id || userId, comercio_nombre: comercio?.nombre || "Nuevo comercio", monto: MONTO_MEMBRESIA, user_id: userId },
      });
      if (error) throw error;
      if (data?.init_point) window.location.href = data.init_point;
    } catch (err: any) {
      toast.error("Error al generar el pago: " + (err.message || ""));
    }
  };

  if (loadingMembresia || l1 || l2 || l3) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  }

  const hasActiveMembership = !!membresia;
  const existingService = comercio ? "comercio" : transporte ? "transporte" : servicioTuristico ? "servicio_turistico" : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Inicio
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <LogOut className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>

        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-1">¡Bienvenido a tu panel!</h1>
          <p className="text-muted-foreground">{session.user.email}</p>
        </div>

        {/* Membership Card */}
        <Card className={`mb-8 border-2 ${hasActiveMembership ? 'border-accent' : 'border-primary'}`}>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              {hasActiveMembership ? (
                <div className="bg-accent/10 p-2 rounded-full">
                  <CheckCircle className="w-6 h-6 text-accent" />
                </div>
              ) : (
                <div className="bg-primary/10 p-2 rounded-full">
                  <XCircle className="w-6 h-6 text-primary" />
                </div>
              )}
              <div>
                <CardTitle className="text-lg">
                  {hasActiveMembership ? "Membresía Activa" : "Membresía Requerida"}
                </CardTitle>
                <CardDescription>
                  {hasActiveMembership
                    ? `Vigente hasta ${new Date(membresia.fecha_fin).toLocaleDateString("es-CL")}`
                    : "Para tener tu espacio en el directorio necesitas una membresía mensual"
                  }
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          {!hasActiveMembership && (
            <CardContent className="pt-0">
              <div className="bg-muted/50 rounded-lg p-4 mb-4">
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold text-foreground">${MONTO_MEMBRESIA.toLocaleString("es-CL")}</span>
                  <span className="text-muted-foreground">/mes</span>
                </div>
                <p className="text-sm text-muted-foreground">Pago seguro con MercadoPago</p>
              </div>
              <Button onClick={handlePagar} size="lg" className="w-full">
                <CreditCard className="w-5 h-5 mr-2" />
                Adquirir Membresía
              </Button>
            </CardContent>
          )}
        </Card>

        {/* Service selection / management - only if membership active */}
        {hasActiveMembership && (
          existingService ? (
            <ExistingServiceCard
              type={existingService}
              name={comercio?.nombre || transporte?.nombre || servicioTuristico?.nombre || ""}
              onNavigate={() => {
                if (existingService === "comercio") navigate("/mi-negocio");
                else if (existingService === "transporte") navigate("/mi-transporte");
                else navigate("/mi-servicio-turistico");
              }}
            />
          ) : (
            <ServiceTypeSelector />
          )
        )}

        {/* CTA again if no membership */}
        {!hasActiveMembership && (
          <div className="text-center mt-8">
            <Button onClick={handlePagar} size="lg">
              <Rocket className="w-5 h-5 mr-2" />
              ¡Quiero mi espacio!
            </Button>
            <p className="text-xs text-muted-foreground mt-2">Pago procesado de forma segura por MercadoPago</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ExistingServiceCard({ type, name, onNavigate }: { type: string; name: string; onNavigate: () => void }) {
  const labels: Record<string, { icon: any; label: string }> = {
    comercio: { icon: Store, label: "Comercio" },
    transporte: { icon: Bus, label: "Transporte" },
    servicio_turistico: { icon: MapPin, label: "Servicio Turístico" },
  };
  const info = labels[type] || labels.comercio;
  const Icon = info.icon;

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onNavigate}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary/10 p-2 rounded-full">
              <Icon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">{name}</p>
              <p className="text-sm text-muted-foreground">Editar mi {info.label}</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  );
}

function ServiceTypeSelector() {
  const navigate = useNavigate();

  const options = [
    { key: "comercio", icon: Store, title: "Comercio", desc: "Restaurante, hospedaje, supermercado u otro comercio", path: "/mi-negocio" },
    { key: "transporte", icon: Bus, title: "Transporte", desc: "Servicio de transporte terrestre, marítimo o aéreo", path: "/mi-transporte" },
    { key: "servicio", icon: MapPin, title: "Servicio Turístico", desc: "Tour, kayak, cabalgata, pesca u otro servicio turístico", path: "/mi-servicio-turistico" },
  ];

  return (
    <div>
      <h2 className="text-xl font-semibold text-foreground mb-1">¿Qué servicio ofreces?</h2>
      <p className="text-sm text-muted-foreground mb-4">Elige el tipo de servicio que deseas publicar en el directorio</p>
      <div className="grid gap-4">
        {options.map((opt) => (
          <Card
            key={opt.key}
            className="cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
            onClick={() => navigate(opt.path)}
          >
            <CardContent className="pt-5 pb-4">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full shrink-0">
                  <opt.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{opt.title}</p>
                  <p className="text-sm text-muted-foreground">{opt.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
