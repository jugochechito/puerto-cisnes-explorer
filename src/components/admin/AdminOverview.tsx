import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Store, Bus, Mountain, Compass, Users, CreditCard, MessageSquare, Image } from "lucide-react";
import type { AdminTab } from "./AdminSidebar";

interface AdminOverviewProps {
  onNavigate: (tab: AdminTab) => void;
}

export default function AdminOverview({ onNavigate }: AdminOverviewProps) {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["admin-overview-stats"],
    queryFn: async () => {
      const [comercios, transporte, experiencias, servicios, membresias, perfiles, comentariosExp, comentariosCom] = await Promise.all([
        supabase.from("comercios").select("id", { count: "exact", head: true }),
        supabase.from("transporte").select("id", { count: "exact", head: true }),
        supabase.from("experiencias").select("id", { count: "exact", head: true }),
        supabase.from("servicios_turisticos").select("id", { count: "exact", head: true }),
        (supabase.from("membresias").select("id", { count: "exact", head: true }) as any).eq("estado", "activa"),
        (supabase.from("perfiles" as any).select("id", { count: "exact", head: true }) as any),
        (supabase.from("experiencia_comentarios").select("id", { count: "exact", head: true }) as any).eq("estado", "pendiente"),
        (supabase.from("comercio_comentarios").select("id", { count: "exact", head: true }) as any).eq("estado", "pendiente"),
      ]);
      return {
        comercios: comercios.count || 0,
        transporte: transporte.count || 0,
        experiencias: experiencias.count || 0,
        servicios: servicios.count || 0,
        membresiasActivas: membresias.count || 0,
        usuarios: perfiles.count || 0,
        comentariosPendientes: (comentariosExp.count || 0) + (comentariosCom.count || 0),
      };
    },
  });

  const cards = [
    { label: "Comercios", value: stats?.comercios, icon: Store, tab: "comercios" as AdminTab, color: "text-blue-400" },
    { label: "Transporte", value: stats?.transporte, icon: Bus, tab: "transporte" as AdminTab, color: "text-emerald-400" },
    { label: "Turismo", value: stats?.experiencias, icon: Mountain, tab: "experiencias" as AdminTab, color: "text-amber-400" },
    { label: "Serv. Turísticos", value: stats?.servicios, icon: Compass, tab: "servicios_turisticos" as AdminTab, color: "text-purple-400" },
    { label: "Usuarios", value: stats?.usuarios, icon: Users, tab: "usuarios" as AdminTab, color: "text-cyan-400" },
    { label: "Membresías activas", value: stats?.membresiasActivas, icon: CreditCard, tab: "pagos" as AdminTab, color: "text-green-400" },
    { label: "Comentarios pendientes", value: stats?.comentariosPendientes, icon: MessageSquare, tab: "comentarios" as AdminTab, color: "text-orange-400" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">Bienvenido, Admin</h1>
        <p className="text-muted-foreground mt-1">Resumen general de tu plataforma</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <button
            key={card.label}
            onClick={() => onNavigate(card.tab)}
            className="group bg-card border border-border rounded-xl p-5 text-left hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <span className="text-3xl font-bold text-foreground tabular-nums">
                {isLoading ? "—" : card.value}
              </span>
            </div>
            <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{card.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
