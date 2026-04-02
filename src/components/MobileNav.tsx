import { useState } from "react";
import { Menu, X, Mountain, LogIn } from "lucide-react";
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
  onLoginClick: () => void;
}

export default function MobileNav({ onNavigate, onLoginClick }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-border shadow-lg">
      <div className="flex items-center justify-between h-14 px-4">
        <button
          onClick={() => { onNavigate("inicio"); setOpen(false); }}
          className="flex items-center gap-2 text-primary font-heading text-lg font-bold"
        >
          <Mountain className="w-5 h-5" />
          Puerto Cisnes
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onLoginClick}
            className="p-2 text-muted-foreground hover:text-primary transition-colors"
            title="Admin"
          >
            <LogIn className="w-5 h-5" />
          </button>
          <button className="text-foreground p-1" onClick={() => setOpen(!open)}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-card border-b border-border overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-3">
              {links.map((l) => (
                <button
                  key={l.id}
                  onClick={() => { onNavigate(l.id); setOpen(false); }}
                  className="text-sm font-medium py-2 text-muted-foreground hover:text-primary text-left transition-colors"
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
