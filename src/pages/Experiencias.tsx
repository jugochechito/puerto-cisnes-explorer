import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DirectoryCard from "@/components/DirectoryCard";
import SectionHero from "@/components/SectionHero";

const categories = [
  { value: "all", label: "Todas" },
  { value: "trekking", label: "Trekking" },
  { value: "lancha", label: "Paseos en Lancha" },
  { value: "pesca", label: "Pesca" },
];

export default function Experiencias() {
  const [filter, setFilter] = useState("all");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("experiencias").select("*").order("created_at", { ascending: false });
      if (filter !== "all") q = q.eq("categoria", filter);
      const { data } = await q;
      setItems(data || []);
      setLoading(false);
    };
    fetch();
  }, [filter]);

  return (
    <div className="theme-cream min-h-screen bg-[#cdd0b8]">
      <SectionHero
        title="Experiencias"
        subtitle="Aventuras y actividades inolvidables en la Patagonia"
        imageUrl="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=70"
      />
      <div className="container-narrow pb-20 pt-8 px-4 md:px-8 lg:px-16">
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setFilter(c.value)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                filter === c.value ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Cargando...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No hay experiencias aún.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => <DirectoryCard key={item.id} {...item} linkTo={`/experiencia/${item.id}`} />)}
          </div>
        )}
      </div>
    </div>
  );
}
