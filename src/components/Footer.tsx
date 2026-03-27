import { Mountain, MapPin, Mail } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-forest text-primary-foreground section-padding">
      <div className="container-narrow">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 font-heading text-xl font-bold mb-3">
              <Mountain className="w-5 h-5" />
              Puerto Cisnes
            </div>
            <p className="text-sm opacity-80">
              Descubre la Patagonia en su estado más puro. Región de Aysén, Chile.
            </p>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3">Contacto</h4>
            <div className="flex items-center gap-2 text-sm opacity-80 mb-2">
              <MapPin className="w-4 h-4" /> Puerto Cisnes, Aysén, Chile
            </div>
            <div className="flex items-center gap-2 text-sm opacity-80">
              <Mail className="w-4 h-4" /> turismo@puertocisnes.cl
            </div>
          </div>
          <div>
            <h4 className="font-heading font-semibold mb-3">Enlaces</h4>
            <div className="flex flex-col gap-1 text-sm opacity-80">
              <span>Comercio</span>
              <span>Transporte</span>
              <span>Experiencias</span>
              <span>Galería</span>
            </div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center text-sm opacity-60">
          © 2026 Puerto Cisnes Turismo. Todos los derechos reservados.
        </div>
      </div>
    </footer>
  );
}
