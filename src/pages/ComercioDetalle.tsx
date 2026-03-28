import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/BackButton";
import {
  ArrowLeft, Phone, MessageCircle, MapPin, Clock, X,
  ChevronLeft, ChevronRight, Wifi, Tv, Flame, UtensilsCrossed,
  Car, Dog, Sunrise, TreePine, Bath, BedDouble, Shirt, Coffee,
} from "lucide-react";


export default function ComercioDetalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [comercio, setComercio] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [menuFilter, setMenuFilter] = useState("todos");

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from("comercios").select("*").eq("id", id).single(),
      supabase.from("comercio_imagenes").select("*").eq("comercio_id", id).order("orden"),
      supabase.from("comercio_menu_items").select("*").eq("comercio_id", id).order("orden"),
    ]).then(([{ data: c }, { data: imgs }, { data: menu }]) => {
      setComercio(c);
      setImages(imgs || []);
      setMenuItems(menu || []);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!comercio) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">No encontrado</div>;

  const heroImage = comercio.foto_url || images[0]?.foto_url;
  const menuCategories = ["todos", ...Array.from(new Set(menuItems.map((m: any) => m.categoria_menu || "principal")))];
  const filteredMenu = menuFilter === "todos" ? menuItems : menuItems.filter((m: any) => (m.categoria_menu || "principal") === menuFilter);

  const allImages = [
    ...(comercio.foto_url ? [{ foto_url: comercio.foto_url }] : []),
    ...images,
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-[45vh] md:h-[55vh] overflow-hidden">
        {heroImage ? (
          <img src={heroImage} alt={comercio.nombre} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-muted/20 flex items-center justify-center text-muted-foreground/20 text-[8rem] font-heading">
            🍽
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

        {/* Back */}
        <div className="absolute top-6 left-6 z-20">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm bg-background/60 backdrop-blur-sm text-foreground px-4 py-2 rounded-full hover:bg-background/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
        </div>

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 z-10 p-6 md:p-10 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {comercio.slogan && (
              <p className="text-accent text-sm italic mb-2">"{comercio.slogan}"</p>
            )}
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-foreground">
              {comercio.nombre}
            </h1>
          </motion.div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pb-20">
        {/* Info bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="flex flex-wrap gap-4 py-6 border-b border-border"
        >
          {comercio.direccion && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 text-accent" /> {comercio.direccion}
            </span>
          )}
          {comercio.horario && (
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4 text-accent" /> {comercio.horario}
            </span>
          )}
          {comercio.telefono && (
            <a href={`tel:${comercio.telefono}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <Phone className="w-4 h-4 text-accent" /> {comercio.telefono}
            </a>
          )}
          {comercio.whatsapp && (
            <a href={`https://wa.me/${comercio.whatsapp}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <MessageCircle className="w-4 h-4 text-accent" /> WhatsApp
            </a>
          )}
        </motion.div>

        {/* Description */}
        {comercio.descripcion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="py-8"
          >
            <h2 className="font-heading text-xl font-semibold text-foreground mb-3">Sobre nosotros</h2>
            <p className="text-muted-foreground leading-relaxed">{comercio.descripcion}</p>
          </motion.div>
        )}

        {/* Contact CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex flex-wrap gap-3 pb-8"
        >
          {comercio.whatsapp && (
            <a
              href={`https://wa.me/${comercio.whatsapp}?text=Hola, me gustaría hacer una reserva`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              <MessageCircle className="w-4 h-4" /> Reservar por WhatsApp
            </a>
          )}
          {comercio.telefono && (
            <a
              href={`tel:${comercio.telefono}`}
              className="inline-flex items-center gap-2 border border-border text-foreground px-6 py-3 rounded-full text-sm font-medium hover:bg-muted/50 transition-colors"
            >
              <Phone className="w-4 h-4" /> Llamar
            </a>
          )}
        </motion.div>

        {/* Amenidades */}
        {comercio.amenidades && comercio.amenidades.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.28 }}
            className="py-8 border-t border-border"
          >
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Servicios</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {comercio.amenidades.map((a: string) => {
                const icons: Record<string, any> = {
                  "WiFi": Wifi, "TV": Tv, "Calefacción": Flame, "Cocina equipada": UtensilsCrossed,
                  "Estacionamiento": Car, "Mascotas permitidas": Dog, "Vista al mar": Sunrise,
                  "Jardín": TreePine, "Tinaja": Bath, "Ropa de cama": BedDouble,
                  "Lavadora": Shirt, "Desayuno incluido": Coffee,
                };
                const Icon = icons[a];
                return (
                  <div key={a} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card/30">
                    {Icon ? <Icon className="w-5 h-5 text-primary flex-shrink-0" /> : <span className="text-primary">✓</span>}
                    <span className="text-sm text-foreground">{a}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Menu Section */}
        {menuItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="py-8 border-t border-border"
          >
            <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Nuestra Carta</h2>
            <p className="text-sm text-muted-foreground mb-6">Descubre lo que tenemos para ti</p>

            {/* Menu category filters */}
            {menuCategories.length > 2 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {menuCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setMenuFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors capitalize ${
                      menuFilter === cat
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              {filteredMenu.map((item: any, i: number) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex gap-4 p-4 rounded-xl border border-border bg-card/30 hover:bg-card/50 transition-colors"
                >
                  {item.foto_url && (
                    <img src={item.foto_url} alt={item.nombre} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-heading font-semibold text-foreground">{item.nombre}</h4>
                      {item.precio && (
                        <span className="text-accent font-bold text-sm whitespace-nowrap">${item.precio}</span>
                      )}
                    </div>
                    {item.descripcion && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.descripcion}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Map */}
        {comercio.mapa_iframe && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.33 }}
            className="py-8 border-t border-border"
          >
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">
              <MapPin className="w-5 h-5 inline mr-2" />
              Ubicación
            </h2>
            <div
              className="rounded-lg overflow-hidden border border-border h-[300px] md:h-[400px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: comercio.mapa_iframe }}
            />
          </motion.div>
        )}

        {/* Gallery */}
        {allImages.length > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="py-8 border-t border-border"
          >
            <h2 className="font-heading text-2xl font-bold text-foreground mb-6">Galería</h2>
            <div className="columns-2 md:columns-3 gap-3 space-y-3">
              {allImages.map((img, i) => (
                <img
                  key={i}
                  src={img.foto_url}
                  alt=""
                  className="w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity break-inside-avoid"
                  onClick={() => setLightbox(i)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button onClick={() => setLightbox(null)} className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-foreground">
              <X className="w-6 h-6" />
            </button>
            {lightbox > 0 && (
              <button
                className="absolute left-4 p-2 text-muted-foreground hover:text-foreground"
                onClick={(e) => { e.stopPropagation(); setLightbox(lightbox - 1); }}
              >
                <ChevronLeft className="w-8 h-8" />
              </button>
            )}
            <img
              src={allImages[lightbox]?.foto_url}
              alt=""
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            {lightbox < allImages.length - 1 && (
              <button
                className="absolute right-4 p-2 text-muted-foreground hover:text-foreground"
                onClick={(e) => { e.stopPropagation(); setLightbox(lightbox + 1); }}
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
