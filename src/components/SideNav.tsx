import { Disc, Image, ClipboardList, Navigation, MapPin, Compass, Mail, LogIn } from "lucide-react";
import { motion } from "framer-motion";

const sections = [
  { id: "inicio", icon: Disc, label: "Inicio" },
  { id: "galeria", icon: Image, label: "Galería" },
  { id: "servicios", icon: ClipboardList, label: "Servicios" },
  { id: "transporte", icon: Navigation, label: "Transporte" },
  { id: "turismo", icon: MapPin, label: "Turismo" },
  { id: "servicios_turisticos", icon: Compass, label: "Serv. Turísticos" },
  { id: "contacto", icon: Mail, label: "Contacto" },
];

interface SideNavProps {
  activeSection: string;
  onNavigate: (id: string) => void;
  onLoginClick?: () => void;
}

export default function SideNav({ activeSection, onNavigate, onLoginClick }: SideNavProps) {
  return (
    <nav className="fixed left-0 top-0 bottom-0 z-50 flex flex-col items-center justify-center gap-4 w-16 md:w-20">
      {sections.map((s) => {
        const isActive = activeSection === s.id;
        return (
          <button
            key={s.id}
            onClick={() => onNavigate(s.id)}
            className="relative group flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full border border-border/60 bg-card/70 backdrop-blur-sm transition-all duration-300 hover:border-primary hover:bg-card/90"
            style={{
              borderColor: isActive ? "hsl(var(--primary))" : undefined,
              boxShadow: isActive ? "0 0 12px hsl(var(--primary) / 0.3)" : undefined,
            }}
            title={s.label}
          >
            <s.icon className={`w-4 h-4 md:w-5 md:h-5 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`} />
            {isActive && (
              <motion.div
                layoutId="nav-ring"
                className="absolute inset-0 rounded-full border-2 border-primary"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            {/* Tooltip */}
            <span className="absolute left-full ml-3 px-2 py-1 text-xs font-medium bg-card text-foreground rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
              {s.label}
            </span>
          </button>
        );
      })}

      {/* Admin link at bottom */}
      <div className="mt-4">
        <button
          onClick={onLoginClick}
          className="flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full border border-border/60 bg-card/70 backdrop-blur-sm text-muted-foreground hover:border-primary hover:text-primary hover:bg-card/90 transition-all"
          title="Admin"
        >
          <LogIn className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>
    </nav>
  );
}
