import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, CreditCard, LogOut, CheckCircle, XCircle, Rocket, MapPin, Camera, Phone, Star, Users, Store, Bus, Compass, Edit, Trash2, Calendar, RefreshCw, DollarSign } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Session } from "@supabase/supabase-js";

const MONTO_MEMBRESIA = 1000;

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

function ActiveMemberServicePanel({ userId }: { userId: string }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: existingService, isLoading } = useQuery({
    queryKey: ["user-existing-service", userId],
    queryFn: async () => {
      const [{ data: comercio }, { data: transporte }, { data: servicio }] = await Promise.all([
        (supabase.from("comercios").select("id, nombre, categoria") as any).eq("user_id", userId).maybeSingle(),
        (supabase.from("transporte").select("id, nombre") as any).eq("user_id", userId).maybeSingle(),
        (supabase.from("servicios_turisticos").select("id, nombre, tipo_servicio") as any).eq("user_id", userId).maybeSingle(),
      ]);
      if (comercio) return { type: "comercio" as const, ...comercio };
      if (transporte) return { type: "transporte" as const, ...transporte };
      if (servicio) return { type: "servicio" as const, ...servicio };
      return null;
    },
  });

  const handleDelete = async () => {
    if (!existingService) return;
    const table = existingService.type === "comercio" ? "comercios" : existingService.type === "transporte" ? "transporte" : "servicios_turisticos";
    const { error } = await supabase.from(table).delete().eq("id", existingService.id);
    if (error) toast.error("Error al eliminar: " + error.message);
    else {
      toast.success("Servicio eliminado");
      queryClient.invalidateQueries({ queryKey: ["user-existing-service"] });
    }
  };

  if (isLoading) return <Card><CardContent className="pt-6 text-center text-muted-foreground">Cargando...</CardContent></Card>;

  if (!existingService) {
    const options = [
      { type: "comercio", label: "Comercio", desc: "Restaurante, hospedaje, tienda...", icon: Store, path: "/mi-negocio" },
      { type: "transporte", label: "Transporte", desc: "Servicio de transporte terrestre o marítimo", icon: Bus, path: "/mi-transporte" },
      { type: "servicio", label: "Servicio Turístico", desc: "Tours, kayak, cabalgatas...", icon: Compass, path: "/mi-servicio-turistico" },
    ];
    return (
      <Card>
        <CardHeader>
          <CardTitle>Crea tu servicio</CardTitle>
          <CardDescription>Elige el tipo de servicio que deseas ofrecer. Solo puedes tener uno activo.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {options.map((o) => (
            <button key={o.type} onClick={() => navigate(o.path)}
              className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary hover:bg-primary/5 transition-colors text-left">
              <div className="bg-primary/10 p-3 rounded-lg"><o.icon className="w-6 h-6 text-primary" /></div>
              <div>
                <p className="font-medium text-foreground">{o.label}</p>
                <p className="text-sm text-muted-foreground">{o.desc}</p>
              </div>
            </button>
          ))}
        </CardContent>
      </Card>
    );
  }

  const editPath = existingService.type === "comercio" ? "/mi-negocio" : existingService.type === "transporte" ? "/mi-transporte" : "/mi-servicio-turistico";
  const typeLabel = existingService.type === "comercio" ? "Comercio" : existingService.type === "transporte" ? "Transporte" : "Servicio Turístico";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-accent" /> Tu Servicio
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-foreground text-lg">{existingService.nombre}</p>
            <p className="text-sm text-muted-foreground">{typeLabel}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate(editPath)}>
              <Edit className="w-4 h-4 mr-1" /> Editar
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm"><Trash2 className="w-4 h-4" /></Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar tu servicio?</AlertDialogTitle>
                  <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminará "{existingService.nombre}" permanentemente.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PaymentDetailsCard({ membresia }: { membresia: any }) {
  const fechaInicio = membresia.fecha_inicio ? new Date(membresia.fecha_inicio) : null;
  const fechaFin = membresia.fecha_fin ? new Date(membresia.fecha_fin) : null;
  const hoy = new Date();
  const diasRestantes = fechaFin ? Math.ceil((fechaFin.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24)) : 0;
  const fmt = (d: Date | null) => d ? d.toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }) : "—";
  const labelProximo = membresia.auto_recurrente ? "Próximo cobro automático" : "Vence el";

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <CreditCard className="w-5 h-5 text-primary" /> Detalles de tu pago
        </CardTitle>
        <CardDescription>Información sobre tu membresía actual</CardDescription>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 gap-4">
        <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
          <DollarSign className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Monto</p>
            <p className="font-semibold text-foreground">${Number(membresia.monto).toLocaleString("es-CL")} CLP / mes</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
          <RefreshCw className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Modalidad</p>
            <p className="font-semibold text-foreground">{membresia.auto_recurrente ? "Suscripción recurrente" : "Pago único mensual"}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
          <Calendar className="w-5 h-5 text-accent shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">Inicio del período</p>
            <p className="font-semibold text-foreground">{fmt(fechaInicio)}</p>
          </div>
        </div>
        <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
          <Calendar className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs text-muted-foreground">{labelProximo}</p>
            <p className="font-semibold text-foreground">{fmt(fechaFin)}</p>
            {diasRestantes > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">En {diasRestantes} {diasRestantes === 1 ? "día" : "días"}</p>
            )}
          </div>
        </div>
        <div className="sm:col-span-2 flex items-center gap-2 text-sm">
          <CheckCircle className="w-4 h-4 text-accent" />
          <span className="text-muted-foreground">Estado:</span>
          <span className="font-semibold text-accent capitalize">{membresia.estado}</span>
        </div>
        {!membresia.auto_recurrente && diasRestantes <= 7 && diasRestantes > 0 && (
          <div className="sm:col-span-2 p-3 rounded-lg bg-primary/10 border border-primary/30 text-sm text-foreground">
            ⚠️ Tu membresía vence pronto. Renueva para seguir apareciendo en el directorio.
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DashboardView({ session }: { session: Session }) {
  const navigate = useNavigate();
  const userId = session.user.id;

  const { data: membresia, isLoading: loadingMembresia } = useQuery({
    queryKey: ["mi-membresia", userId],
    queryFn: async () => {
      const buscarActiva = async () => {
        const { data } = await (supabase.from("membresias").select("*") as any)
          .eq("user_id", userId)
          .eq("estado", "activa")
          .gte("fecha_fin", new Date().toISOString())
          .order("fecha_fin", { ascending: false })
          .limit(1)
          .maybeSingle();
        return data;
      };

      const activa = await buscarActiva();
      if (activa) return activa;

      // Si hay un pago pendiente reciente, preguntamos a Mercado Pago si ya se autorizó
      // (por si el aviso automático no llegó o el usuario salió antes de la confirmación).
      const { data: pendiente } = await (supabase.from("membresias").select("id") as any)
        .eq("user_id", userId)
        .eq("estado", "pendiente")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (!pendiente) return null;

      const { data: sync } = await supabase.functions.invoke("mercadopago-webhook", {
        body: { action: "sync_membership", membership_id: pendiente.id },
      });
      return sync?.estado === "activa" ? await buscarActiva() : null;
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

  const handlePagar = () => {
    navigate("/membresia");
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

        {/* Payment details for active members */}
        {hasActiveMembership && <PaymentDetailsCard membresia={membresia} />}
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

        {/* Service management for active members */}
        {hasActiveMembership && (
          <ActiveMemberServicePanel userId={userId} />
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
