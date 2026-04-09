import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ArrowLeft, LogOut, Save, Plus, Edit, MapPin, Trash2 } from "lucide-react";
import type { Session } from "@supabase/supabase-js";

const TIPOS_SERVICIO = [
  { value: "tour", label: "Tour guiado" },
  { value: "kayak", label: "Kayak" },
  { value: "cabalgata", label: "Cabalgata" },
  { value: "pesca", label: "Pesca deportiva" },
  { value: "navegacion", label: "Navegación" },
  { value: "avistamiento", label: "Avistamiento" },
  { value: "otro", label: "Otro" },
];

export default function MiServicioTuristico() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!session) { navigate("/login"); return null; }

  return <ServicioContent session={session} />;
}

function ServicioContent({ session }: { session: Session }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const userId = session.user.id;

  const { data: servicio, isLoading } = useQuery({
    queryKey: ["mi-servicio-turistico", userId],
    queryFn: async () => {
      const { data } = await (supabase.from("servicios_turisticos").select("*") as any)
        .eq("user_id", userId).maybeSingle();
      return data;
    },
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="flex items-center justify-between mb-8">
          <Link to="/dashboard" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" /> Mi Panel
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <LogOut className="w-4 h-4" /> Cerrar sesión
          </button>
        </div>

        <h1 className="text-3xl font-bold text-foreground mb-2">Mi Servicio Turístico</h1>
        <p className="text-muted-foreground mb-8">{session.user.email}</p>

        {!servicio ? (
          <CreateServicioForm userId={userId} onCreated={() => queryClient.invalidateQueries({ queryKey: ["mi-servicio-turistico"] })} />
        ) : (
          <EditServicioForm servicio={servicio} onUpdated={() => queryClient.invalidateQueries({ queryKey: ["mi-servicio-turistico"] })} onDeleted={() => { queryClient.invalidateQueries({ queryKey: ["mi-servicio-turistico"] }); navigate("/dashboard"); }} />
        )}
      </div>
    </div>
  );
}

function CreateServicioForm({ userId, onCreated }: { userId: string; onCreated: () => void }) {
  const [form, setForm] = useState({
    nombre: "", descripcion: "", tipo_servicio: "tour", precio: "", horario: "",
    sitio_web: "", direccion: "", telefono: "", whatsapp: "", mapa_iframe: "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre) { toast.error("Nombre es requerido"); return; }
    setSaving(true);
    const { error } = await supabase.from("servicios_turisticos").insert({
      nombre: form.nombre,
      user_id: userId,
      tipo_servicio: form.tipo_servicio,
      descripcion: form.descripcion || null,
      precio: form.precio || null,
      horario: form.horario || null,
      sitio_web: form.sitio_web || null,
      direccion: form.direccion || null,
      telefono: form.telefono || null,
      whatsapp: form.whatsapp || null,
      mapa_iframe: form.mapa_iframe || null,
    } as any);
    if (error) toast.error("Error al crear: " + error.message);
    else { toast.success("¡Servicio turístico creado!"); onCreated(); }
    setSaving(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Plus className="w-5 h-5" /> Crear Mi Servicio Turístico</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Nombre *" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} required />
          <div>
            <label className="text-sm font-medium text-foreground block mb-1">Tipo de Servicio *</label>
            <Select value={form.tipo_servicio} onValueChange={(v) => setForm({ ...form, tipo_servicio: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIPOS_SERVICIO.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <FormField label="Descripción" value={form.descripcion} onChange={(v) => setForm({ ...form, descripcion: v })} textarea />
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Precio" value={form.precio} onChange={(v) => setForm({ ...form, precio: v })} placeholder="Ej: $25.000 CLP" />
            <FormField label="Horario" value={form.horario} onChange={(v) => setForm({ ...form, horario: v })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Teléfono" value={form.telefono} onChange={(v) => setForm({ ...form, telefono: v })} />
            <FormField label="WhatsApp" value={form.whatsapp} onChange={(v) => setForm({ ...form, whatsapp: v })} />
          </div>
          <FormField label="Dirección" value={form.direccion} onChange={(v) => setForm({ ...form, direccion: v })} />
          <FormField label="Sitio Web" value={form.sitio_web} onChange={(v) => setForm({ ...form, sitio_web: v })} />
          <FormField label="Mapa (código iframe)" value={form.mapa_iframe} onChange={(v) => setForm({ ...form, mapa_iframe: v })} textarea placeholder="Pega aquí el iframe de Google Maps" />
          <Button type="submit" disabled={saving} className="w-full">
            {saving ? "Creando..." : "Crear Servicio Turístico"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function EditServicioForm({ servicio, onUpdated, onDeleted }: { servicio: any; onUpdated: () => void; onDeleted: () => void }) {
  const [form, setForm] = useState({
    nombre: servicio.nombre || "",
    descripcion: servicio.descripcion || "",
    tipo_servicio: servicio.tipo_servicio || "tour",
    precio: servicio.precio || "",
    horario: servicio.horario || "",
    sitio_web: servicio.sitio_web || "",
    direccion: servicio.direccion || "",
    telefono: servicio.telefono || "",
    whatsapp: servicio.whatsapp || "",
    mapa_iframe: servicio.mapa_iframe || "",
  });
  const [saving, setSaving] = useState(false);
  const [fotoFile, setFotoFile] = useState<File | null>(null);

  const handleSave = async () => {
    if (!form.nombre) { toast.error("Nombre es requerido"); return; }
    setSaving(true);

    let foto_url = servicio.foto_url;
    if (fotoFile) {
      const ext = fotoFile.name.split(".").pop();
      const path = `servicios/${servicio.id}/principal_${Date.now()}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from("fotos").upload(path, fotoFile);
      if (!uploadErr) foto_url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
    }

    const { error } = await supabase.from("servicios_turisticos").update({
      nombre: form.nombre,
      foto_url,
      tipo_servicio: form.tipo_servicio,
      descripcion: form.descripcion || null,
      precio: form.precio || null,
      horario: form.horario || null,
      sitio_web: form.sitio_web || null,
      direccion: form.direccion || null,
      telefono: form.telefono || null,
      whatsapp: form.whatsapp || null,
      mapa_iframe: form.mapa_iframe || null,
    } as any).eq("id", servicio.id);

    if (error) toast.error("Error: " + error.message);
    else { toast.success("Cambios guardados"); onUpdated(); }
    setSaving(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Edit className="w-5 h-5" /> Editar Servicio Turístico</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormField label="Nombre *" value={form.nombre} onChange={(v) => setForm({ ...form, nombre: v })} />
        <div>
          <label className="text-sm font-medium text-foreground block mb-1">Tipo de Servicio</label>
          <Select value={form.tipo_servicio} onValueChange={(v) => setForm({ ...form, tipo_servicio: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {TIPOS_SERVICIO.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <FormField label="Descripción" value={form.descripcion} onChange={(v) => setForm({ ...form, descripcion: v })} textarea />
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Precio" value={form.precio} onChange={(v) => setForm({ ...form, precio: v })} placeholder="Ej: $25.000 CLP" />
          <FormField label="Horario" value={form.horario} onChange={(v) => setForm({ ...form, horario: v })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Teléfono" value={form.telefono} onChange={(v) => setForm({ ...form, telefono: v })} />
          <FormField label="WhatsApp" value={form.whatsapp} onChange={(v) => setForm({ ...form, whatsapp: v })} />
        </div>
        <FormField label="Dirección" value={form.direccion} onChange={(v) => setForm({ ...form, direccion: v })} />
        <FormField label="Sitio Web" value={form.sitio_web} onChange={(v) => setForm({ ...form, sitio_web: v })} />
        <FormField label="Mapa (iframe)" value={form.mapa_iframe} onChange={(v) => setForm({ ...form, mapa_iframe: v })} textarea />
        <div>
          <label className="text-sm font-medium text-foreground block mb-1">Foto Principal</label>
          {servicio.foto_url && <img src={servicio.foto_url} alt="" className="w-32 h-24 object-cover rounded mb-2" />}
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
              <AlertDialogTitle>¿Eliminar tu servicio turístico?</AlertDialogTitle>
              <AlertDialogDescription>Esta acción no se puede deshacer. Se eliminará "{servicio.nombre}" permanentemente.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={async () => {
                const { error } = await supabase.from("servicios_turisticos").delete().eq("id", servicio.id);
                if (error) toast.error("Error: " + error.message);
                else { toast.success("Servicio eliminado"); onDeleted(); }
              }}>Eliminar</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

function FormField({ label, value, onChange, textarea, required, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; textarea?: boolean; required?: boolean; placeholder?: string;
}) {
  const cls = "w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm";
  return (
    <div>
      <label className="text-sm font-medium text-foreground block mb-1">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} className={cls} rows={2} placeholder={placeholder} />
      ) : (
        <input value={value} onChange={(e) => onChange(e.target.value)} className={cls} required={required} placeholder={placeholder} />
      )}
    </div>
  );
}
