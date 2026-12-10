import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MultiImageUploader from "@/components/MultiImageUploader";
import EditorCarta from "@/components/negocio/EditorCarta";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import {
  ArrowLeft, Store, CreditCard, LogOut, Save, Plus, Trash2, ImagePlus,
  CheckCircle, XCircle, Clock, Edit, MapPin, Info, UtensilsCrossed,
  FileText, Phone, Image as ImageIcon, Tag, Eye, ExternalLink
} from "lucide-react";

// Componente reutilizable: instrucciones para obtener el iframe de Google Maps
function IframeMapaInstrucciones() {
  return (
    <details className="text-xs text-muted-foreground bg-muted/30 rounded-md p-3 border border-border">
      <summary className="cursor-pointer text-foreground font-medium flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5" /> ¿Cómo obtengo el código iframe de Google Maps?
      </summary>
      <ol className="mt-2 space-y-1 list-decimal list-inside leading-relaxed">
        <li>Abre <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google Maps</a> y busca tu ubicación.</li>
        <li>Haz clic en <strong>"Compartir"</strong> (o el ícono de los tres puntos → Compartir).</li>
        <li>Selecciona la pestaña <strong>"Insertar un mapa"</strong>.</li>
        <li>Haz clic en <strong>"COPIAR HTML"</strong>.</li>
        <li>Pega aquí el código completo (empieza con <code className="bg-background px-1 rounded">&lt;iframe ...&gt;</code>).</li>
      </ol>
    </details>
  );
}
import type { Session } from "@supabase/supabase-js";

const MONTO_MEMBRESIA = 1000;
const CATEGORIAS = [
  { value: "restaurantes", label: "Restaurante" },
  { value: "hospedaje", label: "Hospedaje" },
  { value: "supermercados", label: "Supermercado" },
  { value: "otros", label: "Otro" },
];

const AMENIDADES_OPTIONS = ["WiFi", "Estacionamiento", "Tinaja", "TV", "Cocina", "Calefacción", "Quincho", "Piscina"];
const CATEGORIAS_MENU = [
  { value: "entrada", label: "Entrada" },
  { value: "principal", label: "Plato Principal" },
  { value: "postre", label: "Postre" },
  { value: "bebida", label: "Bebida" },
  { value: "otro", label: "Otro" },
];

export default function MiNegocio() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!session) {
    navigate("/login");
    return null;
  }

  return <DashboardContent session={session} />;
}

function DashboardContent({ session }: { session: Session }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = session.user.id;

  // Check active membership
  const { data: membresia, isLoading: loadingMembresia } = useQuery({
    queryKey: ["mi-membresia", userId],
    queryFn: async () => {
      const { data } = await (supabase
        .from("membresias")
        .select("*") as any)
        .eq("user_id", userId)
        .eq("estado", "activa")
        .gte("fecha_fin", new Date().toISOString())
        .order("fecha_fin", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  // Get user's comercio
  const { data: comercio, isLoading: loadingComercio } = useQuery({
    queryKey: ["mi-comercio", userId],
    queryFn: async () => {
      const { data } = await (supabase
        .from("comercios")
        .select("*") as any)
        .eq("user_id", userId)
        .maybeSingle();
      return data;
    },
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const handlePagar = () => {
    navigate("/membresia");
  };

  if (loadingMembresia || loadingComercio) {
    return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  }

  const hasActiveMembership = !!membresia;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Inicio
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <LogOut className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2">Mi Negocio</h1>
        <p className="text-muted-foreground mb-8">{session.user.email}</p>

        {/* Membership Status */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {hasActiveMembership ? (
                  <CheckCircle className="w-6 h-6 text-accent" />
                ) : (
                  <XCircle className="w-6 h-6 text-destructive" />
                )}
                <div>
                  <p className="font-medium text-foreground">
                    {hasActiveMembership ? "Membresía Activa" : "Sin Membresía"}
                  </p>
                  {hasActiveMembership && membresia.fecha_fin && (
                    <p className="text-sm text-muted-foreground">
                      Vence: {new Date(membresia.fecha_fin).toLocaleDateString("es-CL")}
                    </p>
                  )}
                </div>
              </div>
              {!hasActiveMembership && (
                <Button onClick={handlePagar} size="sm">
                  <CreditCard className="w-4 h-4 mr-2" /> Pagar ${MONTO_MEMBRESIA.toLocaleString("es-CL")}/mes
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Content based on membership */}
        {!hasActiveMembership ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <Store className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-foreground mb-2">Paga tu membresía para comenzar</h2>
              <p className="text-muted-foreground mb-4">
                Una vez que tu pago sea confirmado, podrás crear y gestionar tu establecimiento en el directorio.
              </p>
              <Button onClick={handlePagar}>
                <CreditCard className="w-4 h-4 mr-2" /> Pagar Membresía
              </Button>
            </CardContent>
          </Card>
        ) : !comercio ? (
          <CreateComercioForm userId={userId} onCreated={() => queryClient.invalidateQueries({ queryKey: ["mi-comercio"] })} />
        ) : (
          <EditComercioForm comercio={comercio} onUpdated={() => queryClient.invalidateQueries({ queryKey: ["mi-comercio"] })} onDeleted={() => { queryClient.invalidateQueries({ queryKey: ["mi-comercio"] }); navigate("/dashboard"); }} />
        )}
      </div>
    </div>
  );
}

function SectionHeader({ num, icon: Icon, title, description }: { num: number; icon: any; title: string; description?: string }) {
  return (
    <div className="flex items-start gap-3 pb-3 border-b border-border">
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold">
        {num}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Icon className="w-4 h-4 text-primary" /> {title}
        </h3>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
    </div>
  );
}

function CreateComercioForm({ userId, onCreated }: { userId: string; onCreated: () => void }) {
  const [form, setForm] = useState({
    nombre: "", categoria: "", descripcion: "", direccion: "", telefono: "", whatsapp: "", horario: "", slogan: "", mapa_iframe: "",
  });
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [galeriaFiles, setGaleriaFiles] = useState<File[]>([]);
  const [cartaFiles, setCartaFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const isRestaurante = form.categoria === "restaurantes";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre || !form.categoria) {
      toast.error("Nombre y categoría son requeridos");
      return;
    }
    setSaving(true);

    const { data: nuevoComercio, error } = await (supabase.from("comercios").insert({
      ...form,
      user_id: userId,
      descripcion: form.descripcion || null,
      direccion: form.direccion || null,
      telefono: form.telefono || null,
      whatsapp: form.whatsapp || null,
      horario: form.horario || null,
      slogan: form.slogan || null,
      mapa_iframe: form.mapa_iframe || null,
    } as any).select().single() as any);

    if (error || !nuevoComercio) {
      toast.error("Error al crear: " + (error?.message || ""));
      setSaving(false);
      return;
    }

    if (fotoFile) {
      const ext = fotoFile.name.split(".").pop();
      const path = `comercios/${nuevoComercio.id}/principal_${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("fotos").upload(path, fotoFile);
      if (!upErr) {
        const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
        await supabase.from("comercios").update({ foto_url: url }).eq("id", nuevoComercio.id);
      }
    }

    for (const file of galeriaFiles) {
      const ext = file.name.split(".").pop();
      const path = `comercios/${nuevoComercio.id}/${Date.now()}_${Math.random().toString(36).slice(2, 7)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("fotos").upload(path, file);
      if (!upErr) {
        const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
        await supabase.from("comercio_imagenes").insert({ comercio_id: nuevoComercio.id, foto_url: url } as any);
      }
    }

    // Carta (solo restaurantes) — orden -1..-4
    if (isRestaurante) {
      const cartaToUpload = cartaFiles.slice(0, 4);
      for (let i = 0; i < cartaToUpload.length; i++) {
        const file = cartaToUpload[i];
        const ext = file.name.split(".").pop();
        const path = `comercios/${nuevoComercio.id}/menu_${Date.now()}_${i}.${ext}`;
        const { error: upErr } = await supabase.storage.from("fotos").upload(path, file);
        if (!upErr) {
          const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
          await supabase.from("comercio_imagenes").insert({
            comercio_id: nuevoComercio.id,
            foto_url: url,
            orden: -(i + 1),
          } as any);
        }
      }
    }

    toast.success("¡Establecimiento creado!");
    onCreated();
    setSaving(false);
  };

  const inputCls = "w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition";

  return (
    <Card className="shadow-sm">
      <CardHeader className="bg-muted/30 border-b border-border">
        <CardTitle className="flex items-center gap-2 text-xl">
          <Store className="w-5 h-5 text-primary" /> Crear mi establecimiento
        </CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Completa la información paso a paso. Los campos con <span className="text-destructive">*</span> son obligatorios.
        </p>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-8">

          {/* SECCIÓN 1: Información básica */}
          <section className="space-y-4">
            <SectionHeader num={1} icon={Tag} title="Información básica" description="¿Cómo se llama y qué tipo de negocio es?" />
            <div className="space-y-4 pl-11">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">Nombre del establecimiento <span className="text-destructive">*</span></label>
                <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  className={inputCls} placeholder="Ej: Restaurante El Puerto" required />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">Tipo de servicio <span className="text-destructive">*</span></label>
                <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecciona una categoría..." /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">Slogan <span className="text-xs text-muted-foreground font-normal">(opcional)</span></label>
                <input value={form.slogan} onChange={(e) => setForm({ ...form, slogan: e.target.value })}
                  className={inputCls} placeholder="Una frase corta que te identifique" />
              </div>
            </div>
          </section>

          {/* SECCIÓN 2: Descripción */}
          <section className="space-y-4">
            <SectionHeader num={2} icon={FileText} title="Cuéntanos más" description="Describe tu negocio para que los visitantes te conozcan" />
            <div className="pl-11">
              <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                className={inputCls} rows={4}
                placeholder="Comparte qué te hace especial, tu historia, lo que ofreces..." />
            </div>
          </section>

          {/* SECCIÓN 3: Contacto y ubicación */}
          <section className="space-y-4">
            <SectionHeader num={3} icon={Phone} title="Contacto y ubicación" description="¿Cómo pueden contactarte y encontrarte?" />
            <div className="space-y-4 pl-11">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1">Teléfono</label>
                  <input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    className={inputCls} placeholder="+56 9 ..." />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground block mb-1">WhatsApp</label>
                  <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                    className={inputCls} placeholder="+56 9 ..." />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">Dirección</label>
                <input value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  className={inputCls} placeholder="Calle, número, sector" />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">Horario de atención</label>
                <input value={form.horario} onChange={(e) => setForm({ ...form, horario: e.target.value })}
                  className={inputCls} placeholder="Ej: Lun-Vie 9:00-18:00" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground block">
                  <MapPin className="w-4 h-4 inline mr-1" /> Mapa (código iframe de Google Maps)
                </label>
                <textarea value={form.mapa_iframe} onChange={(e) => setForm({ ...form, mapa_iframe: e.target.value })}
                  className={`${inputCls} font-mono text-xs`} rows={3}
                  placeholder='<iframe src="https://www.google.com/maps/embed?..." ...></iframe>' />
                <IframeMapaInstrucciones />
              </div>
            </div>
          </section>

          {/* SECCIÓN 4: Imágenes */}
          <section className="space-y-4">
            <SectionHeader num={4} icon={ImageIcon} title="Imágenes" description="Una buena foto vale más que mil palabras" />
            <div className="space-y-5 pl-11">
              {/* Foto principal */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground block">
                  Foto principal <span className="text-xs text-muted-foreground font-normal">— Aparece grande en la portada de tu página</span>
                </label>
                {fotoFile ? (
                  <div className="relative inline-block">
                    <img src={URL.createObjectURL(fotoFile)} alt="Vista previa" className="w-48 h-32 object-cover rounded-lg border-2 border-primary" />
                    <button type="button" onClick={() => setFotoFile(null)}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 shadow">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition">
                    <ImagePlus className="w-6 h-6 text-muted-foreground mb-1" />
                    <span className="text-xs text-muted-foreground">Haz clic para subir tu foto principal</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setFotoFile(e.target.files?.[0] || null)} />
                  </label>
                )}
              </div>

              {/* Galería */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground block">
                  Galería de fotos <span className="text-xs text-muted-foreground font-normal">— Imágenes adicionales ({galeriaFiles.length})</span>
                </label>
                {galeriaFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {galeriaFiles.map((f, i) => (
                      <div key={i} className="relative">
                        <img src={URL.createObjectURL(f)} alt="" className="w-20 h-20 object-cover rounded-lg border border-border" />
                        <button type="button"
                          onClick={() => setGaleriaFiles(galeriaFiles.filter((_, idx) => idx !== i))}
                          className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 shadow">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <label className="inline-flex items-center gap-2 text-sm text-primary cursor-pointer hover:underline">
                  <ImagePlus className="w-4 h-4" /> Agregar imágenes a la galería
                  <input type="file" accept="image/*" multiple className="hidden"
                    onChange={(e) => setGaleriaFiles([...galeriaFiles, ...Array.from(e.target.files || [])])} />
                </label>
              </div>
            </div>
          </section>

          {/* SECCIÓN 5: Carta (solo restaurantes) */}
          {isRestaurante && (
            <section className="space-y-4">
              <SectionHeader num={5} icon={UtensilsCrossed} title="Carta / Menú" description="Sube hasta 4 imágenes de tu carta de comida" />
              <div className="pl-11 space-y-3">
                <p className="text-xs text-muted-foreground bg-muted/30 rounded-md p-3 border border-border">
                  💡 Puedes subir fotos o capturas de tu menú impreso. Estas se mostrarán como tu carta en la página de tu restaurante.
                </p>
                {cartaFiles.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {cartaFiles.map((f, i) => (
                      <div key={i} className="relative">
                        <img src={URL.createObjectURL(f)} alt={`Carta ${i + 1}`} className="w-full h-28 object-cover rounded-lg border border-border" />
                        <button type="button"
                          onClick={() => setCartaFiles(cartaFiles.filter((_, idx) => idx !== i))}
                          className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {cartaFiles.length < 4 ? (
                  <label className="inline-flex items-center gap-2 text-sm text-primary cursor-pointer hover:underline">
                    <ImagePlus className="w-4 h-4" /> Agregar imagen de carta ({cartaFiles.length}/4)
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setCartaFiles([...cartaFiles, file].slice(0, 4));
                      e.target.value = "";
                    }} />
                  </label>
                ) : (
                  <p className="text-xs text-muted-foreground">Has alcanzado el máximo de 4 imágenes.</p>
                )}
              </div>
            </section>
          )}

          <div className="pt-4 border-t border-border">
            <Button type="submit" disabled={saving} size="lg" className="w-full">
              {saving ? "Creando..." : "✨ Crear mi establecimiento"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function EditComercioForm({ comercio, onUpdated, onDeleted }: { comercio: any; onUpdated: () => void; onDeleted: () => void }) {
  const [form, setForm] = useState({
    nombre: comercio.nombre || "",
    categoria: comercio.categoria || "",
    descripcion: comercio.descripcion || "",
    direccion: comercio.direccion || "",
    telefono: comercio.telefono || "",
    whatsapp: comercio.whatsapp || "",
    horario: comercio.horario || "",
    slogan: comercio.slogan || "",
    mapa_iframe: comercio.mapa_iframe || "",
  });
  const [amenidades, setAmenidades] = useState<string[]>(comercio.amenidades || []);
  const [saving, setSaving] = useState(false);
  const [fotoFile, setFotoFile] = useState<File | null>(null);

  // Images: galería (orden >= 0) y menú (orden -1..-4)
  const { data: allImages = [], refetch: refetchImages } = useQuery({
    queryKey: ["mi-comercio-images", comercio.id],
    queryFn: async () => {
      const { data } = await supabase.from("comercio_imagenes").select("*").eq("comercio_id", comercio.id).order("orden");
      return data || [];
    },
  });
  const images = allImages.filter((i: any) => (i.orden ?? 0) >= 0);
  const menuImages = allImages.filter((i: any) => (i.orden ?? 0) < 0).sort((a: any, b: any) => a.orden - b.orden);

  const handleSave = async () => {
    if (!form.nombre || !form.categoria) {
      toast.error("Nombre y categoría son requeridos");
      return;
    }
    setSaving(true);

    let foto_url = comercio.foto_url;
    if (fotoFile) {
      const ext = fotoFile.name.split(".").pop();
      const path = `comercios/${comercio.id}/principal_${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from("fotos").upload(path, fotoFile);
      if (!uploadErr) foto_url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    }

    const { error } = await supabase.from("comercios").update({
      ...form,
      foto_url,
      amenidades,
      descripcion: form.descripcion || null,
      direccion: form.direccion || null,
      telefono: form.telefono || null,
      whatsapp: form.whatsapp || null,
      horario: form.horario || null,
      slogan: form.slogan || null,
      mapa_iframe: form.mapa_iframe || null,
    }).eq("id", comercio.id);

    if (error) toast.error("Error: " + error.message);
    else { toast.success("Cambios guardados"); onUpdated(); }
    setSaving(false);
  };

  const handleAddImage = async (file: File) => {
    const ext = file.name.split(".").pop();
    const path = `comercios/${comercio.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("fotos").upload(path, file);
    if (error) { toast.error("Error al subir imagen"); return; }
    const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    await supabase.from("comercio_imagenes").insert({ comercio_id: comercio.id, foto_url: url, orden: 0 } as any);
    toast.success("Imagen agregada");
    refetchImages();
  };

  const handleDeleteImage = async (id: string) => {
    await supabase.from("comercio_imagenes").delete().eq("id", id);
    refetchImages();
  };

  const handleAddMenuImage = async (file: File) => {
    if (menuImages.length >= 4) { toast.error("Máximo 4 imágenes en la carta"); return; }
    const usedOrdenes = menuImages.map((m: any) => m.orden);
    const orden = [-1, -2, -3, -4].find((o) => !usedOrdenes.includes(o)) ?? -1;
    const ext = file.name.split(".").pop();
    const path = `comercios/${comercio.id}/menu_${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("fotos").upload(path, file);
    if (error) { toast.error("Error al subir imagen"); return; }
    const url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    await supabase.from("comercio_imagenes").insert({ comercio_id: comercio.id, foto_url: url, orden } as any);
    toast.success("Imagen de carta agregada");
    refetchImages();
  };

  const isRestaurante = form.categoria === "restaurantes";
  const isHospedaje = form.categoria === "hospedaje";

  return (
    <div className="space-y-6">
      {/* Acceso directo a la ficha pública, para ver cómo la ven los turistas. */}
      <Link
        to={`/comercio/${comercio.id}`}
        target="_blank"
        className="flex items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/10 px-4 py-3 text-sm font-semibold text-foreground hover:bg-primary/15"
      >
        <span className="flex items-center gap-2"><Eye className="w-4 h-4" aria-hidden="true" /> Ver mi página como la ven los turistas</span>
        <ExternalLink className="w-4 h-4" aria-hidden="true" />
      </Link>

      {/* Main info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Edit className="w-5 h-5" /> Editar Establecimiento
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Nombre *</label>
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Tipo de Servicio *</label>
            <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIAS.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Slogan</label>
            <input value={form.slogan} onChange={(e) => setForm({ ...form, slogan: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Descripción</label>
            <textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">Teléfono</label>
              <input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-1">WhatsApp</label>
              <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Dirección</label>
            <input value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Horario</label>
            <input value={form.horario} onChange={(e) => setForm({ ...form, horario: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              <MapPin className="w-4 h-4 inline mr-1" /> Mapa (código iframe de Google Maps)
            </label>
            <textarea value={form.mapa_iframe} onChange={(e) => setForm({ ...form, mapa_iframe: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm font-mono"
              rows={3}
              placeholder='<iframe src="https://www.google.com/maps/embed?..." ...></iframe>' />
            <IframeMapaInstrucciones />
          </div>

          {/* Foto principal (portada / hero) */}
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">
              Foto principal (portada / hero){" "}
              <span className="text-xs text-muted-foreground font-normal">— Imagen grande que aparece arriba en tu página</span>
            </label>
            {comercio.foto_url && !fotoFile && (
              <img src={comercio.foto_url} alt="" className="w-40 h-28 object-cover rounded border border-border mb-2" />
            )}
            {fotoFile && (
              <img src={URL.createObjectURL(fotoFile)} alt="Vista previa" className="w-40 h-28 object-cover rounded border border-primary mb-2" />
            )}
            <input type="file" accept="image/*" onChange={(e) => setFotoFile(e.target.files?.[0] || null)} className="text-sm text-muted-foreground" />
          </div>

          <Button onClick={handleSave} disabled={saving} className="w-full">
            <Save className="w-4 h-4 mr-2" /> {saving ? "Guardando..." : "Guardar Cambios"}
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="w-full"><Trash2 className="w-4 h-4 mr-2" /> Eliminar mi servicio</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>¿Eliminar tu establecimiento?</AlertDialogTitle>
                <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminará "{comercio.nombre}" y todo su contenido asociado.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={async () => {
                  const { error } = await supabase.from("comercios").delete().eq("id", comercio.id);
                  if (error) toast.error("Error: " + error.message);
                  else { toast.success("Establecimiento eliminado"); onDeleted(); }
                }}>Eliminar</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>

      {/* Amenidades for hospedaje */}
      {isHospedaje && (
        <Card>
          <CardHeader><CardTitle>Amenidades</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {AMENIDADES_OPTIONS.map((a) => (
                <button key={a} type="button" onClick={() => setAmenidades((prev) =>
                  prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
                )} className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  amenidades.includes(a) ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary/50"
                }`}>
                  {a}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gallery */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Galería de Fotos</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {images.map((img: any) => (
                <div key={img.id} className="relative group">
                  <img src={img.foto_url} alt="" className="w-20 h-20 object-cover rounded" />
                  <button onClick={() => handleDeleteImage(img.id)} aria-label="Eliminar foto"
                    className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <label className="flex items-center gap-2 text-sm text-primary cursor-pointer hover:underline">
            <ImagePlus className="w-4 h-4" /> Agregar imagen
            <input type="file" accept="image/*" className="hidden" onChange={(e) => {
              if (e.target.files?.[0]) handleAddImage(e.target.files[0]);
            }} />
          </label>
        </CardContent>
      </Card>

      {/* Carta / productos en texto: se muestra en la ficha y alimenta el buscador. */}
      {!isHospedaje && <EditorCarta comercioId={comercio.id} categoria={form.categoria} />}

      {/* Menu / Carta as images for restaurants */}
      {isRestaurante && (
        <Card>
          <CardHeader>
            <CardTitle>Menú / Carta</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              Sube hasta 4 imágenes de tu carta (por ejemplo, fotos o capturas del menú impreso). Estas imágenes se mostrarán como tu carta en la página de tu establecimiento.
            </p>
            {menuImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
                {menuImages.map((img: any) => (
                  <div key={img.id} className="relative group">
                    <img src={img.foto_url} alt="Imagen de carta" className="w-full h-32 object-cover rounded border border-border" />
                    <button onClick={() => handleDeleteImage(img.id)} aria-label="Eliminar foto"
                      className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {menuImages.length < 4 ? (
              <label className="flex items-center gap-2 text-sm text-primary cursor-pointer hover:underline">
                <ImagePlus className="w-4 h-4" /> Agregar imagen de carta ({menuImages.length}/4)
                <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                  if (e.target.files?.[0]) handleAddMenuImage(e.target.files[0]);
                  e.target.value = "";
                }} />
              </label>
            ) : (
              <p className="text-xs text-muted-foreground">Has alcanzado el máximo de 4 imágenes. Elimina una para subir otra.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
