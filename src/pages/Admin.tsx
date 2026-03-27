import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, Plus, Trash2, Check, X, Image, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import GalleryCategoryManager from "@/components/admin/GalleryCategoryManager";

const GalleryCategoryManagerLazy = () => <GalleryCategoryManager />;

type Tab = "comercios" | "transporte" | "experiencias" | "galeria";

const tabs: { key: Tab; label: string }[] = [
  { key: "comercios", label: "Comercio" },
  { key: "transporte", label: "Transporte" },
  { key: "experiencias", label: "Experiencias" },
  { key: "galeria", label: "Galería" },
];

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("comercios");
  const [items, setItems] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (!s) navigate("/admin/login");
    });
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (!s) navigate("/admin/login");
      setLoading(false);
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!session) return;
    fetchItems();
  }, [tab, session]);

  const fetchItems = async () => {
    const table = tab === "galeria" ? "galeria_fotos" : tab;
    const { data } = await supabase.from(table).select("*").order("created_at", { ascending: false });
    setItems(data || []);
  };

  const handleDelete = async (id: string) => {
    const table = tab === "galeria" ? "galeria_fotos" : tab;
    await supabase.from(table).delete().eq("id", id);
    toast.success("Eliminado");
    fetchItems();
  };

  const handleApprove = async (id: string) => {
    await supabase.from("galeria_fotos").update({ estado: "aprobada" }).eq("id", id);
    toast.success("Foto aprobada");
    fetchItems();
  };

  const handleReject = async (id: string) => {
    await supabase.from("galeria_fotos").update({ estado: "rechazada" }).eq("id", id);
    toast.success("Foto rechazada");
    fetchItems();
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!session) return null;

  return (
    <div className="pt-20 section-padding">
      <div className="container-narrow">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Volver
            </Link>
            <h1 className="font-heading text-3xl font-bold">Panel de Administración</h1>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-destructive">
            <LogOut className="w-4 h-4" /> Salir
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => { setTab(t.key); setShowForm(false); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab !== "galeria" && (
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium mb-6 hover:opacity-90">
            <Plus className="w-4 h-4" /> Agregar
          </button>
        )}

        {showForm && tab !== "galeria" && <AddForm tab={tab} onDone={() => { setShowForm(false); fetchItems(); }} />}

        {tab === "galeria" && <GalleryCategoryManagerLazy />}

        <div className="space-y-3 mt-4">
          {items.map((item) => (
            <div key={item.id} className="bg-card border border-border rounded-lg p-4 flex items-center gap-4">
              {item.foto_url && <img src={item.foto_url} alt="" className="w-16 h-16 object-cover rounded" />}
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.nombre || item.nombre_usuario || "Sin nombre"}</p>
                <p className="text-xs text-muted-foreground truncate">{item.descripcion || item.categoria || ""}</p>
                {item.estado && <span className={`text-xs px-2 py-0.5 rounded-full ${item.estado === "aprobada" ? "bg-primary/20 text-primary" : item.estado === "pendiente" ? "bg-accent/20 text-accent-foreground" : "bg-destructive/20 text-destructive"}`}>{item.estado}</span>}
              </div>
              <div className="flex gap-2">
                {tab === "galeria" && item.estado === "pendiente" && (
                  <>
                    <button onClick={() => handleApprove(item.id)} className="p-2 bg-primary/10 rounded-md hover:bg-primary/20"><Check className="w-4 h-4 text-primary" /></button>
                    <button onClick={() => handleReject(item.id)} className="p-2 bg-destructive/10 rounded-md hover:bg-destructive/20"><X className="w-4 h-4 text-destructive" /></button>
                  </>
                )}
                <button onClick={() => handleDelete(item.id)} className="p-2 bg-destructive/10 rounded-md hover:bg-destructive/20"><Trash2 className="w-4 h-4 text-destructive" /></button>
              </div>
            </div>
          ))}
          {items.length === 0 && <p className="text-center text-muted-foreground py-8">Sin registros</p>}
        </div>
      </div>
    </div>
  );
}

function GalleryUploadAdmin({ onDone }: { onDone: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [desc, setDesc] = useState("");
  const [uploading, setUploading] = useState(false);

  const upload = async () => {
    if (!file) return;
    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `galeria/${Date.now()}.${ext}`;
    const { error: ue } = await supabase.storage.from("fotos").upload(path, file);
    if (ue) { toast.error("Error al subir"); setUploading(false); return; }
    const { data: { publicUrl } } = supabase.storage.from("fotos").getPublicUrl(path);
    await supabase.from("galeria_fotos").insert({ foto_url: publicUrl, nombre_usuario: "Administrador", descripcion: desc || null, estado: "aprobada" });
    toast.success("Foto subida");
    setFile(null); setDesc(""); setUploading(false); onDone();
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4 flex flex-wrap items-end gap-3">
      <div className="flex-1 min-w-[200px]">
        <label className="text-xs text-muted-foreground block mb-1">Foto</label>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" />
      </div>
      <div className="flex-1 min-w-[200px]">
        <label className="text-xs text-muted-foreground block mb-1">Descripción</label>
        <input type="text" value={desc} onChange={(e) => setDesc(e.target.value)} className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
      </div>
      <button onClick={upload} disabled={uploading || !file}
        className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50">
        <Image className="w-4 h-4" /> {uploading ? "Subiendo..." : "Subir"}
      </button>
    </div>
  );
}

function AddForm({ tab, onDone }: { tab: string; onDone: () => void }) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const fields: Record<string, { key: string; label: string; type?: string; options?: { v: string; l: string }[] }[]> = {
    comercios: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "categoria", label: "Categoría", type: "select", options: [{ v: "restaurantes", l: "Restaurantes" }, { v: "comida_rapida", l: "Comida Rápida" }, { v: "tiendas", l: "Tiendas" }] },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
      { key: "direccion", label: "Dirección" },
    ],
    transporte: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
      { key: "sitio_web", label: "Sitio Web" },
    ],
    experiencias: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "categoria", label: "Categoría", type: "select", options: [{ v: "trekking", l: "Trekking" }, { v: "lancha", l: "Lancha" }, { v: "pesca", l: "Pesca" }] },
      { key: "dificultad", label: "Dificultad", type: "select", options: [{ v: "facil", l: "Fácil" }, { v: "moderado", l: "Moderado" }, { v: "dificil", l: "Difícil" }] },
      { key: "duracion", label: "Duración" },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
    ],
  };

  const save = async () => {
    if (!form.nombre) return toast.error("Nombre requerido");
    setSaving(true);
    let foto_url = null;
    if (file) {
      const ext = file.name.split(".").pop();
      const path = `${tab}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("fotos").upload(path, file);
      if (!error) {
        foto_url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
      }
    }
    const payload = { ...form, ...(foto_url ? { foto_url } : {}) };
    const { error } = await supabase.from(tab as any).insert(payload as any);
    if (error) toast.error("Error al guardar");
    else { toast.success("Guardado"); onDone(); }
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4 grid sm:grid-cols-2 gap-3">
      {(fields[tab] || []).map((f) => (
        <div key={f.key}>
          <label className="text-xs text-muted-foreground block mb-1">{f.label}</label>
          {f.type === "select" ? (
            <select value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm">
              <option value="">Seleccionar</option>
              {f.options?.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          ) : (
            <input type="text" value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
          )}
        </div>
      ))}
      <div>
        <label className="text-xs text-muted-foreground block mb-1">Foto</label>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" />
      </div>
      <div className="sm:col-span-2">
        <button onClick={save} disabled={saving}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-md text-sm font-medium disabled:opacity-50">
          {saving ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}
