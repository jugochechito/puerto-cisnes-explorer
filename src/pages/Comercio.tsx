import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DirectoryCard from "@/components/DirectoryCard";
import { motion } from "framer-motion";

const categories = [
  { value: "all", label: "Todos" },
  { value: "restaurantes", label: "Restaurantes" },
  { value: "comida_rapida", label: "Comida Rápida" },
  { value: "tiendas", label: "Tiendas Locales" },
];

export default function Comercio() {
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("comercios").select("*").order("created_at", { ascending: false });
      if (filter !== "all") q = q.eq("categoria", filter);
      const { data } = await q;
      setItems(data || []);
      setLoading(false);
    };
    fetch();
  }, [filter]);

  return (
    <div className="theme-cream min-h-screen bg-[#cdd0b8] pt-20 section-padding">
      <div className="container-narrow">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-heading text-3xl md:text-4xl font-bold mb-2"
        >
          Comercio Local
        </motion.h1>
        <p className="text-muted-foreground mb-8">Encuentra restaurantes, tiendas y más en Puerto Cisnes</p>

        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setFilter(c.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === c.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Cargando...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No hay registros aún. ¡Pronto agregaremos información!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <DirectoryCard key={item.id} {...item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
