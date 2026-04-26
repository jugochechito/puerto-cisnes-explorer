import { useEffect, useRef, useState } from "react";
import { Menu, X, Mountain } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const links = [
  { id: "inicio", label: "Inicio" },
  { id: "galeria", label: "Galería" },
  { id: "servicios", label: "Servicios" },
  { id: "transporte", label: "Transporte" },
  { id: "turismo", label: "Turismo" },
  { id: "servicios_turisticos", label: "Serv. Turísticos" },
  { id: "contacto", label: "Contacto" },
];

interface MobileNavProps {
  onNavigate: (id: string) => void;
}

export default function MobileNav({ onNavigate }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLButtonElement>(null);
  const menuId = "mobile-nav-menu";

  // Close on Escape and return focus to toggle
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // Move focus to first link when opening
  useEffect(() => {
    if (open) {
      // wait for animation mount
      const t = setTimeout(() => firstLinkRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [open]);

  const handleSelect = (id: string) => {
    onNavigate(id);
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-border shadow-lg"
      aria-label="Navegación principal"
    >
      <div className="flex items-center justify-between h-14 px-4">
        <button
          onClick={() => handleSelect("inicio")}
          className="flex items-center gap-2 text-primary font-heading text-lg font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
        >
          <Mountain className="w-5 h-5" aria-hidden="true" />
          Puerto Cisnes
        </button>

        <button
          ref={toggleRef}
          className="text-foreground p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
        >
          {open ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            role="menu"
            aria-label="Secciones del sitio"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-card border-b border-border overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-3">
              {links.map((l, i) => (
                <button
                  key={l.id}
                  ref={i === 0 ? firstLinkRef : undefined}
                  role="menuitem"
                  onClick={() => handleSelect(l.id)}
                  className="text-sm font-medium py-2 text-muted-foreground hover:text-primary text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
