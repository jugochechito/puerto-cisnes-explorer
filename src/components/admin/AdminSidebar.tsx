import { Store, Bus, Mountain, Compass, Image, MessageSquare, CreditCard, Bell, Users, LayoutDashboard, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

export type AdminTab = "overview" | "comercios" | "transporte" | "experiencias" | "servicios_turisticos" | "galeria" | "comentarios" | "pagos" | "notificaciones" | "usuarios";

interface AdminSidebarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
  onLogout: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  unreadNotifs?: number;
  userEmail?: string | null;
}

const navGroups = [
  {
    label: "General",
    items: [
      { key: "overview" as AdminTab, icon: LayoutDashboard, label: "Panel general" },
    ],
  },
  {
    label: "Contenido",
    items: [
      { key: "comercios" as AdminTab, icon: Store, label: "Comercios" },
      { key: "transporte" as AdminTab, icon: Bus, label: "Transporte" },
      { key: "experiencias" as AdminTab, icon: Mountain, label: "Turismo" },
      { key: "servicios_turisticos" as AdminTab, icon: Compass, label: "Serv. Turísticos" },
      { key: "galeria" as AdminTab, icon: Image, label: "Galería" },
    ],
  },
  {
    label: "Gestión",
    items: [
      { key: "comentarios" as AdminTab, icon: MessageSquare, label: "Comentarios" },
      { key: "pagos" as AdminTab, icon: CreditCard, label: "Pagos" },
      { key: "notificaciones" as AdminTab, icon: Bell, label: "Notificaciones" },
      { key: "usuarios" as AdminTab, icon: Users, label: "Usuarios" },
    ],
  },
];

export default function AdminSidebar({ activeTab, onTabChange, onLogout, collapsed, onToggleCollapse, unreadNotifs = 0, userEmail }: AdminSidebarProps) {
  const initial = userEmail ? userEmail[0].toUpperCase() : "A";
  return (
    <aside
      className={cn(
        "glass-sidebar fixed left-2 top-2 bottom-2 md:left-3 md:top-3 md:bottom-3 z-40 flex flex-col overflow-hidden rounded-2xl md:rounded-[26px] transition-all duration-300",
        collapsed ? "w-[68px]" : "w-64"
      )}
    >
      {/* Header */}
      <div className="h-16 flex items-center gap-3 px-4 border-b border-border shrink-0">
        <button
          onClick={onToggleCollapse}
          className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
        >
          <LayoutDashboard className="w-5 h-5 text-primary" />
        </button>
        {!collapsed && (
          <div className="overflow-hidden">
            <p className="text-sm font-semibold text-foreground truncate">Admin Panel</p>
            <p className="text-[10px] text-muted-foreground">Puerto Cisnes</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 px-2">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activeTab === item.key;
                const showBadge = item.key === "notificaciones" && unreadNotifs > 0;
                return (
                  <button
                    key={item.key}
                    onClick={() => onTabChange(item.key)}
                    className={cn(
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 relative group",
                      isActive
                        ? "bg-primary/15 text-primary shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <item.icon className={cn("w-[18px] h-[18px] shrink-0", isActive && "text-primary")} />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {showBadge && (
                      <span className={cn(
                        "flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold",
                        collapsed ? "absolute -top-1 -right-1" : "ml-auto"
                      )}>
                        {unreadNotifs}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3 space-y-1">
        {userEmail && (
          <div className={cn("flex items-center gap-3 px-3 py-2", collapsed && "justify-center px-0")} title={collapsed ? userEmail : undefined}>
            <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold shrink-0">
              {initial}
            </div>
            {!collapsed && (
              <div className="overflow-hidden min-w-0">
                <p className="text-xs font-medium text-foreground truncate">{userEmail}</p>
                <p className="text-[10px] text-muted-foreground">Administrador</p>
              </div>
            )}
          </div>
        )}
        <button
          onClick={onLogout}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors",
          )}
          title={collapsed ? "Cerrar sesión" : undefined}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </aside>
  );
}
