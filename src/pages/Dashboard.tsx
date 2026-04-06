import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft, Store, CreditCard, LogOut, CheckCircle, XCircle,
  Image, UtensilsCrossed, MapPin, Phone, Clock, Star, Rocket, ChevronRight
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

  const { data: comercio, isLoading: loadingComercio } = useQuery({
    queryKey: ["mi-comercio", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("comercios").select("id, nombre, foto_url") as any)
        .eq("user_id", userId)
        .maybeSingle();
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

  if (loadingMembresia || loadingComercio) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  }

  const hasActiveMembership = !!membresia;

  const features = [
    { icon: Store, title: "Tu establecimiento en el directorio", desc: "Aparece en la guía de Puerto Cisnes con toda tu información" },
    { icon: Image, title: "Galería de fotos", desc: "Sube fotos de tu negocio para atraer más clientes" },
    { icon: UtensilsCrossed, title: "Menú o amenidades", desc: "Publica tu carta de menú o lista de servicios" },
    { icon: MapPin, title: "Ubicación en el mapa", desc: "Muestra tu ubicación con Google Maps integrado" },
    { icon: Phone, title: "Contacto directo", desc: "Teléfono y WhatsApp visibles para turistas" },
    { icon: Clock, title: "Horarios", desc: "Informa tu horario de atención" },
  ];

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

        {/* Go to Mi Negocio if active */}
        {hasActiveMembership && (
          <Card className="mb-8 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/mi-negocio")}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <Store className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">
                      {comercio ? comercio.nombre : "Crear mi establecimiento"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {comercio ? "Editar información, fotos y menú" : "Comienza a configurar tu negocio"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Features */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-foreground mb-1">
            {hasActiveMembership ? "Lo que puedes hacer" : "Lo que incluye tu membresía"}
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            {hasActiveMembership
              ? "Gestiona todo desde tu panel de negocio"
              : "Accede a todas estas funciones al activar tu membresía"
            }
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {features.map((f) => (
            <Card key={f.title} className={!hasActiveMembership ? "opacity-70" : ""}>
              <CardContent className="pt-5 pb-4">
                <div className="flex items-start gap-3">
                  <div className="bg-primary/10 p-2 rounded-lg shrink-0">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-sm">{f.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA again if no membership */}
        {!hasActiveMembership && (
          <div className="text-center">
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
