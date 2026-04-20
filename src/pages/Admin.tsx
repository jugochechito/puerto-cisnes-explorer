import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, Plus, Trash2, ArrowLeft, Pencil, X, Bell, Check } from "lucide-react";
import { Link } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import GalleryCategoryManager from "@/components/admin/GalleryCategoryManager";
import RestaurantDetailManager from "@/components/admin/RestaurantDetailManager";
import UsersManager from "@/components/admin/UsersManager";
import BackgroundLayout from "@/components/BackgroundLayout";

type Tab = "comercios" | "transporte" | "experiencias" | "servicios_turisticos" | "galeria" | "comentarios" | "pagos" | "notificaciones" | "usuarios";

const tabs: { key: Tab; label: string }[] = [
  { key: "comercios", label: "Comercio" },
  { key: "transporte", label: "Transporte" },
  { key: "experiencias", label: "Turismo" },
  { key: "servicios_turisticos", label: "Serv. Turísticos" },
  { key: "galeria", label: "Galería" },
  { key: "comentarios", label: "Comentarios" },
  { key: "pagos", label: "💳 Pagos" },
  { key: "notificaciones", label: "🔔 Notificaciones" },
  { key: "usuarios", label: "👥 Usuarios" },
];

const comercioCategorias = [
  { value: "todos", label: "Todos" },
  { value: "restaurantes", label: "Restaurantes" },
  { value: "hospedaje", label: "Cabañas / Hospedaje" },
  { value: "supermercados", label: "Supermercados" },
  { value: "otros", label: "Otros Servicios" },
];

const AMENIDADES_OPTIONS = [
  "WiFi", "Estacionamiento", "Tinaja", "TV", "Calefacción", "Cocina equipada",
  "Lavadora", "Ropa de cama", "Toallas", "Parrilla/Quincho", "Vista al mar",
  "Jardín", "Mascotas permitidas", "Desayuno incluido",
];

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("comercios");
  const [catFilter, setCatFilter] = useState("todos");
  const [items, setItems] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const navigate = useNavigate();

  const ADMIN_EMAIL = "admin@puertocisnes.cl";

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      if (!s || s.user.email !== ADMIN_EMAIL) {
        navigate("/");
        return;
      }
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (_e === "SIGNED_OUT" || (s && s.user.email !== ADMIN_EMAIL)) navigate("/");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!session) return;
    fetchItems();
  }, [tab, catFilter, session]);

  const fetchItems = async () => {
    if (tab === "galeria" || tab === "comentarios" || tab === "pagos" || tab === "notificaciones" || tab === "usuarios") return;
    let query = supabase.from(tab as any).select("*").order("created_at", { ascending: false });
    if (tab === "comercios" && catFilter !== "todos") {
      query = query.eq("categoria", catFilter);
    }
    const { data } = await query;
    setItems(data || []);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este registro?")) return;
    await supabase.from(tab as any).delete().eq("id", id);
    toast.success("Eliminado");
    fetchItems();
  };

  const handleEdit = (item: any) => {
    setEditItem(item);
    setShowForm(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!session) return null;

  const filteredItems = items;

  return (
    <BackgroundLayout>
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

        {/* Main tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => { setTab(t.key); setShowForm(false); setEditItem(null); setCatFilter("todos"); }}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${tab === t.key ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Category sub-filters for comercios */}
        {tab === "comercios" && (
          <div className="flex flex-wrap gap-2 mb-6">
            {comercioCategorias.map((c) => (
              <button key={c.value} onClick={() => setCatFilter(c.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${catFilter === c.value ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/30 text-muted-foreground hover:text-foreground"}`}>
                {c.label}
              </button>
            ))}
          </div>
        )}

        {tab !== "galeria" && tab !== "comentarios" && tab !== "pagos" && tab !== "notificaciones" && (
          <button onClick={() => { setEditItem(null); setShowForm(!showForm); }} className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium mb-6 hover:opacity-90">
            <Plus className="w-4 h-4" /> Agregar
          </button>
        )}

        {showForm && tab !== "galeria" && tab !== "comentarios" && tab !== "pagos" && tab !== "notificaciones" && (
          <AddForm
            tab={tab}
            editItem={editItem}
            defaultCategoria={catFilter !== "todos" ? catFilter : undefined}
            onDone={() => { setShowForm(false); setEditItem(null); fetchItems(); }}
            onCancel={() => { setShowForm(false); setEditItem(null); }}
          />
        )}

        {tab === "galeria" && <GalleryCategoryManager />}
        {tab === "comentarios" && <CommentModerator />}
        {tab === "pagos" && <PaymentsManager />}
        {tab === "notificaciones" && <NotificationsManager />}
        {tab === "usuarios" && <UsersManager />}

        {tab !== "galeria" && tab !== "comentarios" && tab !== "pagos" && tab !== "notificaciones" && tab !== "usuarios" && (
          <div className="space-y-3 mt-4">
            {filteredItems.map((item) => (
              <div key={item.id} className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-center gap-4">
                  {item.foto_url && <img src={item.foto_url} alt="" className="w-16 h-16 object-cover rounded" />}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{item.nombre || item.nombre_usuario || "Sin nombre"}</p>
                    <p className="text-xs text-muted-foreground truncate">{item.descripcion || ""}</p>
                    {item.categoria && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground mt-1 inline-block">
                        {comercioCategorias.find(c => c.value === item.categoria)?.label || item.categoria}
                      </span>
                    )}
                    {item.amenidades && item.amenidades.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {item.amenidades.map((a: string) => (
                          <span key={a} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{a}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(item)} className="p-2 bg-muted rounded-md hover:bg-muted/80" title="Editar">
                      <Pencil className="w-4 h-4 text-foreground" />
                    </button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 bg-destructive/10 rounded-md hover:bg-destructive/20">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                </div>
                {tab === "comercios" && item.categoria === "restaurantes" && (
                  <RestaurantDetailManager comercioId={item.id} />
                )}
                {tab === "comercios" && item.categoria === "hospedaje" && (
                  <RestaurantDetailManager comercioId={item.id} />
                )}
              </div>
            ))}
            {filteredItems.length === 0 && <p className="text-center text-muted-foreground py-8">Sin registros</p>}
          </div>
        )}
      </div>
    </div>
    </BackgroundLayout>
  );
}

function AddForm({ tab, editItem, defaultCategoria, onDone, onCancel }: { tab: string; editItem?: any; defaultCategoria?: string; onDone: () => void; onCancel: () => void }) {
  const isEdit = !!editItem;
  const [form, setForm] = useState<Record<string, string>>(() => {
    if (editItem) {
      const copy: Record<string, string> = {};
      for (const key of Object.keys(editItem)) {
        if (editItem[key] != null && key !== "id" && key !== "created_at" && key !== "foto_url" && key !== "amenidades") {
          copy[key] = String(editItem[key]);
        }
      }
      return copy;
    }
    if (defaultCategoria && tab === "comercios") {
      return { categoria: defaultCategoria };
    }
    return {};
  });
  const [amenidades, setAmenidades] = useState<string[]>(() => {
    if (editItem?.amenidades) return editItem.amenidades;
    return [];
  });
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const isHospedaje = form.categoria === "hospedaje";

  const fields: Record<string, { key: string; label: string; type?: string; options?: { v: string; l: string }[] }[]> = {
    comercios: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "slogan", label: "Slogan" },
      { key: "categoria", label: "Categoría", type: "select", options: [{ v: "restaurantes", l: "Restaurantes" }, { v: "hospedaje", l: "Cabañas / Hospedaje" }, { v: "supermercados", l: "Supermercados" }, { v: "otros", l: "Otros Servicios" }] },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
      { key: "direccion", label: "Dirección" },
      { key: "horario", label: "Horario" },
      { key: "mapa_iframe", label: "Iframe de Google Maps (pegar código embed)" },
    ],
    transporte: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
      { key: "sitio_web", label: "Sitio Web" },
      { key: "mapa_iframe", label: "Iframe de Google Maps (pegar código embed)" },
    ],
    experiencias: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "categoria", label: "Categoría", type: "select", options: [{ v: "trekking", l: "Trekking" }, { v: "lancha", l: "Lancha" }, { v: "pesca", l: "Pesca" }] },
      { key: "dificultad", label: "Dificultad", type: "select", options: [{ v: "facil", l: "Fácil" }, { v: "moderado", l: "Moderado" }, { v: "dificil", l: "Difícil" }] },
      { key: "duracion", label: "Duración" },
      { key: "direccion", label: "Dirección" },
      { key: "mapa_iframe", label: "Iframe de Google Maps (pegar código embed)" },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
    ],
    servicios_turisticos: [
      { key: "nombre", label: "Nombre" },
      { key: "descripcion", label: "Descripción" },
      { key: "tipo_servicio", label: "Tipo de servicio", type: "select", options: [{ v: "tour", l: "Tour guiado" }, { v: "kayak", l: "Kayak" }, { v: "cabalgata", l: "Cabalgata" }, { v: "pesca", l: "Pesca deportiva" }, { v: "navegacion", l: "Navegación" }, { v: "avistamiento", l: "Avistamiento" }, { v: "otro", l: "Otro" }] },
      { key: "precio", label: "Precio (ej: $25.000 CLP)" },
      { key: "horario", label: "Horario" },
      { key: "sitio_web", label: "Sitio Web" },
      { key: "direccion", label: "Dirección" },
      { key: "mapa_iframe", label: "Iframe de Google Maps (pegar código embed)" },
      { key: "telefono", label: "Teléfono" },
      { key: "whatsapp", label: "WhatsApp" },
    ],
  };

  const toggleAmenidad = (a: string) => {
    setAmenidades(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
  };

  const save = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!form.nombre) return toast.error("Nombre requerido");
    setSaving(true);
    let foto_url: string | null = null;
    if (file) {
      const ext = file.name.split(".").pop();
      const path = `${tab}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("fotos").upload(path, file);
      if (!error) {
        foto_url = supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
      }
    }
    const payload: any = { ...form, ...(foto_url ? { foto_url } : {}) };
    if (tab === "comercios") {
      payload.amenidades = amenidades;
    }

    if (isEdit) {
      const { error } = await supabase.from(tab as any).update(payload).eq("id", editItem.id);
      if (error) toast.error("Error al actualizar");
      else { toast.success("Actualizado"); onDone(); }
    } else {
      // Include user_id for tables with RLS requiring auth.uid() = user_id
      if (["comercios", "transporte", "servicios_turisticos"].includes(tab) && user?.id) {
        payload.user_id = user.id;
      }
      const { error } = await supabase.from(tab as any).insert(payload);
      if (error) toast.error("Error al guardar");
      else { toast.success("Guardado"); onDone(); }
    }
    setSaving(false);
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 mb-4 grid sm:grid-cols-2 gap-3">
      <div className="sm:col-span-2 flex items-center justify-between mb-1">
        <h3 className="font-heading text-sm font-semibold">{isEdit ? "Editar registro" : "Nuevo registro"}</h3>
        <button onClick={onCancel} className="text-xs text-muted-foreground hover:text-foreground">Cancelar</button>
      </div>
      {(fields[tab] || []).map((f) => (
        <div key={f.key}>
          <label className="text-xs text-muted-foreground block mb-1">{f.label}</label>
          {f.type === "select" ? (
            <select value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm">
              <option value="">Seleccionar</option>
              {f.options?.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          ) : f.key === "mapa_iframe" ? (
            <textarea value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              placeholder='<iframe src="https://www.google.com/maps/embed?..." ...></iframe>'
              rows={3}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm sm:col-span-2" />
          ) : (
            <input type="text" value={form[f.key] || ""} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm" />
          )}
        </div>
      ))}

      {/* Amenidades section for hospedaje */}
      {tab === "comercios" && isHospedaje && (
        <div className="sm:col-span-2">
          <label className="text-xs text-muted-foreground block mb-2">Servicios / Amenidades</label>
          <div className="flex flex-wrap gap-2">
            {AMENIDADES_OPTIONS.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenidad(a)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  amenidades.includes(a)
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-muted/30 text-muted-foreground hover:text-foreground"
                }`}
              >
                {amenidades.includes(a) && "✓ "}{a}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="text-xs text-muted-foreground block mb-1">Foto {isEdit && "(dejar vacío para mantener)"}</label>
        <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-sm" />
      </div>
      <div className="sm:col-span-2">
        <button onClick={save} disabled={saving}
          className="bg-primary text-primary-foreground px-6 py-2 rounded-md text-sm font-medium disabled:opacity-50">
          {saving ? "Guardando..." : isEdit ? "Actualizar" : "Guardar"}
        </button>
      </div>
    </div>
  );
}

function CommentModerator() {
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pendiente" | "aprobada" | "rechazada">("pendiente");
  const [source, setSource] = useState<"experiencias" | "comercios">("experiencias");

  const fetchComments = async () => {
    setLoading(true);
    const table = source === "comercios" ? "comercio_comentarios" : "experiencia_comentarios";
    const relation = source === "comercios" ? "comercios(nombre)" : "experiencias(nombre)";
    const { data } = await supabase
      .from(table as any)
      .select(`*, ${relation}`)
      .eq("estado", filter)
      .order("created_at", { ascending: false });
    setComments(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchComments(); }, [filter, source]);

  const updateStatus = async (id: string, estado: string) => {
    const table = source === "comercios" ? "comercio_comentarios" : "experiencia_comentarios";
    await supabase.from(table as any).update({ estado }).eq("id", id);
    toast.success(estado === "aprobada" ? "Comentario aprobado" : "Comentario rechazado");
    fetchComments();
  };

  const deleteComment = async (id: string) => {
    if (!confirm("¿Eliminar este comentario?")) return;
    const table = source === "comercios" ? "comercio_comentarios" : "experiencia_comentarios";
    await supabase.from(table as any).delete().eq("id", id);
    toast.success("Eliminado");
    fetchComments();
  };

  return (
    <div>
      <div className="flex gap-2 mb-3">
        {([
          { key: "experiencias", label: "Turismo" },
          { key: "comercios", label: "Comercios" },
        ] as const).map((item) => (
          <button
            key={item.key}
            onClick={() => setSource(item.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              source === item.key ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/30 text-muted-foreground"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="flex gap-2 mb-6">
        {(["pendiente", "aprobada", "rechazada"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              filter === f ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/30 text-muted-foreground"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}s
          </button>
        ))}
      </div>
      {loading ? (
        <p className="text-muted-foreground text-center py-8">Cargando...</p>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">Sin comentarios {filter}s</p>
      ) : (
        <div className="space-y-3">
          {comments.map((c: any) => (
            <div key={c.id} className="bg-card border border-border rounded-lg p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm">{c.nombre_usuario}</span>
                    <span className="text-xs text-muted-foreground">
                      {"⭐".repeat(c.calificacion)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">
                    Lugar: {source === "comercios" ? (c as any).comercios?.nombre || "—" : (c as any).experiencias?.nombre || "—"}
                  </p>
                  <p className="text-sm text-foreground">{c.comentario}</p>
                  {c.imagenes && c.imagenes.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {c.imagenes.map((imgUrl: string, index: number) => (
                        <img key={`${c.id}-${index}`} src={imgUrl} alt="Imagen adjunta" className="w-16 h-16 object-cover rounded border border-border" />
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(c.created_at).toLocaleDateString("es-CL")}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  {filter === "pendiente" && (
                    <>
                      <button
                        onClick={() => updateStatus(c.id, "aprobada")}
                        className="px-3 py-1.5 text-xs bg-primary/15 text-primary rounded-md hover:bg-primary/25"
                      >
                        Aprobar
                      </button>
                      <button
                        onClick={() => updateStatus(c.id, "rechazada")}
                        className="px-3 py-1.5 text-xs bg-destructive/15 text-destructive rounded-md hover:bg-destructive/25"
                      >
                        Rechazar
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteComment(c.id)}
                    className="p-1.5 bg-destructive/10 rounded-md hover:bg-destructive/20"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function PaymentsManager() {
  const [pagos, setPagos] = useState<any[]>([]);
  const [perfiles, setPerfiles] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"todos" | "activa" | "pendiente" | "rechazada">("todos");

  const fetchPagos = async () => {
    setLoading(true);
    let query = (supabase.from("membresias").select("*") as any)
      .order("created_at", { ascending: false });
    if (filter !== "todos") {
      query = query.eq("estado", filter);
    }
    const { data } = await query;
    setPagos(data || []);

    // Fetch profiles for all user_ids
    const userIds = [...new Set((data || []).map((p: any) => p.user_id).filter(Boolean))];
    if (userIds.length > 0) {
      const { data: perfilesData } = await (supabase.from("perfiles" as any).select("*") as any)
        .in("user_id", userIds);
      const map: Record<string, any> = {};
      (perfilesData || []).forEach((p: any) => { map[p.user_id] = p; });
      setPerfiles(map);
    }
    setLoading(false);
  };

  useEffect(() => { fetchPagos(); }, [filter]);

  const estadoColor: Record<string, string> = {
    activa: "bg-green-100 text-green-800",
    pendiente: "bg-yellow-100 text-yellow-800",
    rechazada: "bg-red-100 text-red-800",
  };

  return (
    <div>
      <div className="flex gap-2 mb-6">
        {(["todos", "activa", "pendiente", "rechazada"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
              filter === f ? "border-primary bg-primary/10 text-primary" : "border-border bg-muted/30 text-muted-foreground"
            }`}
          >
            {f === "todos" ? "Todos" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      {loading ? (
        <p className="text-muted-foreground text-center py-8">Cargando...</p>
      ) : pagos.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">Sin pagos registrados</p>
      ) : (
        <div className="space-y-3">
          {pagos.map((p: any) => {
            const perfil = p.user_id ? perfiles[p.user_id] : null;
            return (
              <div key={p.id} className="bg-card border border-border rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {perfil ? (
                      <div className="mb-2">
                        <p className="font-semibold text-sm text-foreground">
                          {perfil.nombre} {perfil.apellido}
                        </p>
                        <p className="text-xs text-muted-foreground">📞 {perfil.telefono}</p>
                        <p className="text-xs text-muted-foreground">✉️ {perfil.email}</p>
                        <p className="text-xs text-muted-foreground">🏷️ {perfil.descripcion_servicio}</p>
                      </div>
                    ) : (
                      <p className="font-medium text-sm mb-1">{p.user_email || p.user_id || "Sin usuario"}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Monto: <span className="font-semibold">${p.monto?.toLocaleString("es-CL")}</span>
                    </p>
                    {p.fecha_inicio && (
                      <p className="text-xs text-muted-foreground">
                        Vigencia: {new Date(p.fecha_inicio).toLocaleDateString("es-CL")} — {new Date(p.fecha_fin).toLocaleDateString("es-CL")}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      Creado: {new Date(p.created_at).toLocaleString("es-CL")}
                    </p>
                    {p.mercadopago_payment_id && (
                      <p className="text-xs text-muted-foreground">MP ID: {p.mercadopago_payment_id}</p>
                    )}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${estadoColor[p.estado] || "bg-muted text-muted-foreground"}`}>
                    {p.estado}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NotificationsManager() {
  const [notifs, setNotifs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    setLoading(true);
    const { data } = await (supabase.from("notificaciones_admin" as any).select("*") as any)
      .order("created_at", { ascending: false });
    setNotifs(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchNotifs(); }, []);

  const markRead = async (id: string) => {
    await (supabase.from("notificaciones_admin" as any).update({ leida: true }) as any).eq("id", id);
    fetchNotifs();
  };

  const markAllRead = async () => {
    await (supabase.from("notificaciones_admin" as any).update({ leida: true }) as any).eq("leida", false);
    fetchNotifs();
  };

  const unreadCount = notifs.filter((n: any) => !n.leida).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">
          {unreadCount > 0 ? `${unreadCount} sin leer` : "Todo al día"}
        </p>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="text-xs text-primary hover:underline">
            Marcar todas como leídas
          </button>
        )}
      </div>
      {loading ? (
        <p className="text-muted-foreground text-center py-8">Cargando...</p>
      ) : notifs.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">Sin notificaciones</p>
      ) : (
        <div className="space-y-3">
          {notifs.map((n: any) => (
            <div key={n.id} className={`bg-card border rounded-lg p-4 ${!n.leida ? 'border-primary/50 bg-primary/5' : 'border-border'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Bell className={`w-4 h-4 ${!n.leida ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="font-medium text-sm">{n.titulo}</p>
                  </div>
                  <p className="text-sm text-muted-foreground">{n.mensaje}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(n.created_at).toLocaleString("es-CL")}
                  </p>
                </div>
                {!n.leida && (
                  <button onClick={() => markRead(n.id)} className="p-1.5 bg-primary/10 rounded-md hover:bg-primary/20" title="Marcar como leída">
                    <Check className="w-4 h-4 text-primary" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
