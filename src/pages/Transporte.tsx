import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DirectoryCard from "@/components/DirectoryCard";
import SectionHero from "@/components/SectionHero";

export default function Transporte() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("transporte").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { setItems(data || []); setLoading(false); });
  }, []);

  return (
    <div className="theme-cream min-h-screen bg-[#cdd0b8]">
      <SectionHero
        title="Transporte"
        subtitle="Empresas de transporte terrestre y marítimo en la región"
        imageUrl="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1920&q=70"
      />
      <div className="container-narrow pb-20 pt-8 px-4 md:px-8 lg:px-16">
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Cargando...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">No hay registros aún.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => <DirectoryCard key={item.id} {...item} linkTo={`/transporte/${item.id}`} />)}
          </div>
        )}
      </div>
    </div>
  );
}
