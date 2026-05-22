import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import DirectoryCard from "@/components/DirectoryCard";
import { motion } from "framer-motion";

export default function Transporte() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("transporte").select("*").order("created_at", { ascending: false })
      .then(({ data }) => { setItems(data || []); setLoading(false); });
  }, []);

  return (
    <div className="theme-cream min-h-screen bg-[#d6d8c5] pt-20 section-padding">
      <div className="container-narrow">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-heading text-3xl md:text-4xl font-bold mb-2">
          Transporte
        </motion.h1>
        <p className="text-muted-foreground mb-8">Empresas de transporte terrestre y marítimo</p>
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
