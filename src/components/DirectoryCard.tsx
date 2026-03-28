import { Phone, MessageCircle, MapPin, Clock, Activity } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

interface DirectoryCardProps {
  id?: string;
  nombre: string;
  descripcion?: string;
  foto_url?: string;
  telefono?: string;
  whatsapp?: string;
  direccion?: string;
  dificultad?: string;
  duracion?: string;
  linkTo?: string;
}

const difficultyColors: Record<string, string> = {
  facil: "bg-primary/20 text-primary",
  moderado: "bg-accent/20 text-accent-foreground",
  dificil: "bg-destructive/20 text-destructive",
};

export default function DirectoryCard({
  id, nombre, descripcion, foto_url, telefono, whatsapp, direccion, dificultad, duracion, linkTo,
}: DirectoryCardProps) {
  const cardContent = (
    <>
      {foto_url ? (
        <img src={foto_url} alt={nombre} className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
      ) : (
        <div className="w-full h-48 bg-muted flex items-center justify-center">
          <MapPin className="w-10 h-10 text-muted-foreground" />
        </div>
      )}
      <div className="p-4">
        <h3 className="font-heading font-semibold text-lg mb-1 group-hover:text-primary transition-colors">{nombre}</h3>
        {descripcion && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{descripcion}</p>}

        <div className="flex flex-wrap gap-2 mb-3">
          {dificultad && (
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${difficultyColors[dificultad] || ""}`}>
              <Activity className="w-3 h-3 inline mr-1" />
              {dificultad}
            </span>
          )}
          {duracion && (
            <span className="text-xs px-2 py-1 rounded-full bg-secondary text-secondary-foreground font-medium">
              <Clock className="w-3 h-3 inline mr-1" />
              {duracion}
            </span>
          )}
        </div>

        {direccion && (
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
            <MapPin className="w-3 h-3" /> {direccion}
          </p>
        )}

        <div className="flex gap-2">
          {telefono && (
            <span
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.location.href = `tel:${telefono}`; }}
              className="flex-1 flex items-center justify-center gap-1 text-xs bg-primary text-primary-foreground py-2 rounded-md hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Phone className="w-3 h-3" /> Llamar
            </span>
          )}
          {whatsapp && (
            <span
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(`https://wa.me/${encodeURIComponent(whatsapp)}`, '_blank'); }}
              className="flex-1 flex items-center justify-center gap-1 text-xs bg-forest text-primary-foreground py-2 rounded-md hover:opacity-90 transition-opacity cursor-pointer"
            >
              <MessageCircle className="w-3 h-3" /> WhatsApp
            </span>
          )}
        </div>
      </div>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {linkTo ? (
        <Link to={linkTo} className="group block bg-card rounded-lg overflow-hidden border border-border shadow-sm hover:shadow-lg hover:border-primary/30 transition-all duration-300">
          {cardContent}
        </Link>
      ) : (
        <div className="group bg-card rounded-lg overflow-hidden border border-border shadow-sm hover:shadow-md transition-shadow">
          {cardContent}
        </div>
      )}
    </motion.div>
  );
}
