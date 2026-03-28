import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { MapPin, Phone, MessageCircle, Clock } from "lucide-react";
import BackButton from "@/components/BackButton";
import BackgroundLayout from "@/components/BackgroundLayout";

const categoryConfig: Record<string, { title: string; subtitle: string; emoji: string }> = {
  restaurantes: {
    title: "Restaurantes",
    subtitle: "Los mejores sabores patagónicos te esperan en Puerto Cisnes",
    emoji: "🍽",
  },
  hospedaje: {
    title: "Cabañas y Hospedaje",
    subtitle: "Descansa en el corazón de la Patagonia con la mejor hospitalidad",
    emoji: "🏡",
  },
  supermercados: {
    title: "Supermercados",
    subtitle: "Todo lo que necesitas para abastecerte durante tu estadía",
    emoji: "🛒",
  },
  otros: {
    title: "Otros Servicios",
    subtitle: "Servicios adicionales disponibles en Puerto Cisnes",
    emoji: "🏪",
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
    <BackgroundLayout>
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative h-[30vh] flex items-end overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/60 to-background" />
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" /> Volver al inicio
          </button>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-heading text-4xl md:text-5xl font-bold text-foreground"
          >
            {config.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground mt-2"
          >
            {config.subtitle}
          </motion.p>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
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
                className="group rounded-xl border border-border bg-card/50 overflow-hidden cursor-pointer hover:border-primary/40 transition-all hover:shadow-lg hover:shadow-primary/5"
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
    </BackgroundLayout>
  );
}
