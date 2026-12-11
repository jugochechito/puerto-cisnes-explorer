import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ImagePlus, Loader2, LogOut, MapPin, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";
import Seo from "@/components/Seo";
import ThemeToggle from "@/components/ThemeToggle";
import { useGlassTheme } from "@/hooks/useGlassTheme";

/**
 * Piezas comunes de las páginas de los dueños de negocio (panel y editores).
 * Todo usa el tema claro del sitio y elementos nativos (select, confirmación en línea)
 * para que no aparezcan menús o ventanas con el tema oscuro antiguo.
 */

/** Sesión actual; si no hay, manda al login. */
export function useSesion() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setCargando(false);
    });
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setCargando(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!cargando && !session) navigate("/login");
  }, [cargando, session, navigate]);

  return { session, cargando };
}

export function Cargando() {
  const [theme] = useGlassTheme();
  return (
    <div className="theme-glass min-h-screen flex items-center justify-center text-muted-foreground gap-2" data-theme={theme}>
      <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Cargando…
    </div>
  );
}

/** Marco de todas las páginas del panel: barra superior simple y contenido centrado. */
export function PanelLayout({
  titulo,
  subtitulo,
  volver = true,
  acciones,
  children,
}: {
  titulo: string;
  subtitulo?: ReactNode;
  volver?: boolean;
  acciones?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const [theme] = useGlassTheme();
  const salir = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  return (
    <div className="theme-glass min-h-screen" data-theme={theme}>
      <Seo title={titulo} description="Panel privado de administración de Puerto Cisnes Turismo." noindex />
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center gap-4">
          <Link to="/" className="font-heading text-lg font-bold text-primary shrink-0">Puerto Cisnes</Link>
          <span className="text-sm text-muted-foreground hidden sm:inline">Panel de negocios</span>
          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <button onClick={salir} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
              <LogOut className="w-4 h-4" aria-hidden="true" /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-6 pb-28">
        {volver && (
          <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary mb-4">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Volver a mi panel
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <h1 className="font-heading text-3xl font-bold">{titulo}</h1>
            {subtitulo && <p className="text-muted-foreground mt-1">{subtitulo}</p>}
          </div>
          {acciones}
        </div>
        <div className="space-y-5">{children}</div>
      </main>
    </div>
  );
}

/** Tarjeta blanca con título: cada bloque del panel o del editor. */
export function Seccion({ id, titulo, descripcion, children, className = "" }: {
  id?: string;
  titulo?: string;
  descripcion?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-24 rounded-2xl bg-card ring-1 ring-black/5 shadow-sm p-5 sm:p-6 ${className}`}>
      {titulo && <h2 className="font-heading text-xl font-bold">{titulo}</h2>}
      {descripcion && <p className="text-sm text-muted-foreground mt-1">{descripcion}</p>}
      <div className={titulo || descripcion ? "mt-5 space-y-4" : "space-y-4"}>{children}</div>
    </section>
  );
}

export const claseCampo =
  "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-base sm:text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition";

/** Etiqueta + campo + ayuda. */
export function Campo({ id, etiqueta, ayuda, opcional, children }: {
  id: string;
  etiqueta: string;
  ayuda?: ReactNode;
  opcional?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-1.5">
        {etiqueta} {opcional && <span className="font-normal text-muted-foreground">(opcional)</span>}
      </label>
      {children}
      {ayuda && <p className="text-xs text-muted-foreground mt-1.5">{ayuda}</p>}
    </div>
  );
}

/** Campo de texto de una línea o de varias. */
export function Texto({ id, etiqueta, valor, onCambio, ayuda, opcional, placeholder, lineas, tipo = "text", maximo }: {
  id: string;
  etiqueta: string;
  valor: string;
  onCambio: (v: string) => void;
  ayuda?: ReactNode;
  opcional?: boolean;
  placeholder?: string;
  lineas?: number;
  tipo?: string;
  maximo?: number;
}) {
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={ayuda} opcional={opcional}>
      {lineas ? (
        <textarea id={id} value={valor} onChange={(e) => onCambio(e.target.value)} rows={lineas} placeholder={placeholder} maxLength={maximo} className={claseCampo} />
      ) : (
        <input id={id} type={tipo} value={valor} onChange={(e) => onCambio(e.target.value)} placeholder={placeholder} maxLength={maximo} className={claseCampo} />
      )}
    </Campo>
  );
}

/** Lista desplegable nativa (en el celular abre el selector del sistema). */
export function Opciones({ id, etiqueta, valor, onCambio, opciones, ayuda, placeholder }: {
  id: string;
  etiqueta: string;
  valor: string;
  onCambio: (v: string) => void;
  opciones: { value: string; label: string }[];
  ayuda?: ReactNode;
  placeholder?: string;
}) {
  return (
    <Campo id={id} etiqueta={etiqueta} ayuda={ayuda}>
      <select id={id} value={valor} onChange={(e) => onCambio(e.target.value)} className={claseCampo}>
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {opciones.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Campo>
  );
}

/** Sube un archivo al bucket "fotos" y devuelve su URL pública (o null si falla). */
export async function subirFoto(carpeta: string, archivo: File): Promise<string | null> {
  const ext = archivo.name.split(".").pop() || "jpg";
  const ruta = `${carpeta}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await supabase.storage.from("fotos").upload(ruta, archivo);
  if (error) return null;
  return supabase.storage.from("fotos").getPublicUrl(ruta).data.publicUrl;
}

/** Foto de portada: muestra la actual y permite cambiarla (se guarda al instante). */
export function FotoPortada({ url, onElegir, subiendo }: { url?: string | null; onElegir: (f: File) => void; subiendo?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={subiendo}
        className="group relative block w-full aspect-[16/9] overflow-hidden rounded-xl border-2 border-dashed border-border bg-muted/40 hover:border-primary transition"
      >
        {url ? (
          <img src={url} alt="Foto de portada" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImagePlus className="w-8 h-8" aria-hidden="true" />
            <span className="text-sm font-medium">Toca para subir la foto de portada</span>
          </span>
        )}
        {url && (
          <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold text-foreground shadow">
            Cambiar foto
          </span>
        )}
        {subiendo && (
          <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-foreground gap-2 font-medium">
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Subiendo…
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onElegir(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** Cuadrícula de fotos con botón para agregar y para quitar cada una. */
export function GaleriaFotos({ fotos, onAgregar, onQuitar, maximo, textoAgregar = "Agregar fotos", subiendo }: {
  fotos: { id: string; url: string }[];
  onAgregar: (archivos: File[]) => void;
  onQuitar: (id: string) => void;
  maximo?: number;
  textoAgregar?: string;
  subiendo?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const puedeAgregar = maximo === undefined || fotos.length < maximo;
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
      {fotos.map((f) => (
        <div key={f.id} className="relative aspect-square overflow-hidden rounded-lg ring-1 ring-black/10">
          <img src={f.url} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onQuitar(f.id)}
            aria-label="Quitar esta foto"
            className="absolute top-1.5 right-1.5 rounded-full bg-white/95 p-1.5 text-destructive shadow hover:bg-white"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
      {puedeAgregar && (
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={subiendo}
          className="aspect-square rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 text-muted-foreground hover:border-primary hover:text-primary transition p-2 text-center"
        >
          {subiendo ? <Loader2 className="w-6 h-6 animate-spin" /> : <ImagePlus className="w-6 h-6" aria-hidden="true" />}
          <span className="text-xs font-medium">{subiendo ? "Subiendo…" : textoAgregar}</span>
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple={maximo === undefined || maximo - fotos.length > 1}
        className="hidden"
        onChange={(e) => {
          const archivos = Array.from(e.target.files || []);
          if (archivos.length) onAgregar(maximo === undefined ? archivos : archivos.slice(0, maximo - fotos.length));
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** Mapa de Google (código para insertar), escondido en un desplegable porque es opcional. */
export function CampoMapa({ valor, onCambio }: { valor: string; onCambio: (v: string) => void }) {
  return (
    <details className="group rounded-xl border border-border bg-muted/30 open:bg-transparent" open={!!valor}>
      <summary className="cursor-pointer list-none px-4 py-3 flex items-center gap-2 text-sm font-semibold">
        <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
        {valor ? "Mapa de Google (configurado)" : "Agregar un mapa de Google (opcional)"}
        <span className="ml-auto text-muted-foreground group-open:rotate-180 transition">▾</span>
      </summary>
      <div className="px-4 pb-4 space-y-3">
        <ol className="text-sm text-muted-foreground list-decimal list-inside space-y-1">
          <li>Busca tu negocio en <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Maps</a>.</li>
          <li>Toca <strong>Compartir</strong> → <strong>Insertar un mapa</strong> → <strong>Copiar HTML</strong>.</li>
          <li>Pégalo aquí abajo.</li>
        </ol>
        <textarea
          aria-label="Código del mapa de Google"
          value={valor}
          onChange={(e) => onCambio(e.target.value)}
          rows={3}
          placeholder='<iframe src="https://www.google.com/maps/embed?..."></iframe>'
          className={`${claseCampo} font-mono text-xs`}
        />
      </div>
    </details>
  );
}

/** Barra fija abajo con el botón Guardar; aparece destacada cuando hay cambios sin guardar. */
export function BarraGuardar({ hayCambios, guardando, onGuardar, texto = "Guardar cambios" }: {
  hayCambios: boolean;
  guardando: boolean;
  onGuardar: () => void;
  texto?: string;
}) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-40 border-t border-black/5 bg-background/95 backdrop-blur">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
        <p className="text-sm text-muted-foreground flex-1">
          {guardando ? "Guardando…" : hayCambios ? "Tienes cambios sin guardar." : "Todo está guardado."}
        </p>
        <button
          type="button"
          onClick={onGuardar}
          disabled={!hayCambios || guardando}
          className="rounded-full bg-primary text-primary-foreground font-semibold px-6 py-2.5 disabled:opacity-40 hover:opacity-90 transition"
        >
          {guardando ? "Guardando…" : texto}
        </button>
      </div>
    </div>
  );
}

/** Eliminar con confirmación en la misma tarjeta (sin ventanas emergentes). */
export function ZonaEliminar({ nombre, onEliminar }: { nombre: string; onEliminar: () => Promise<void> }) {
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  return (
    <section className="rounded-2xl ring-1 ring-destructive/25 bg-destructive/5 p-5 sm:p-6">
      <h2 className="font-semibold">Eliminar mi ficha</h2>
      {!confirmando ? (
        <>
          <p className="text-sm text-muted-foreground mt-1">Tu página dejará de aparecer en la guía. Tu membresía no se cancela.</p>
          <button type="button" onClick={() => setConfirmando(true)} className="mt-3 text-sm font-semibold text-destructive hover:underline">
            Eliminar “{nombre}”
          </button>
        </>
      ) : (
        <>
          <p className="text-sm mt-1">¿Seguro? Se borrará “{nombre}” con sus fotos y su carta. <strong>No se puede deshacer.</strong></p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={eliminando}
              onClick={async () => {
                setEliminando(true);
                await onEliminar();
                setEliminando(false);
              }}
              className="rounded-full bg-destructive text-destructive-foreground text-sm font-semibold px-4 py-2 disabled:opacity-50"
            >
              {eliminando ? "Eliminando…" : "Sí, eliminar"}
            </button>
            <button type="button" onClick={() => setConfirmando(false)} className="rounded-full ring-1 ring-black/10 bg-card text-sm font-semibold px-4 py-2">
              Cancelar
            </button>
          </div>
        </>
      )}
    </section>
  );
}

/** true si el formulario cambió respecto de lo guardado. */
export function hayDiferencias<T extends Record<string, unknown>>(actual: T, original: T) {
  return Object.keys(actual).some((k) => JSON.stringify(actual[k]) !== JSON.stringify(original[k]));
}

/** Accesos rápidos a cada parte de un formulario largo. */
export function SaltarA({ partes }: { partes: { id: string; texto: string }[] }) {
  return (
    <nav aria-label="Ir a una parte de la ficha" className="-mx-4 px-4 overflow-x-auto scrollbar-hide">
      <div className="flex gap-2 w-max pb-1">
        {partes.map((p) => (
          <a
            key={p.id}
            href={`#${p.id}`}
            className="rounded-full bg-card ring-1 ring-black/10 px-3.5 py-1.5 text-sm font-medium whitespace-nowrap hover:ring-primary hover:text-primary transition"
          >
            {p.texto}
          </a>
        ))}
      </div>
    </nav>
  );
}
