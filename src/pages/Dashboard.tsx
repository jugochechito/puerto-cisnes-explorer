import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CreditCard, LogOut, CheckCircle, XCircle, Rocket, MapPin, Camera, Phone, Star, Users } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

const MONTO_MEMBRESIA = 7500;

const BENEFICIOS = [
  { icon: MapPin, text: "Tu negocio visible en el mapa y directorio de Puerto Cisnes" },
  { icon: Camera, text: "Perfil completo con fotos, descripción y contacto directo" },
  { icon: Phone, text: "Turistas pueden contactarte directamente por WhatsApp" },
  { icon: Star, text: "Recibe reseñas y calificaciones de visitantes" },
  { icon: Users, text: "Forma parte de la comunidad turística más importante de la zona" },
];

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

  useEffect(() => {
    if (!loading && session) {
      // Check if profile is completed
      supabase.from("perfiles" as any).select("id").eq("user_id", session.user.id).maybeSingle()
        .then(({ data }) => {
          if (!data) navigate("/completar-perfil");
        });
    }
  }, [loading, session, navigate]);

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

  const { data: perfil } = useQuery({
    queryKey: ["mi-perfil", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("perfiles" as any).select("*") as any)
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
        body: { comercio_id: null, comercio_nombre: perfil?.nombre ? `${perfil.nombre} ${perfil.apellido}` : session.user.email, monto: MONTO_MEMBRESIA, user_id: userId, user_email: session.user.email },
      });
      if (error) throw error;
      if (data?.init_point) window.location.href = data.init_point;
    } catch (err: any) {
      toast.error("Error al generar el pago: " + (err.message || ""));
    }
  };

  if (loadingMembresia) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  }

  const hasActiveMembership = !!membresia;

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
          <h1 className="text-3xl font-bold text-foreground mb-1">
            ¡Bienvenido{perfil?.nombre ? `, ${perfil.nombre}` : ""}!
          </h1>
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
                    : "Para aparecer en el directorio necesitas una membresía mensual"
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

        {/* What does it mean to be part of this? */}
        {!hasActiveMembership && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-xl flex items-center gap-2">
                <Rocket className="w-5 h-5 text-primary" />
                ¿Qué significa ser parte de Puerto Cisnes?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-6">
                Al unirte a nuestra plataforma, tu negocio o servicio tendrá presencia digital en el portal turístico más importante de Puerto Cisnes. 
                Miles de turistas visitan nuestra página cada mes buscando dónde comer, dormir y qué actividades realizar.
              </p>
              <div className="space-y-4">
                {BENEFICIOS.map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="bg-primary/10 p-2 rounded-lg shrink-0">
                      <b.icon className="w-5 h-5 text-primary" />
                    </div>
                    <p className="text-foreground text-sm pt-1">{b.text}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Beneficios turísticos */}
        {!hasActiveMembership && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg">🏔️ Beneficios Turísticos</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {[
                  "Puerto Cisnes es la puerta de entrada al Parque Nacional Queulat y la famosa Carretera Austral",
                  "Miles de turistas nacionales e internacionales visitan la zona cada temporada",
                  "Nuestra plataforma conecta directamente a los viajeros con los servicios locales",
                  "Aumenta tus reservas y ventas con presencia digital profesional",
                  "Forma parte de la red de emprendedores turísticos de la Patagonia chilena",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-foreground">
                    <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Info for active members */}
        {hasActiveMembership && (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-4">
                <CheckCircle className="w-12 h-12 text-accent mx-auto mb-3" />
                <h2 className="text-xl font-semibold text-foreground mb-2">¡Tu membresía está activa!</h2>
                <p className="text-muted-foreground">
                  Nuestro equipo se encargará de crear y gestionar tu espacio en el directorio. 
                  Si necesitas hacer cambios, contáctanos por WhatsApp.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* CTA if no membership */}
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
