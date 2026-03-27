import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ArrowLeft, Phone, MessageCircle, MapPin, Globe,
  Clock, DollarSign, Camera, ChevronLeft, ChevronRight, X, Compass,
} from "lucide-react";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const tipoLabels: Record<string, string> = {
  tour: "Tour guiado",
  kayak: "Kayak",
  cabalgata: "Cabalgata",
  pesca: "Pesca deportiva",
  navegacion: "Navegación",
  avistamiento: "Avistamiento",
  otro: "Otro",
};

export default function ServicioTuristicoDetalle() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<any>(null);
  const [images, setImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    const load = async () => {
      setLoading(true);
      const [srvRes, imgRes] = await Promise.all([
        supabase.from("servicios_turisticos").select("*").eq("id", id).single(),
        supabase.from("servicio_turistico_imagenes").select("*").eq("servicio_id", id).order("orden"),
      ]);
      setItem(srvRes.data);
      setImages(imgRes.data || []);
      setLoading(false);
    };
    load();
  }, [id]);

  const allImages = [
    ...(item?.foto_url ? [{ foto_url: item.foto_url, id: "hero" }] : []),
    ...images,
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Cargando...</div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Servicio no encontrado</p>
        <Link to="/" className="text-primary underline">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <img
          src={item.foto_url || "/placeholder.svg"}
          alt={item.nombre}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute top-4 left-4 z-10">
          <Link
            to="/"
            className="flex items-center gap-2 bg-background/60 backdrop-blur-md text-foreground px-4 py-2 rounded-full text-sm hover:bg-background/80 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Volver
          </Link>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <div className="container-narrow">
            <div className="flex flex-wrap gap-2 mb-3">
              {item.tipo_servicio && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-primary/20 text-primary font-medium">
                  <Compass className="w-3 h-3 inline mr-1" />
                  {tipoLabels[item.tipo_servicio] || item.tipo_servicio}
                </span>
              )}
              {item.precio && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground font-medium">
                  <DollarSign className="w-3 h-3 inline mr-1" />
                  {item.precio}
                </span>
              )}
            </div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-heading text-3xl md:text-5xl font-bold text-foreground"
            >
              {item.nombre}
            </motion.h1>
            {item.direccion && (
              <p className="text-muted-foreground mt-2 flex items-center gap-1 text-sm">
                <MapPin className="w-4 h-4" /> {item.direccion}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="container-narrow section-padding">
        {/* Description */}
        {item.descripcion && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">Sobre este servicio</h2>
            <p className="text-muted-foreground leading-relaxed whitespace-pre-line text-base">
              {item.descripcion}
            </p>
          </motion.section>
        )}

        {/* Info chips */}
        {item.horario && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">Horario</h2>
            <p className="text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" /> {item.horario}
            </p>
          </motion.section>
        )}

        {/* Contact */}
        {(item.telefono || item.whatsapp || item.sitio_web) && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">Contacto</h2>
            <div className="flex flex-wrap gap-3">
              {item.telefono && (
                <a
                  href={`tel:${item.telefono}`}
                  className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-3 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  <Phone className="w-4 h-4" /> {item.telefono}
                </a>
              )}
              {item.whatsapp && (
                <a
                  href={`https://wa.me/${encodeURIComponent(item.whatsapp)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-forest text-primary-foreground px-5 py-3 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </a>
              )}
              {item.sitio_web && (
                <a
                  href={item.sitio_web}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-secondary text-secondary-foreground px-5 py-3 rounded-lg hover:opacity-90 transition-opacity text-sm font-medium"
                >
                  <Globe className="w-4 h-4" /> Sitio Web
                </a>
              )}
            </div>
          </motion.section>
        )}

        {/* Gallery */}
        {allImages.length > 1 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">
              <Camera className="w-5 h-5 inline mr-2" />
              Galería
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {allImages.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setLightboxIdx(idx)}
                  className="aspect-[4/3] rounded-lg overflow-hidden group relative"
                >
                  <img
                    src={img.foto_url}
                    alt=""
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-colors" />
                </button>
              ))}
            </div>
          </motion.section>
        )}

        {/* Map */}
        {item.latitud && item.longitud && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-12"
          >
            <h2 className="font-heading text-2xl font-semibold mb-4">
              <MapPin className="w-5 h-5 inline mr-2" />
              Ubicación
            </h2>
            <div className="rounded-lg overflow-hidden border border-border h-[300px] md:h-[400px]">
              <MapContainer
                center={[item.latitud, item.longitud]}
                zoom={13}
                scrollWheelZoom={false}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[item.latitud, item.longitud]}>
                  <Popup>{item.nombre}</Popup>
                </Marker>
              </MapContainer>
            </div>
          </motion.section>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/95 flex items-center justify-center"
            onClick={() => setLightboxIdx(null)}
          >
            <button onClick={() => setLightboxIdx(null)} className="absolute top-4 right-4 p-2 bg-card rounded-full z-10">
              <X className="w-5 h-5" />
            </button>
            {lightboxIdx > 0 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx - 1); }}
                className="absolute left-4 p-2 bg-card rounded-full z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            {lightboxIdx < allImages.length - 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightboxIdx(lightboxIdx + 1); }}
                className="absolute right-4 p-2 bg-card rounded-full z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            <img
              src={allImages[lightboxIdx].foto_url}
              alt=""
              className="max-w-[90vw] max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
