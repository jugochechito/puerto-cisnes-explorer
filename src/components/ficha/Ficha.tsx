import { Children, cloneElement, isValidElement, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Camera, ChevronLeft, ChevronRight, Facebook, Globe, Instagram, MapPin, MessageCircle, Navigation, Phone, X, type LucideIcon } from "lucide-react";
import Encabezado from "@/components/turismo/Encabezado";
import PieDePagina from "@/components/turismo/PieDePagina";
import { ResumenCalificacion } from "@/components/turismo/Estrellas";
import { useGlassTheme } from "@/hooks/useGlassTheme";

/**
 * Piezas de la página pública de cada lugar (comercio, servicio turístico, transporte).
 * Idea visual: portada a pantalla completa, una tarjeta con lo esencial que "flota" sobre
 * la foto, secciones a todo el ancho con tonos alternados (blanco cálido, arena y salvia)
 * unidas por una ola suave, y una barra de contacto que aparece al bajar.
 */

/** Tonos de fondo de las secciones, en orden de alternancia (tokens translúcidos del tema glass). */
const TONOS = ["hsl(var(--card) / var(--card-alpha))", "hsl(var(--secondary) / var(--secondary-alpha))", "hsl(var(--muted) / var(--muted-alpha))"] as const;
const OSCURO = "#0F2A22"; // verde fiordo, para la portada sin foto y la barra de contacto

export const soloDigitos = (s: string) => s.replace(/\D/g, "");

export function enlaceWhatsapp(numero: string, nombre: string) {
  const texto = `Hola, vi ${nombre} en puertocisnes.cl y quería consultar`;
  return `https://wa.me/${soloDigitos(numero)}?text=${encodeURIComponent(texto)}`;
}

export function enlaceComoLlegar(direccion?: string | null) {
  return direccion
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${direccion}, Puerto Cisnes, Chile`)}`
    : null;
}

/** Acepta un @usuario, un usuario suelto o una URL completa, y devuelve siempre un link usable. */
export function enlaceRedSocial(red: "instagram" | "facebook", valor: string) {
  const v = valor.trim().replace(/^@/, "");
  if (/^https?:\/\//i.test(v)) return v;
  const base = red === "instagram" ? "https://instagram.com/" : "https://facebook.com/";
  return `${base}${v}`;
}

/** Contenedor de la página: encabezado, contenido y pie. Respeta "reducir movimiento" del sistema. */
export function PaginaFicha({ children }: { children: ReactNode }) {
  const [theme] = useGlassTheme();
  return (
    <MotionConfig reducedMotion="user">
      <div className="theme-glass min-h-screen flex flex-col" data-theme={theme}>
        <Encabezado />
        <main className="flex-1">{children}</main>
        <PieDePagina />
      </div>
    </MotionConfig>
  );
}

export function EstadoFicha({ texto, enlace }: { texto: string; enlace?: ReactNode }) {
  return (
    <PaginaFicha>
      <div className="flex items-center justify-center py-28 px-4">
        <div className="text-center rounded-3xl bg-card px-8 py-7 shadow-sm">
          <p className="text-lg font-semibold mb-3">{texto}</p>
          {enlace}
        </div>
      </div>
    </PaginaFicha>
  );
}

/** Portada grande con la foto, el nombre y la categoría. */
export function Portada({ foto, nombre, etiqueta, frase, promedio, totalResenas, totalFotos, onVerFotos, refPortada }: {
  foto?: string | null;
  nombre: string;
  etiqueta: string;
  frase?: string | null;
  promedio?: number | null;
  totalResenas?: number;
  totalFotos?: number;
  onVerFotos?: () => void;
  refPortada?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div ref={refPortada} className="relative h-[58vh] min-h-[380px] max-h-[640px] overflow-hidden" style={{ backgroundColor: OSCURO }}>
      {foto ? (
        <motion.img
          src={foto}
          alt={nombre}
          initial={{ scale: 1.08, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <MontanasDecorativas />
      )}
      {/* Dos capas: un velo leve arriba y un degradado fuerte abajo, donde va el texto. */}
      <div className="absolute inset-0 bg-black/15" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A22] from-5% via-[#0F2A22]/75 via-45% to-transparent to-80%" />

      <div className="absolute inset-x-0 bottom-0 pb-24 md:pb-28">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}>
            <span className="inline-block rounded-full bg-white/90 text-[#0F2A22] text-xs font-bold uppercase tracking-wider px-3 py-1.5 mb-3">
              {etiqueta}
            </span>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.7)] max-w-4xl">{nombre}</h1>
            {frase && <p className="text-white text-lg md:text-xl mt-2 italic max-w-2xl drop-shadow-[0_1px_8px_rgba(0,0,0,0.8)]">“{frase}”</p>}
            <div className="flex flex-wrap items-center gap-3 mt-4">
              {totalResenas !== undefined && (
                <a href="#resenas" className="rounded-full bg-white/90 px-3 py-1.5 hover:bg-white transition">
                  <ResumenCalificacion promedio={promedio ?? null} total={totalResenas} />
                </a>
              )}
              {onVerFotos && (totalFotos ?? 0) > 1 && (
                <button onClick={onVerFotos} className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur text-white text-sm font-semibold px-3.5 py-1.5 hover:bg-black/60 transition">
                  <Camera className="w-4 h-4" aria-hidden="true" /> Ver {totalFotos} fotos
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** Silueta de cerros para cuando el lugar aún no tiene foto. */
function MontanasDecorativas() {
  return (
    <div className="absolute inset-0 bg-gradient-to-br from-[#1F5745] via-[#16463A] to-[#0B2B33]">
      <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute bottom-0 w-full h-2/3" aria-hidden="true">
        <path d="M0 260 L180 140 L320 230 L520 90 L700 210 L860 120 L1040 230 L1220 110 L1440 220 V400 H0Z" fill="#ffffff" fillOpacity="0.06" />
        <path d="M0 320 L240 220 L420 300 L640 190 L860 290 L1080 200 L1300 290 L1440 250 V400 H0Z" fill="#ffffff" fillOpacity="0.08" />
      </svg>
    </div>
  );
}

export type Dato = { icon: LucideIcon; titulo: string; valor: ReactNode };

/** Tarjeta blanca que se monta sobre el borde de la portada: datos clave y botones de contacto. */
export function TarjetaEsencial({ datos, whatsapp, telefono, web, instagram, facebook, direccion, nombre }: {
  datos: Dato[];
  whatsapp?: string | null;
  telefono?: string | null;
  web?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  direccion?: string | null;
  nombre: string;
}) {
  const comoLlegar = enlaceComoLlegar(direccion);
  const visibles = datos.filter((d) => d.valor);
  return (
    <div className="relative z-10 -mt-16 md:-mt-20 max-w-6xl mx-auto px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="rounded-3xl bg-card shadow-[0_20px_50px_-20px_rgba(15,42,34,0.35)] ring-1 ring-black/5 p-5 md:p-7 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center"
      >
        {visibles.length > 0 && (
          <dl className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {visibles.map((d) => (
              <div key={d.titulo} className="flex gap-3 items-start">
                <span className="w-10 h-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <d.icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{d.titulo}</dt>
                  <dd className="font-medium leading-snug">
                    {typeof d.valor === "string" && d.valor.includes(" · ")
                      ? d.valor.split(" · ").map((linea) => <span key={linea} className="block">{linea}</span>)
                      : d.valor}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        )}
        <div className="flex flex-wrap gap-2.5 lg:flex-col lg:min-w-[13rem]">
          {whatsapp && (
            <a href={enlaceWhatsapp(whatsapp, nombre)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#1FA855] text-white font-semibold px-5 py-3 hover:bg-[#178F47] hover:-translate-y-0.5 transition">
              <MessageCircle className="w-4 h-4" aria-hidden="true" /> Escribir por WhatsApp
            </a>
          )}
          {telefono && (
            <a href={`tel:${telefono}`} className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground font-semibold px-5 py-3 hover:opacity-90 hover:-translate-y-0.5 transition">
              <Phone className="w-4 h-4" aria-hidden="true" /> Llamar
            </a>
          )}
          {comoLlegar && (
            <a href={comoLlegar} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 rounded-full ring-1 ring-black/10 font-semibold px-5 py-3 hover:ring-primary hover:-translate-y-0.5 transition">
              <Navigation className="w-4 h-4" aria-hidden="true" /> Cómo llegar
            </a>
          )}
          {web && (
            <a href={web.startsWith("http") ? web : `https://${web}`} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 rounded-full ring-1 ring-black/10 font-semibold px-5 py-3 hover:ring-primary hover:-translate-y-0.5 transition">
              <Globe className="w-4 h-4" aria-hidden="true" /> Sitio web
            </a>
          )}
          {instagram && (
            <a href={enlaceRedSocial("instagram", instagram)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 rounded-full ring-1 ring-black/10 font-semibold px-5 py-3 hover:ring-primary hover:-translate-y-0.5 transition">
              <Instagram className="w-4 h-4" aria-hidden="true" /> Instagram
            </a>
          )}
          {facebook && (
            <a href={enlaceRedSocial("facebook", facebook)} target="_blank" rel="noopener noreferrer" className="flex-1 inline-flex items-center justify-center gap-2 rounded-full ring-1 ring-black/10 font-semibold px-5 py-3 hover:ring-primary hover:-translate-y-0.5 transition">
              <Facebook className="w-4 h-4" aria-hidden="true" /> Facebook
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/** Pestañas fijas para saltar entre secciones; marca la que se está viendo. */
export function Indice({ secciones }: { secciones: { id: string; titulo: string }[] }) {
  const [activa, setActiva] = useState(secciones[0]?.id);
  useEffect(() => {
    // La activa es la última sección cuyo inicio ya pasó bajo el encabezado y estas pestañas.
    let pendiente = false;
    const revisar = () => {
      pendiente = false;
      let actual = secciones[0]?.id;
      for (const s of secciones) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 170) actual = s.id;
      }
      setActiva(actual);
    };
    const alDesplazar = () => {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(revisar);
      }
    };
    revisar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, [secciones]);

  if (secciones.length < 2) return null;
  return (
    <nav aria-label="Secciones" className="sticky top-16 z-30 mt-6 bg-card border-b border-border">
      <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto scrollbar-hide">
        {secciones.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={`relative shrink-0 px-3.5 py-3 text-sm font-semibold transition-colors ${activa === s.id ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            {s.titulo}
            {activa === s.id && <motion.span layoutId="indice-subrayado" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary" />}
          </a>
        ))}
      </div>
    </nav>
  );
}

/**
 * Sección a todo el ancho. Recibe su tono por posición (ver <Secciones>) y dibuja arriba
 * una ola con su propio color, para pasar suavemente desde la sección anterior.
 */
export function Seccion({ id, titulo, subtitulo, children, tono = 0, conOla = true }: {
  id: string;
  titulo?: string;
  subtitulo?: ReactNode;
  children: ReactNode;
  tono?: number;
  conOla?: boolean;
}) {
  const color = TONOS[tono % TONOS.length];
  return (
    <section id={id} className="relative scroll-mt-32 backdrop-blur-xl" style={{ backgroundColor: color }}>
      {conOla && (
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none" aria-hidden="true" className="absolute -top-[47px] left-0 w-full h-12 pointer-events-none">
          <path d="M0 48 C 240 8, 480 0, 720 18 S 1200 44, 1440 10 V48 Z" fill={color} />
        </svg>
      )}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto px-4 py-14 md:py-20"
      >
        {titulo && (
          <header className="mb-8">
            <h2 className="font-heading text-3xl md:text-4xl font-bold">{titulo}</h2>
            {subtitulo && <p className="text-muted-foreground mt-2 max-w-2xl">{subtitulo}</p>}
          </header>
        )}
        {children}
      </motion.div>
    </section>
  );
}

/** Asigna los tonos alternados (y la ola) a las secciones que realmente se muestran. */
export function Secciones({ children }: { children: ReactNode }) {
  const lista = Children.toArray(children).filter(isValidElement);
  return <>{lista.map((hijo, i) => cloneElement(hijo as React.ReactElement<{ tono?: number; conOla?: boolean }>, { tono: i, conOla: i > 0 }))}</>;
}

/** Texto largo del dueño, cómodo de leer. */
export function Descripcion({ texto }: { texto: string }) {
  return <p className="text-lg leading-relaxed text-foreground/85 whitespace-pre-line max-w-3xl">{texto}</p>;
}

/** Mosaico de fotos: la primera grande, las demás alrededor. */
export function Mosaico({ fotos, onAbrir, nombre }: { fotos: string[]; onAbrir: (i: number) => void; nombre?: string }) {
  const max = 7;
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[140px] md:auto-rows-[180px] gap-2.5 md:gap-3">
      {fotos.slice(0, max).map((url, i) => (
        <motion.button
          key={url + i}
          onClick={() => onAbrir(i)}
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: Math.min(i, 6) * 0.06 }}
          className={`group relative overflow-hidden rounded-2xl bg-muted ${i === 0 ? "col-span-2 row-span-2" : ""}`}
          aria-label={`Ver foto ${i + 1} de ${fotos.length}`}
        >
          <img src={url} alt={nombre ? `${nombre} — foto ${i + 1}` : ""} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
          <span className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
          {i === max - 1 && fotos.length > max && (
            <span className="absolute inset-0 bg-[#0F2A22]/65 text-white font-semibold text-lg flex items-center justify-center">+{fotos.length - max} fotos</span>
          )}
        </motion.button>
      ))}
    </div>
  );
}

/** Lista de servicios o comodidades con íconos. */
export function Etiquetas({ items, iconos }: { items: string[]; iconos?: Record<string, LucideIcon> }) {
  return (
    <ul className="flex flex-wrap gap-2.5 md:gap-3">
      {items.map((a, i) => {
        const Icon = iconos?.[a];
        return (
          <motion.li
            key={a}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.04 }}
            className="inline-flex items-center gap-2.5 rounded-full bg-card ring-1 ring-black/5 shadow-sm py-2 pl-2 pr-4"
          >
            <span className="w-8 h-8 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              {Icon ? <Icon className="w-4 h-4" aria-hidden="true" /> : <span aria-hidden="true">✓</span>}
            </span>
            <span className="font-medium">{a}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}

export type ItemCarta = { id: string; nombre: string; descripcion: string | null; precio: string | null; categoria_menu: string | null };

/** Carta agrupada por sección, con puntos guía entre el plato y el precio. */
export function Carta({ items }: { items: ItemCarta[] }) {
  const grupos = new Map<string, ItemCarta[]>();
  for (const it of items) {
    const k = it.categoria_menu?.trim() || "Carta";
    grupos.set(k, [...(grupos.get(k) ?? []), it]);
  }
  return (
    <div className="grid md:grid-cols-2 gap-5">
      {[...grupos.entries()].map(([seccion, lista]) => (
        <div key={seccion} className="rounded-3xl bg-card ring-1 ring-black/5 p-6 md:p-7">
          <h3 className="font-heading text-xl font-bold text-primary mb-4">{seccion}</h3>
          <ul className="space-y-4">
            {lista.map((it) => (
              <li key={it.id}>
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold">{it.nombre}</span>
                  <span className="flex-1 border-b-2 border-dotted border-black/15 translate-y-[-4px]" aria-hidden="true" />
                  {it.precio && <span className="font-semibold text-accent shrink-0">{it.precio}</span>}
                </div>
                {it.descripcion && <p className="text-sm text-muted-foreground mt-0.5">{it.descripcion}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Mapa insertado por el dueño (código de Google Maps). */
export function Mapa({ iframe, direccion }: { iframe?: string | null; direccion?: string | null }) {
  const comoLlegar = enlaceComoLlegar(direccion);
  return (
    <div className="space-y-4">
      {iframe && (
        <div
          className="rounded-3xl overflow-hidden ring-1 ring-black/10 shadow-sm h-[320px] md:h-[420px] [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
          dangerouslySetInnerHTML={{ __html: iframe }}
        />
      )}
      {direccion && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="inline-flex items-center gap-2 font-medium"><MapPin className="w-5 h-5 text-primary" aria-hidden="true" /> {direccion}</p>
          {comoLlegar && (
            <a href={comoLlegar} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline">
              Abrir en Google Maps →
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/** Visor de fotos a pantalla completa, con flechas, teclado y deslizar en el celular. */
export function Visor({ fotos, indice, onCerrar, onCambiar }: { fotos: string[]; indice: number | null; onCerrar: () => void; onCambiar: (i: number) => void }) {
  const inicioToque = useRef<number | null>(null);
  const abierto = indice !== null && !!fotos[indice];

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key === "ArrowRight" && indice! < fotos.length - 1) onCambiar(indice! + 1);
      if (e.key === "ArrowLeft" && indice! > 0) onCambiar(indice! - 1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [abierto, indice, fotos.length, onCerrar, onCambiar]);

  return (
    <AnimatePresence>
      {abierto && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Visor de fotos"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-[#071A15]/95 flex items-center justify-center p-4"
          onClick={onCerrar}
          onTouchStart={(e) => (inicioToque.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (inicioToque.current === null) return;
            const dx = e.changedTouches[0].clientX - inicioToque.current;
            if (dx < -50 && indice! < fotos.length - 1) onCambiar(indice! + 1);
            if (dx > 50 && indice! > 0) onCambiar(indice! - 1);
            inicioToque.current = null;
          }}
        >
          <button onClick={onCerrar} className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Cerrar">
            <X className="w-6 h-6" />
          </button>
          {indice! > 0 && (
            <button className="absolute left-3 md:left-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Foto anterior" onClick={(e) => { e.stopPropagation(); onCambiar(indice! - 1); }}>
              <ChevronLeft className="w-7 h-7" />
            </button>
          )}
          <AnimatePresence mode="wait">
            <motion.img
              key={fotos[indice!]}
              src={fotos[indice!]}
              alt=""
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="max-h-[86vh] max-w-[92vw] object-contain rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </AnimatePresence>
          {indice! < fotos.length - 1 && (
            <button className="absolute right-3 md:right-6 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Foto siguiente" onClick={(e) => { e.stopPropagation(); onCambiar(indice! + 1); }}>
              <ChevronRight className="w-7 h-7" />
            </button>
          )}
          <span className="absolute bottom-5 rounded-full bg-white/10 text-white text-sm px-3 py-1">{indice! + 1} / {fotos.length}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Barra de contacto que aparece al bajar, cuando ya no se ve la portada. */
export function BarraContacto({ nombre, whatsapp, telefono, refPortada }: {
  nombre: string;
  whatsapp?: string | null;
  telefono?: string | null;
  refPortada: React.RefObject<HTMLDivElement>;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = refPortada.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting), { threshold: 0 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [refPortada]);

  if (!whatsapp && !telefono) return null;
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 26, stiffness: 260 }}
          className="fixed bottom-3 inset-x-3 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:bottom-5 z-40"
        >
          <div className="flex items-center gap-2 rounded-full p-1.5 pl-5 shadow-2xl ring-1 ring-white/10 md:min-w-[26rem]" style={{ backgroundColor: OSCURO }}>
            <span className="flex-1 min-w-0 truncate text-white font-semibold text-sm">{nombre}</span>
            {telefono && (
              <a href={`tel:${telefono}`} aria-label="Llamar" className="w-11 h-11 shrink-0 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20">
                <Phone className="w-5 h-5" />
              </a>
            )}
            {whatsapp && (
              <a href={enlaceWhatsapp(whatsapp, nombre)} target="_blank" rel="noopener noreferrer" className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#1FA855] text-white font-semibold text-sm px-5 py-3 hover:bg-[#178F47]">
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp
              </a>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
