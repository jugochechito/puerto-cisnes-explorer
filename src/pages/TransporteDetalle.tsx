import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Phone, MessageCircle, MapPin, Globe } from "lucide-react";
import BackButton from "@/components/BackButton";

export default function TransporteDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase.from("transporte").select("*").eq("id", id).single()
      .then(({ data }) => { setItem(data); setLoading(false); });
  }, [id]);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!item) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">No encontrado</div>;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-[45vh] md:h-[55vh] overflow-hidden">
        {item.foto_url ? (
          <img src={item.foto_url} alt={item.nombre} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-muted/20 flex items-center justify-center text-muted-foreground/20 text-[8rem] font-heading">🚌</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

        <div className="absolute top-6 left-6 z-20">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm bg-background/60 backdrop-blur-sm text-foreground px-4 py-2 rounded-full hover:bg-background/80 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 md:p-10 max-w-5xl mx-auto">
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="font-heading text-4xl md:text-6xl font-bold text-foreground">
            {item.nombre}
          </motion.h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* Info bar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="flex flex-wrap gap-4 py-6 border-b border-border">
          {item.telefono && (
            <a href={`tel:${item.telefono}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Phone className="w-4 h-4 text-accent" /> {item.telefono}
            </a>
          )}
          {item.whatsapp && (
            <a href={`https://wa.me/${item.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <MessageCircle className="w-4 h-4 text-accent" /> WhatsApp
            </a>
          )}
          {item.sitio_web && (
            <a href={item.sitio_web} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Globe className="w-4 h-4 text-accent" /> Sitio web
            </a>
          )}
        </motion.div>

        {/* Description */}
        {item.descripcion && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="py-8">
            <h2 className="font-heading text-xl font-semibold text-foreground mb-3">Sobre nosotros</h2>
            <p className="text-muted-foreground leading-relaxed">{item.descripcion}</p>
          </motion.div>
        )}

        {/* Contact CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="flex flex-wrap gap-3 pb-8">
          {item.whatsapp && (
            <a href={`https://wa.me/${item.whatsapp}?text=Hola, me gustaría consultar sobre sus servicios de transporte`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity">
              <MessageCircle className="w-4 h-4" /> Consultar por WhatsApp
            </a>
          )}
          {item.telefono && (
            <a href={`tel:${item.telefono}`} className="inline-flex items-center gap-2 border border-border text-foreground px-6 py-3 rounded-full text-sm font-medium hover:bg-muted/50 transition-colors">
              <Phone className="w-4 h-4" /> Llamar
            </a>
          )}
        </motion.div>

        {/* Map */}
        {item.mapa_iframe && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="py-8 border-t border-border">
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
              <MapPin className="w-5 h-5 inline mr-2" />Ubicación
            </h2>
            <div className="rounded-lg overflow-hidden border border-border h-[300px] md:h-[400px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: item.mapa_iframe }} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
