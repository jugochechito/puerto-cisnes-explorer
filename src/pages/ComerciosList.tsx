import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { MapPin, Phone, MessageCircle, Clock } from "lucide-react";
import BackButton from "@/components/BackButton";

const categoryConfig: Record<string, { title: string; subtitle: string; emoji: string; hero: string }> = {
  restaurantes: {
    title: "Restaurantes",
    subtitle: "Los mejores sabores patagónicos te esperan en Puerto Cisnes",
    emoji: "🍽",
    hero: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1920&q=70",
  },
  hospedaje: {
    title: "Cabañas y Hospedaje",
    subtitle: "Descansa en el corazón de la Patagonia con la mejor hospitalidad",
    emoji: "🏡",
    hero: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1920&q=70",
  },
  supermercados: {
    title: "Supermercados",
    subtitle: "Todo lo que necesitas para abastecerte durante tu estadía",
    emoji: "🛒",
    hero: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1920&q=70",
  },
  otros: {
    title: "Otros Servicios",
    subtitle: "Servicios adicionales disponibles en Puerto Cisnes",
    emoji: "🏪",
    hero: "https://images.unsplash.com/photo-1481437156560-3205f6a55735?auto=format&fit=crop&w=1920&q=70",
  },
};

export default function ComerciosList() {
  const navigate = useNavigate();
  const { categoria } = useParams();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const config = categoryConfig[categoria || ""] || {
    title: "Servicios",
    subtitle: "Explora los servicios disponibles",
    emoji: "📋",
    hero: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=70",
  };

  useEffect(() => {
    if (!categoria) return;
    supabase
      .from("comercios")
      .select("*")
      .eq("categoria", categoria)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setItems(data || []);
        setLoading(false);
      });
  }, [categoria]);

  return (
    <div className="theme-cream min-h-screen bg-[#cdd0b8]">
      {/* Hero */}
      <div className="relative h-[42vh] md:h-[52vh] flex items-end overflow-hidden">
        <img src={config.hero} alt={config.title} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-[#cdd0b8]" />
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-10">
          <div className="mb-4">
            <BackButton label="Volver al inicio" to="/" variant="inline" />
          </div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading text-4xl md:text-6xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
          >
            {config.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-white/90 mt-2 max-w-2xl drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]"
          >
            {config.subtitle}
          </motion.p>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-5xl mx-auto px-6 pb-20 pt-8">
        {loading ? (
          <div className="text-center text-muted-foreground py-16">Cargando...</div>
        ) : items.length === 0 ? (
          <div className="text-center text-muted-foreground py-16">
            Próximamente se agregarán registros.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => navigate(`/comercio/${item.id}`)}
                className="group rounded-xl border border-border/70 bg-card overflow-hidden cursor-pointer shadow-md hover:shadow-xl hover:border-primary/60 hover:-translate-y-0.5 transition-all"
              >
                <div className="h-44 bg-muted/30 relative overflow-hidden">
                  {item.foto_url ? (
                    <img
                      src={item.foto_url}
                      alt={item.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 text-5xl font-heading">
                      {config.emoji}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-heading font-bold text-foreground text-lg group-hover:text-primary transition-colors">
                    {item.nombre}
                  </h3>
                  {item.slogan && (
                    <p className="text-xs text-accent italic mt-1">"{item.slogan}"</p>
                  )}
                  {item.descripcion && (
                    <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{item.descripcion}</p>
                  )}
                  <div className="flex flex-wrap gap-3 mt-4 text-xs text-muted-foreground">
                    {item.direccion && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {item.direccion}
                      </span>
                    )}
                    {item.horario && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {item.horario}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
