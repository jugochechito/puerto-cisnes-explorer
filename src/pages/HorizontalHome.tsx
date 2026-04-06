import { useRef, useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  UtensilsCrossed, Home as HomeIcon, ShoppingCart,
  Truck, Anchor, TreePine, Fish, Ship,
  Instagram, Facebook, Youtube, Users, Send, Shield, Globe,
  ChevronLeft, ChevronRight, Upload, X, Camera, Phone, MessageCircle, ArrowLeft, Lock, Rocket,
} from "lucide-react";
import SideNav from "@/components/SideNav";
import MobileNav from "@/components/MobileNav";
import heroImg from "@/assets/hero-cisnes.jpg";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

const SECTIONS = ["inicio", "galeria", "servicios", "transporte", "turismo", "servicios_turisticos", "contacto"];

const serviceCategories = [
  { icon: UtensilsCrossed, title: "Restaurantes", desc: "Sabores patagónicos auténticos.", filter: "restaurantes" },
  { icon: HomeIcon, title: "Cabañas / Hospedaje", desc: "Tu hogar en la Patagonia.", filter: "hospedaje" },
  { icon: ShoppingCart, title: "Supermercados", desc: "Abastécete para tu estadía.", filter: "supermercados" },
  { icon: Globe, title: "Otros Servicios", desc: "Todo lo que necesitas.", filter: "otros" },
];

const transportCategories = [
  { icon: Truck, title: "Vía Terrestre", desc: "Recorre la mítica Carretera Austral.", filter: "terrestre" },
  { icon: Anchor, title: "Vía Marítima", desc: "Navega los fiordos para una llegada inolvidable.", filter: "maritimo" },
];


const contactLinks = [
  { icon: Instagram, label: "Instagram" },
  { icon: Facebook, label: "Facebook" },
  { icon: Youtube, label: "YouTube" },
  { icon: Users, label: "Quiénes Somos" },
  { icon: Send, label: "Contáctanos" },
  { icon: Shield, label: "Privacidad" },
];

function DetailPanel({ items, loading, onClose, title }: { items: any[]; loading: boolean; onClose: () => void; title: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] bg-background/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-card border border-border rounded-xl p-6 w-full max-w-3xl max-h-[80vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-heading text-2xl font-bold text-foreground">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        {loading ? (
          <p className="text-center text-muted-foreground py-8">Cargando...</p>
        ) : items.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No hay registros aún. ¡Pronto agregaremos información!</p>
        ) : (
          <div className="grid gap-4">
            {items.map((item) => (
              <div key={item.id} className="flex gap-4 p-4 rounded-lg border border-border bg-muted/20">
                {item.foto_url && (
                  <img src={item.foto_url} alt={item.nombre} className="w-20 h-20 rounded-lg object-cover flex-shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-heading font-semibold text-foreground text-lg">{item.nombre}</h4>
                  {item.descripcion && <p className="text-sm text-muted-foreground mt-1">{item.descripcion}</p>}
                  {item.direccion && <p className="text-xs text-muted-foreground mt-1">📍 {item.direccion}</p>}
                  {item.dificultad && <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full mr-2">{item.dificultad}</span>}
                  {item.duracion && <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{item.duracion}</span>}
                  <div className="flex gap-2 mt-3">
                    {item.telefono && (
                      <a href={`tel:${item.telefono}`} className="inline-flex items-center gap-1 text-xs bg-secondary text-secondary-foreground px-3 py-1.5 rounded-lg hover:opacity-80">
                        <Phone className="w-3 h-3" /> {item.telefono}
                      </a>
                    )}
                    {item.whatsapp && (
                      <a href={`https://wa.me/${item.whatsapp}`} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs bg-secondary text-secondary-foreground px-3 py-1.5 rounded-lg hover:opacity-80">
                        <MessageCircle className="w-3 h-3" /> WhatsApp
                      </a>
                    )}
                    {item.sitio_web && (
                      <a href={item.sitio_web} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs bg-secondary text-secondary-foreground px-3 py-1.5 rounded-lg hover:opacity-80">
                        🌐 Sitio Web
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function HorizontalHome() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [destPage, setDestPage] = useState(0);

  // Destinations (experiencias) state
  const [destinations, setDestinations] = useState<any[]>([]);
  // Servicios turísticos state
  const [serviciosTuristicos, setServiciosTuristicos] = useState<any[]>([]);
  const [stPage, setStPage] = useState(0);
  // Gallery state
  const [galleryCats, setGalleryCats] = useState<any[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [file, setFile] = useState<File | null>(null);

  // Detail panel state
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailTitle, setDetailTitle] = useState("");
  const [detailItems, setDetailItems] = useState<any[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Login modal state
  const [showLogin, setShowLogin] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const handleAdminClick = useCallback(async () => {
    const { data: { session: s } } = await supabase.auth.getSession();
    if (s) {
      navigate("/admin");
    } else {
      setShowLogin(true);
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) toast.error("Credenciales inválidas");
    else {
      toast.success("Sesión iniciada");
      setShowLogin(false);
      setLoginEmail("");
      setLoginPassword("");
      navigate("/admin");
    }
    setLoginLoading(false);
  };

  useEffect(() => {
    supabase.from("galeria_categorias").select("*").order("orden", { ascending: true })
      .then(({ data }) => setGalleryCats(data || []));
    supabase.from("experiencias").select("*").order("created_at", { ascending: false }).limit(8)
      .then(({ data }) => setDestinations(data || []));
    supabase.from("servicios_turisticos").select("*").order("created_at", { ascending: false }).limit(8)
      .then(({ data }) => setServiciosTuristicos(data || []));
  }, []);

  // Desktop horizontal scroll helpers
  const scrollToSection = useCallback((id: string) => {
    if (isMobile) {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const idx = SECTIONS.indexOf(id);
    if (idx === -1 || !containerRef.current) return;
    containerRef.current.scrollTo({ left: idx * window.innerWidth, behavior: "smooth" });
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) return;
    const el = containerRef.current;
    if (!el) return;
    const onScroll = () => setActiveIdx(Math.round(el.scrollLeft / window.innerWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [isMobile]);

  // Wheel-based section navigation (desktop only)
  const isScrolling = useRef(false);
  useEffect(() => {
    if (isMobile) return;
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (detailOpen || showUpload || showLogin) return;
      e.preventDefault();
      if (isScrolling.current) return;
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(delta) < 30) return;
      isScrolling.current = true;
      const currentIdx = Math.round(el.scrollLeft / window.innerWidth);
      if (delta > 0 && currentIdx < SECTIONS.length - 1) {
        scrollToSection(SECTIONS[currentIdx + 1]);
      } else if (delta < 0 && currentIdx > 0) {
        scrollToSection(SECTIONS[currentIdx - 1]);
      }
      setTimeout(() => { isScrolling.current = false; }, 800);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [scrollToSection, detailOpen, showUpload, showLogin, isMobile]);

  useEffect(() => {
    if (isMobile) return;
    const onKey = (e: KeyboardEvent) => {
      if (detailOpen || showUpload || showLogin) return;
      if (e.key === "ArrowRight" && activeIdx < SECTIONS.length - 1) scrollToSection(SECTIONS[activeIdx + 1]);
      if (e.key === "ArrowLeft" && activeIdx > 0) scrollToSection(SECTIONS[activeIdx - 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, scrollToSection, detailOpen, showUpload, showLogin, isMobile]);

  const openServiceCategory = async (filter: string, title: string) => {
    setDetailTitle(title);
    setDetailOpen(true);
    setDetailLoading(true);
    const { data } = await supabase.from("comercios").select("*").eq("categoria", filter).order("created_at", { ascending: false });
    setDetailItems(data || []);
    setDetailLoading(false);
  };

  const openTransportCategory = async (title: string) => {
    setDetailTitle(title);
    setDetailOpen(true);
    setDetailLoading(true);
    const { data } = await supabase.from("transporte").select("*").order("created_at", { ascending: false });
    setDetailItems(data || []);
    setDetailLoading(false);
  };

  const handleUpload = async () => {
    if (!file) return toast.error("Selecciona una foto");
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `galeria/${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage.from("fotos").upload(path, file);
    if (uploadErr) { toast.error("Error al subir"); setUploading(false); return; }
    const { data: { publicUrl } } = supabase.storage.from("fotos").getPublicUrl(path);
    await supabase.from("galeria_fotos").insert({
      foto_url: publicUrl, nombre_usuario: nombre || "Anónimo", descripcion: descripcion || null, estado: "pendiente",
    });
    toast.success("¡Foto enviada para revisión!");
    setShowUpload(false); setFile(null); setNombre(""); setDescripcion(""); setUploading(false);
  };

  const destsPerPage = 2;
  const totalDestPages = Math.ceil(destinations.length / destsPerPage);
  const visibleDests = destinations.slice(destPage * destsPerPage, destPage * destsPerPage + destsPerPage);

  const stPerPage = 2;
  const totalStPages = Math.ceil(serviciosTuristicos.length / stPerPage);
  const visibleSt = serviciosTuristicos.slice(stPage * stPerPage, stPage * stPerPage + stPerPage);

  /* ===== SECTION CONTENT (shared between mobile & desktop) ===== */

  const SectionInicio = (
    <section id="inicio" className={`${isMobile ? "min-h-screen" : "w-screen h-screen snap-start flex-shrink-0"} relative flex items-center justify-center overflow-hidden`}>
      <div className="relative z-10 text-center px-4 max-w-3xl">
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}
          className="font-heading text-5xl md:text-7xl lg:text-8xl font-bold text-foreground mb-6 tracking-wider uppercase">
          Puerto Cisnes
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.3 }}
          className="text-base md:text-lg text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
          Donde los fiordos se encuentran con bosques siempreverdes. Un refugio de
          naturaleza indómita y gente cálida te espera a un costado de la Carretera Austral.
          <br />Descubre la magia de la Patagonia Aysén.
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="flex flex-col items-center gap-2">
          <span className="text-xs tracking-[0.3em] uppercase text-foreground font-medium">Explora</span>
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.5 }} className="text-foreground text-lg">↓</motion.span>
        </motion.div>
      </div>
    </section>
  );

  const SectionGaleria = (
    <section id="galeria" className={`${isMobile ? "min-h-screen py-20" : "w-screen h-screen snap-start flex-shrink-0"} flex flex-col items-center justify-center px-6 md:px-20 relative`}>
      <div className="relative z-10 w-full max-w-5xl">
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">Galería</h2>
        <p className="text-center text-muted-foreground mb-10 text-sm md:text-base">
          Cada imagen cuenta una historia. Explora nuestras colecciones y sumérgete en la belleza de Puerto Cisnes y sus alrededores.
        </p>
        {galleryCats.length === 0 ? (
          <p className="text-muted-foreground text-center py-10">Próximamente: galerías fotográficas de Puerto Cisnes.</p>
        ) : (
          <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : "grid-cols-2 md:grid-cols-3 gap-4 md:gap-6"}`}>
            {galleryCats.map((cat, i) => (
              <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                onClick={() => navigate(`/galeria/${cat.id}`)}
                className={`rounded-xl border border-border bg-card/50 backdrop-blur-sm overflow-hidden flex items-end p-5 cursor-pointer hover:border-primary/50 transition-colors relative ${!isMobile && i === 0 ? "row-span-2 min-h-[280px] md:min-h-[360px]" : "min-h-[130px] md:min-h-[170px]"}`}>
                {cat.foto_portada_url && <img src={cat.foto_portada_url} alt={cat.nombre} className="absolute inset-0 w-full h-full object-cover" />}
                {cat.foto_portada_url && <div className="absolute inset-0 bg-background/40" />}
                <h3 className="font-heading font-semibold text-foreground text-lg relative z-10">{cat.nombre}</h3>
              </motion.div>
            ))}
          </div>
        )}
        <div className="text-center mt-6">
          <button onClick={() => setShowUpload(true)} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Upload className="w-4 h-4" /> Subir tu foto
          </button>
        </div>
      </div>
    </section>
  );

  const SectionServicios = (
    <section id="servicios" className={`${isMobile ? "min-h-screen py-20" : "w-screen h-screen snap-start flex-shrink-0"} flex flex-col items-center justify-center px-6 md:px-20 relative`}>
      <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">Servicios</h2>
      <p className="text-muted-foreground mb-10 text-sm md:text-base text-center">Encuentra todo lo que necesitas para tu estadía.</p>
      <div className={`grid ${isMobile ? "grid-cols-2 gap-4" : "grid-cols-2 md:grid-cols-4 gap-6"} w-full max-w-5xl`}>
        {serviceCategories.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            onClick={() => navigate(`/comercios/${s.filter}`)}
            className="rounded-xl border border-border bg-card/30 p-6 md:p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
            <s.icon className="w-7 h-7 md:w-8 md:h-8 mx-auto mb-3 md:mb-4 text-foreground" strokeWidth={1.5} />
            <h3 className="font-heading font-bold text-foreground text-base md:text-lg mb-1 md:mb-2">{s.title}</h3>
            <p className="text-xs md:text-sm text-muted-foreground">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );

  const SectionTransporte = (
    <section id="transporte" className={`${isMobile ? "min-h-screen py-20" : "w-screen h-screen snap-start flex-shrink-0"} flex flex-col items-center justify-center px-6 md:px-20 relative`}>
      <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">Transporte</h2>
      <p className="text-muted-foreground mb-10 text-sm md:text-base text-center">Llegar a Puerto Cisnes es parte del viaje.</p>
      <div className={`grid ${isMobile ? "grid-cols-1 gap-4" : "grid-cols-1 md:grid-cols-2 gap-6"} w-full max-w-4xl`}>
        {transportCategories.map((t, i) => (
          <motion.div key={t.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
            onClick={() => openTransportCategory(t.title)}
            className="rounded-xl border border-border bg-card/30 p-8 md:p-10 text-center hover:border-primary/50 transition-colors cursor-pointer">
            <t.icon className="w-8 h-8 mx-auto mb-4 text-foreground" strokeWidth={1.5} />
            <h3 className="font-heading font-bold text-foreground text-lg md:text-xl mb-3">{t.title}</h3>
            <p className="text-muted-foreground text-sm">{t.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );

  const SectionTurismo = (
    <section id="turismo" className={`${isMobile ? "min-h-screen py-20" : "w-screen h-screen snap-start flex-shrink-0"} flex flex-col items-center justify-center px-6 md:px-20 relative`}>
      <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">Turismo</h2>
      <p className="text-muted-foreground mb-10 text-sm md:text-base text-center">Descubre la belleza natural que espera en los alrededores.</p>
      {destinations.length === 0 ? (
        <p className="text-muted-foreground text-center py-10">Próximamente: destinos turísticos.</p>
      ) : isMobile ? (
        <div className="grid grid-cols-1 gap-4 w-full">
          {destinations.map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              onClick={() => navigate(`/experiencia/${d.id}`)}
              className="rounded-xl border border-border bg-card/30 overflow-hidden cursor-pointer hover:border-primary/50 transition-colors">
              {d.foto_url ? (
                <img src={d.foto_url} alt={d.nombre} className="w-full h-32 object-cover" loading="lazy" />
              ) : (
                <div className="h-32 bg-muted/30" />
              )}
              <div className="p-4">
                <h3 className="font-heading font-bold text-foreground text-base mb-1">{d.nombre}</h3>
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{d.descripcion}</p>
                <span className="text-sm font-semibold text-foreground hover:text-primary transition-colors">Conocer</span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-6 w-full max-w-5xl">
          <button onClick={() => setDestPage(Math.max(0, destPage - 1))} disabled={destPage === 0}
            className="flex-shrink-0 w-10 h-10 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/50 transition-colors disabled:opacity-30">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleDests.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                onClick={() => navigate(`/experiencia/${d.id}`)}
                className="rounded-xl border border-border bg-card/30 overflow-hidden flex flex-col cursor-pointer hover:border-primary/50 transition-colors">
                {d.foto_url ? (
                  <img src={d.foto_url} alt={d.nombre} className="w-full h-40 md:h-52 object-cover" loading="lazy" />
                ) : (
                  <div className="h-40 md:h-52 bg-muted/30" />
                )}
                <div className="p-5">
                  <h3 className="font-heading font-bold text-foreground text-lg mb-2">{d.nombre}</h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{d.descripcion}</p>
                  <span className="text-sm font-semibold text-foreground hover:text-primary transition-colors">Conocer</span>
                </div>
              </motion.div>
            ))}
          </div>
          <button onClick={() => setDestPage(Math.min(totalDestPages - 1, destPage + 1))} disabled={destPage >= totalDestPages - 1}
            className="flex-shrink-0 w-10 h-10 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/50 transition-colors disabled:opacity-30">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );

  const SectionServiciosTuristicos = (
    <section id="servicios_turisticos" className={`${isMobile ? "min-h-screen py-20" : "w-screen h-screen snap-start flex-shrink-0"} flex flex-col items-center justify-center px-6 md:px-20 relative`}>
      <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">Servicios Turísticos</h2>
      <p className="text-muted-foreground mb-10 text-sm md:text-base text-center">Empresas y operadores que te ofrecen experiencias únicas.</p>
      {serviciosTuristicos.length === 0 ? (
        <p className="text-muted-foreground text-center py-10">Próximamente: servicios turísticos.</p>
      ) : isMobile ? (
        <div className="grid grid-cols-1 gap-4 w-full">
          {serviciosTuristicos.map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              onClick={() => navigate(`/servicio-turistico/${d.id}`)}
              className="rounded-xl border border-border bg-card/30 overflow-hidden cursor-pointer hover:border-primary/50 transition-colors">
              {d.foto_url ? (
                <img src={d.foto_url} alt={d.nombre} className="w-full h-32 object-cover" loading="lazy" />
              ) : (
                <div className="h-32 bg-muted/30" />
              )}
              <div className="p-4">
                <h3 className="font-heading font-bold text-foreground text-base mb-1">{d.nombre}</h3>
                {d.tipo_servicio && <span className="text-xs text-primary font-medium">{d.tipo_servicio}</span>}
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{d.descripcion}</p>
                <span className="text-sm font-semibold text-foreground hover:text-primary transition-colors">Ver más</span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-6 w-full max-w-5xl">
          <button onClick={() => setStPage(Math.max(0, stPage - 1))} disabled={stPage === 0}
            className="flex-shrink-0 w-10 h-10 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/50 transition-colors disabled:opacity-30">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleSt.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                onClick={() => navigate(`/servicio-turistico/${d.id}`)}
                className="rounded-xl border border-border bg-card/30 overflow-hidden flex flex-col cursor-pointer hover:border-primary/50 transition-colors">
                {d.foto_url ? (
                  <img src={d.foto_url} alt={d.nombre} className="w-full h-40 md:h-52 object-cover" loading="lazy" />
                ) : (
                  <div className="h-40 md:h-52 bg-muted/30" />
                )}
                <div className="p-5">
                  <h3 className="font-heading font-bold text-foreground text-lg mb-1">{d.nombre}</h3>
                  {d.tipo_servicio && <span className="text-xs text-primary font-medium">{d.tipo_servicio}</span>}
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{d.descripcion}</p>
                  <span className="text-sm font-semibold text-foreground hover:text-primary transition-colors">Ver más</span>
                </div>
              </motion.div>
            ))}
          </div>
          <button onClick={() => setStPage(Math.min(totalStPages - 1, stPage + 1))} disabled={stPage >= totalStPages - 1}
            className="flex-shrink-0 w-10 h-10 rounded-full border border-border flex items-center justify-center text-foreground hover:border-primary/50 transition-colors disabled:opacity-30">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );

  const SectionContacto = (
    <section id="contacto" className={`${isMobile ? "min-h-screen py-20" : "w-screen h-screen snap-start flex-shrink-0"} flex flex-col items-center justify-center px-6 md:px-20 relative`}>
      <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4">Contacto</h2>
      <p className="text-muted-foreground mb-4 text-sm md:text-base text-center max-w-xl">
        Síguenos en nuestras redes, conoce nuestra historia o envíanos un mensaje.<br />
        Estamos aquí para ayudarte a descubrir la magia de Puerto Cisnes.
      </p>
      <div className={`grid ${isMobile ? "grid-cols-2 gap-3" : "grid-cols-2 md:grid-cols-4 gap-4"} w-full max-w-4xl mt-6`}>
        {contactLinks.slice(0, 4).map((c, i) => (
          <motion.button key={c.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="rounded-xl border border-border bg-card/30 p-5 md:p-6 text-center hover:border-primary/50 transition-colors">
            <c.icon className="w-5 h-5 md:w-6 md:h-6 mx-auto mb-2 md:mb-3 text-foreground" strokeWidth={1.5} />
            <span className="text-xs md:text-sm font-semibold text-foreground">{c.label}</span>
          </motion.button>
        ))}
      </div>
      <div className={`grid grid-cols-2 gap-3 md:gap-4 w-full max-w-lg mt-4`}>
        {contactLinks.slice(4).map((c, i) => (
          <motion.button key={c.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i + 4) * 0.1 }}
            className="rounded-xl border border-border bg-card/30 p-5 md:p-6 text-center hover:border-primary/50 transition-colors">
            <c.icon className="w-5 h-5 md:w-6 md:h-6 mx-auto mb-2 md:mb-3 text-foreground" strokeWidth={1.5} />
            <span className="text-xs md:text-sm font-semibold text-foreground">{c.label}</span>
          </motion.button>
        ))}
      </div>
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.5 }} className="mt-8">
        <button
          onClick={() => navigate("/registro")}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity text-sm md:text-base"
        >
          <Rocket className="w-5 h-5" />
          Quiero ser parte de este proyecto
        </button>
      </motion.div>
      <p className="text-xs text-muted-foreground mt-10">© 2026 Puerto Cisnes Turismo. Todos los derechos reservados.</p>
    </section>
  );

  /* ===== RENDER ===== */

  return (
    <div className={`${isMobile ? "min-h-screen overflow-y-auto" : "h-screen w-screen overflow-hidden"} relative`}>
      {/* Fixed background */}
      <img src={heroImg} alt="" className="fixed inset-0 w-full h-full object-cover z-0" aria-hidden="true" />
      <div className="fixed inset-0 bg-background/70 z-0" />

      {/* Navigation */}
      {isMobile ? (
      <MobileNav onNavigate={scrollToSection} onLoginClick={handleAdminClick} />
      ) : (
        <SideNav activeSection={SECTIONS[activeIdx]} onNavigate={scrollToSection} onLoginClick={handleAdminClick} />
      )}

      {/* Content */}
      {isMobile ? (
        <div className="relative z-10 scroll-smooth">
          {SectionInicio}
          {SectionGaleria}
          {SectionServicios}
          {SectionTransporte}
          {SectionTurismo}
          {SectionServiciosTuristicos}
          {SectionContacto}
        </div>
      ) : (
        <div ref={containerRef} className="h-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory scrollbar-hide relative z-10" style={{ scrollbarWidth: "none", scrollBehavior: "smooth" }}>
          <div className="flex h-full" style={{ width: `${SECTIONS.length * 100}vw` }}>
            {SectionInicio}
            {SectionGaleria}
            {SectionServicios}
            {SectionTransporte}
            {SectionTurismo}
            {SectionServiciosTuristicos}
            {SectionContacto}
          </div>
        </div>
      )}

      {/* Detail Panel */}
      <AnimatePresence>
        {detailOpen && (
          <DetailPanel items={detailItems} loading={detailLoading} onClose={() => setDetailOpen(false)} title={detailTitle} />
        )}
      </AnimatePresence>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setShowUpload(false)}>
          <div className="bg-card border border-border rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-xl font-semibold text-foreground">Subir tu foto</h3>
              <button onClick={() => setShowUpload(false)}><X className="w-5 h-5 text-muted-foreground" /></button>
            </div>
            <div className="space-y-4">
              <input type="text" placeholder="Tu nombre (opcional)" value={nombre} onChange={(e) => setNombre(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm" />
              <textarea placeholder="Descripción (opcional)" value={descripcion} onChange={(e) => setDescripcion(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-input bg-background text-foreground text-sm" rows={2} />
              <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="w-full text-sm text-foreground" />
              <button onClick={handleUpload} disabled={uploading}
                className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50">
                {uploading ? "Subiendo..." : "Enviar para revisión"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowLogin(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border rounded-xl p-8 w-full max-w-sm"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-center mb-6">
                <div className="bg-primary/10 p-3 rounded-full">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
              </div>
              <h3 className="font-heading text-2xl font-bold text-center mb-6 text-foreground">Administración</h3>
              <form onSubmit={handleLogin} className="space-y-4">
                <input type="email" placeholder="Email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
                <input type="password" placeholder="Contraseña" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
                <button type="submit" disabled={loginLoading}
                  className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium text-sm hover:opacity-90 disabled:opacity-50">
                  {loginLoading ? "Ingresando..." : "Ingresar"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
