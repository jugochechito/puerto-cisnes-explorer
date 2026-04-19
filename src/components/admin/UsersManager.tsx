import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, Calendar, CreditCard, Store, Bus, Compass, CheckCircle, XCircle, Zap, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useState } from "react";

export default function UsersManager() {
  const queryClient = useQueryClient();
  const [activatingUserId, setActivatingUserId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-usuarios"],
    queryFn: async () => {
      const [{ data: perfiles }, { data: membresias }, { data: comercios }, { data: transportes }, { data: servicios }] = await Promise.all([
        (supabase.from("perfiles" as any).select("*") as any).order("created_at", { ascending: false }),
        (supabase.from("membresias").select("*") as any).order("fecha_fin", { ascending: false }),
        supabase.from("comercios").select("id, nombre, categoria, user_id"),
        supabase.from("transporte").select("id, nombre, user_id"),
        supabase.from("servicios_turisticos").select("id, nombre, tipo_servicio, user_id"),
      ]);
      return {
        perfiles: (perfiles as any[]) || [],
        membresias: (membresias as any[]) || [],
        comercios: comercios || [],
        transportes: transportes || [],
        servicios: servicios || [],
      };
    },
  });

  if (isLoading) return <div className="text-center text-muted-foreground py-8">Cargando usuarios...</div>;
  if (!data || data.perfiles.length === 0) return <div className="text-center text-muted-foreground py-8">No hay usuarios registrados.</div>;

  const fmt = (d: string | null) => d ? new Date(d).toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" }) : "—";
  const now = new Date();

  const activarMembresia = async (userId: string, email: string) => {
    setActivatingUserId(userId);
    try {
      const fechaInicio = new Date();
      const fechaFin = new Date();
      fechaFin.setMonth(fechaFin.getMonth() + 1);

      const { error } = await supabase.from("membresias").insert({
        user_id: userId,
        user_email: email,
        monto: 7500,
        estado: "activa",
        auto_recurrente: false,
        fecha_inicio: fechaInicio.toISOString(),
        fecha_fin: fechaFin.toISOString(),
      });

      if (error) throw error;

      toast({ title: "Membresía activada", description: `Activada manualmente por 1 mes para ${email}` });
      queryClient.invalidateQueries({ queryKey: ["admin-usuarios"] });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setActivatingUserId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">Usuarios registrados</h2>
        <Badge variant="secondary">{data.perfiles.length} {data.perfiles.length === 1 ? "usuario" : "usuarios"}</Badge>
      </div>

      <div className="grid gap-4">
        {data.perfiles.map((p) => {
          const userMembs = data.membresias.filter((m) => m.user_id === p.user_id);
          const activa = userMembs.find((m) => m.estado === "activa" && m.fecha_fin && new Date(m.fecha_fin) > now);
          const ultima = userMembs[0];
          const comercio = data.comercios.find((c: any) => c.user_id === p.user_id);
          const transporte = data.transportes.find((t: any) => t.user_id === p.user_id);
          const servicio = data.servicios.find((s: any) => s.user_id === p.user_id);

          return (
            <Card key={p.id}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <CardTitle className="text-lg">{p.nombre} {p.apellido}</CardTitle>
                    <CardDescription className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 mt-1">
                      <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{p.email}</span>
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{p.telefono}</span>
                    </CardDescription>
                  </div>
                  {activa ? (
                    <Badge className="bg-accent text-accent-foreground"><CheckCircle className="w-3 h-3 mr-1" />Membresía activa</Badge>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Sin membresía</Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => activarMembresia(p.user_id, p.email)}
                        disabled={activatingUserId === p.user_id}
                      >
                        {activatingUserId === p.user_id ? (
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        ) : (
                          <Zap className="w-3 h-3 mr-1" />
                        )}
                        Activar manual
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-3 text-sm">
                <div className="flex items-start gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Registrado</p>
                    <p className="text-foreground">{fmt(p.created_at)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CreditCard className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {activa ? (activa.auto_recurrente ? "Próximo cobro" : "Vence el") : "Última membresía"}
                    </p>
                    <p className="text-foreground">
                      {activa ? fmt(activa.fecha_fin) : ultima ? `${fmt(ultima.fecha_fin)} (${ultima.estado})` : "Nunca pagó"}
                    </p>
                  </div>
                </div>
                {p.descripcion_servicio && (
                  <div className="sm:col-span-2 text-muted-foreground italic text-xs border-l-2 border-border pl-2">
                    "{p.descripcion_servicio}"
                  </div>
                )}
                <div className="sm:col-span-2 flex flex-wrap gap-2 pt-2 border-t border-border">
                  {comercio && <Badge variant="outline"><Store className="w-3 h-3 mr-1" />{comercio.nombre} ({comercio.categoria})</Badge>}
                  {transporte && <Badge variant="outline"><Bus className="w-3 h-3 mr-1" />{transporte.nombre}</Badge>}
                  {servicio && <Badge variant="outline"><Compass className="w-3 h-3 mr-1" />{servicio.nombre}</Badge>}
                  {!comercio && !transporte && !servicio && <span className="text-xs text-muted-foreground">Sin servicio creado</span>}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
