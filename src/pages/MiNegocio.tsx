import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MultiImageUploader from "@/components/MultiImageUploader";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import {
  ArrowLeft, Store, CreditCard, LogOut, Save, Plus, Trash2, ImagePlus,
  CheckCircle, XCircle, Clock, Edit, MapPin, Info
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

  const handlePagar = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("crear-preferencia-mercadopago", {
        body: { comercio_id: comercio?.id || userId, comercio_nombre: comercio?.nombre || "Nuevo comercio", monto: MONTO_MEMBRESIA, user_id: userId },
      });
      if (error) throw error;
      if (data?.init_point) window.location.href = data.init_point;
    } catch (err: any) {
      toast.error("Error al generar el pago: " + (err.message || ""));
    }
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

function CreateComercioForm({ userId, onCreated }: { userId: string; onCreated: () => void }) {
  const [form, setForm] = useState({
    nombre: "", categoria: "", descripcion: "", direccion: "", telefono: "", whatsapp: "", horario: "", slogan: "", mapa_iframe: "",
  });
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [galeriaFiles, setGaleriaFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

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

    toast.success("¡Establecimiento creado!");
    onCreated();
    setSaving(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" /> Crear Mi Establecimiento
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Nombre *</label>
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
          </div>
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Tipo de Servicio *</label>
            <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v })}>
              <SelectTrigger><SelectValue placeholder="Selecciona..." /></SelectTrigger>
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
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" placeholder="Ej: Lun-Vie 9:00-18:00" />
          </div>

          {/* Foto principal */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Foto principal (portada / hero){" "}
              <span className="text-xs text-muted-foreground font-normal">— Imagen grande que aparece arriba en tu página</span>
            </label>
            {fotoFile && (
              <img src={URL.createObjectURL(fotoFile)} alt="Vista previa" className="w-40 h-28 object-cover rounded border border-border" />
            )}
            <input type="file" accept="image/*" onChange={(e) => setFotoFile(e.target.files?.[0] || null)}
              className="text-sm text-muted-foreground" />
          </div>

          {/* Galería */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground block">
              Galería de fotos{" "}
              <span className="text-xs text-muted-foreground font-normal">— Imágenes adicionales para tu galería</span>
            </label>
            {galeriaFiles.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {galeriaFiles.map((f, i) => (
                  <div key={i} className="relative">
                    <img src={URL.createObjectURL(f)} alt="" className="w-20 h-20 object-cover rounded border border-border" />
                    <button type="button"
                      onClick={() => setGaleriaFiles(galeriaFiles.filter((_, idx) => idx !== i))}
                      className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input type="file" accept="image/*" multiple
              onChange={(e) => setGaleriaFiles([...galeriaFiles, ...Array.from(e.target.files || [])])}
              className="text-sm text-muted-foreground" />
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

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Creando..." : "Crear Establecimiento"}
          </Button>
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

  // Images gallery
  const { data: images = [], refetch: refetchImages } = useQuery({
    queryKey: ["mi-comercio-images", comercio.id],
    queryFn: async () => {
      const { data } = await supabase.from("comercio_imagenes").select("*").eq("comercio_id", comercio.id).order("orden");
      return data || [];
    },
  });

  // Menu items
  const { data: menuItems = [], refetch: refetchMenu } = useQuery({
    queryKey: ["mi-comercio-menu", comercio.id],
    queryFn: async () => {
      const { data } = await supabase.from("comercio_menu_items").select("*").eq("comercio_id", comercio.id).order("orden");
      return data || [];
    },
  });

  const [menuForm, setMenuForm] = useState({ nombre: "", descripcion: "", precio: "", categoria_menu: "principal" });
  const [showMenuForm, setShowMenuForm] = useState(false);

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
    await supabase.from("comercio_imagenes").insert({ comercio_id: comercio.id, foto_url: url } as any);
    toast.success("Imagen agregada");
    refetchImages();
  };

  const handleDeleteImage = async (id: string) => {
    await supabase.from("comercio_imagenes").delete().eq("id", id);
    refetchImages();
  };

  const handleAddMenu = async () => {
    if (!menuForm.nombre) { toast.error("Nombre requerido"); return; }
    await supabase.from("comercio_menu_items").insert({
      comercio_id: comercio.id,
      nombre: menuForm.nombre,
      descripcion: menuForm.descripcion || null,
      precio: menuForm.precio || null,
      categoria_menu: menuForm.categoria_menu,
    } as any);
    toast.success("Plato agregado");
    setMenuForm({ nombre: "", descripcion: "", precio: "", categoria_menu: "principal" });
    setShowMenuForm(false);
    refetchMenu();
  };

  const handleDeleteMenu = async (id: string) => {
    await supabase.from("comercio_menu_items").delete().eq("id", id);
    refetchMenu();
  };

  const isRestaurante = form.categoria === "restaurantes";
  const isHospedaje = form.categoria === "hospedaje";

  return (
    <div className="space-y-6">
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
                  <button onClick={() => handleDeleteImage(img.id)}
                    className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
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

      {/* Menu for restaurants */}
      {isRestaurante && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Menú / Carta</span>
              <button onClick={() => setShowMenuForm(!showMenuForm)} className="text-sm text-primary hover:underline flex items-center gap-1">
                <Plus className="w-4 h-4" /> Agregar plato
              </button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showMenuForm && (
              <div className="grid grid-cols-2 gap-2 mb-4 bg-muted/30 p-3 rounded-lg">
                <input placeholder="Nombre *" value={menuForm.nombre} onChange={(e) => setMenuForm({ ...menuForm, nombre: e.target.value })}
                  className="col-span-2 px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
                <input placeholder="Descripción" value={menuForm.descripcion} onChange={(e) => setMenuForm({ ...menuForm, descripcion: e.target.value })}
                  className="px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
                <input placeholder="Precio" value={menuForm.precio} onChange={(e) => setMenuForm({ ...menuForm, precio: e.target.value })}
                  className="px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" />
                <Select value={menuForm.categoria_menu} onValueChange={(v) => setMenuForm({ ...menuForm, categoria_menu: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS_MENU.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Button onClick={handleAddMenu} size="sm">Guardar plato</Button>
              </div>
            )}
            {menuItems.length > 0 ? (
              <div className="space-y-2">
                {menuItems.map((m: any) => (
                  <div key={m.id} className="flex items-center gap-3 text-sm py-2 px-2 rounded hover:bg-muted/30">
                    <span className="flex-1 text-foreground">{m.nombre}</span>
                    {m.precio && <span className="text-accent text-xs">${m.precio}</span>}
                    <span className="text-xs text-muted-foreground capitalize">{m.categoria_menu}</span>
                    <button onClick={() => handleDeleteMenu(m.id)} className="p-1 hover:bg-destructive/10 rounded">
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Aún no has agregado platos a tu menú.</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
