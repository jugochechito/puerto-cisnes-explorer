import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Store, Bus, Mountain, Compass, Users, CreditCard, MessageSquare, Plus } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import type { AdminTab } from "./AdminSidebar";

gsap.registerPlugin(useGSAP);

interface AdminOverviewProps {
  onNavigate: (tab: AdminTab, openAdd?: boolean) => void;
}

const quickActions: { label: string; tab: AdminTab }[] = [
  { label: "Comercio", tab: "comercios" },
  { label: "Transporte", tab: "transporte" },
  { label: "Experiencia", tab: "experiencias" },
  { label: "Servicio turístico", tab: "servicios_turisticos" },
];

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

  const { data: userEmail } = useQuery({
    queryKey: ["admin-user-email"],
    queryFn: async () => {
      const { data } = await supabase.auth.getUser();
      return data.user?.email || null;
    },
    staleTime: Infinity,
  });

  const fechaHoy = new Date().toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const gridRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (isLoading || !gridRef.current) return;
    const cardsEls = gridRef.current.querySelectorAll<HTMLElement>("[data-overview-card]");
    const counters = gridRef.current.querySelectorAll<HTMLElement>("[data-overview-count]");
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(cardsEls, { y: 14, opacity: 0, duration: 0.45, stagger: 0.045, clearProps: "transform,opacity" });
    counters.forEach((el, index) => {
      const target = Number(el.dataset.overviewCount || 0);
      const counter = { value: 0 };
      tl.to(counter, {
        value: target,
        duration: 0.6,
        onUpdate: () => { el.textContent = String(Math.round(counter.value)); },
      }, 0.1 + index * 0.02);
    });
  }, { scope: gridRef, dependencies: [isLoading, stats] });

  const cards = [
    { label: "Comercios", value: stats?.comercios, icon: Store, tab: "comercios" as AdminTab, gradient: "from-blue-500/20 to-blue-500/5", color: "text-blue-500" },
    { label: "Transporte", value: stats?.transporte, icon: Bus, tab: "transporte" as AdminTab, gradient: "from-emerald-500/20 to-emerald-500/5", color: "text-emerald-500" },
    { label: "Turismo", value: stats?.experiencias, icon: Mountain, tab: "experiencias" as AdminTab, gradient: "from-amber-500/20 to-amber-500/5", color: "text-amber-500" },
    { label: "Serv. Turísticos", value: stats?.servicios, icon: Compass, tab: "servicios_turisticos" as AdminTab, gradient: "from-purple-500/20 to-purple-500/5", color: "text-purple-500" },
    { label: "Usuarios", value: stats?.usuarios, icon: Users, tab: "usuarios" as AdminTab, gradient: "from-cyan-500/20 to-cyan-500/5", color: "text-cyan-500" },
    { label: "Membresías activas", value: stats?.membresiasActivas, icon: CreditCard, tab: "pagos" as AdminTab, gradient: "from-green-500/20 to-green-500/5", color: "text-green-500" },
    {
      label: "Comentarios pendientes", value: stats?.comentariosPendientes, icon: MessageSquare, tab: "comentarios" as AdminTab,
      gradient: "from-orange-500/20 to-orange-500/5", color: "text-orange-500",
      alert: !!stats?.comentariosPendientes,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-bold text-foreground">Bienvenido{userEmail ? `, ${userEmail.split("@")[0]}` : ""}</h1>
        <p className="text-muted-foreground mt-1 capitalize">{fechaHoy}</p>
      </div>

      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <button
            key={card.label}
            data-overview-card
            onClick={() => onNavigate(card.tab)}
            className="group relative overflow-hidden bg-card border border-border rounded-2xl p-5 text-left hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300"
          >
            {card.alert && (
              <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-destructive animate-pulse" />
            )}
            <div className="flex items-center justify-between mb-3">
              <div className={`w-11 h-11 rounded-lg bg-gradient-to-br ${card.gradient} flex items-center justify-center ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <span className="text-3xl font-bold text-foreground tabular-nums">
                {isLoading ? "—" : <span data-overview-count={card.value ?? 0}>0</span>}
              </span>
            </div>
            <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">{card.label}</p>
          </button>
        ))}
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Acciones rápidas</p>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((a) => (
            <button
              key={a.tab}
              onClick={() => onNavigate(a.tab, true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium border border-border bg-card text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
