import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Plus, Trash2, Pencil, Bell, Check, Menu, Search, X, Info, Phone, MapPin, HelpCircle, Moon, Sun } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import "@fontsource-variable/manrope";
import "@/styles/admin-glass.css";
import heroCisnes from "@/assets/hero-cisnes.jpg";
import GalleryCategoryManager from "@/components/admin/GalleryCategoryManager";
import RestaurantDetailManager from "@/components/admin/RestaurantDetailManager";
import UsersManager from "@/components/admin/UsersManager";
import AdminSidebar, { type AdminTab } from "@/components/admin/AdminSidebar";
import AdminOverview from "@/components/admin/AdminOverview";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import FileInputButton from "@/components/admin/FileInputButton";
import IconActionButton from "@/components/admin/IconActionButton";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import Seo from "@/components/Seo";
import { motion, AnimatePresence } from "framer-motion";

const comercioCategorias = [
  { value: "todos", label: "Todos" },
  { value: "restaurantes", label: "Restaurantes" },
  { value: "hospedaje", label: "Cabañas / Hospedaje" },
  { value: "supermercados", label: "Supermercados" },
  { value: "cafeteria", label: "Café / Pastelería" },
  { value: "artesania", label: "Artesanía y souvenirs" },
  { value: "arriendo", label: "Arriendo de vehículos y equipos" },
  { value: "otros", label: "Otros Servicios" },
];

const AMENIDADES_OPTIONS = [
  "WiFi", "Estacionamiento", "Tinaja", "TV", "Calefacción", "Cocina equipada",
  "Lavadora", "Ropa de cama", "Toallas", "Parrilla/Quincho", "Vista al mar",
  "Jardín", "Mascotas permitidas", "Desayuno incluido",
];

const tabTitles: Record<AdminTab, string> = {
  overview: "Panel General",
  comercios: "Comercios",
  transporte: "Transporte",
  experiencias: "Turismo",
  servicios_turisticos: "Servicios Turísticos",
  galeria: "Galería",
  comentarios: "Comentarios",
  pagos: "Pagos y Membresías",
  notificaciones: "Notificaciones",
  usuarios: "Usuarios",
};

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [catFilter, setCatFilter] = useState("todos");
  const [items, setItems] = useState<any[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<any | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [adminTheme, setAdminTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("admin-theme") === "dark" ? "dark" : "light";
  });
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const toggleAdminTheme = () => {
    setAdminTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("admin-theme", next);
      return next;
    });
  };

  const checkAdminAccess = async (s: Session | null) => {
    if (!s) {
      navigate("/");
      return false;
    }
    const { data: adminRow } = await supabase
      .from("admin_users" as any)
      .select("id")
      .eq("user_id", s.user.id)
      .maybeSingle();
    if (!adminRow) {
      navigate("/");
      return false;
    }
    return true;
  };

  // Fetch unread notifications count
  const { data: unreadNotifs = 0 } = useQuery({
    queryKey: ["admin-unread-notifs"],
    queryFn: async () => {
      const { count } = await (supabase.from("notificaciones_admin" as any).select("id", { count: "exact", head: true }) as any).eq("leida", false);
      return count || 0;
    },
    refetchInterval: 30000,
  });

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session: s } }) => {
      setSession(s);
      const ok = await checkAdminAccess(s);
      if (ok) setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_e, s) => {
      setSession(s);
      if (_e === "SIGNED_OUT") {
        navigate("/");
        return;
      }
      if (s) await checkAdminAccess(s);
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!session) return;
    fetchItems();
  }, [tab, catFilter, session]);

  const contentTabs = ["comercios", "transporte", "experiencias", "servicios_turisticos"];

  const fetchItems = async () => {
    if (!contentTabs.includes(tab)) return;
    setItemsLoading(true);
    let query = supabase.from(tab as any).select("*").order("created_at", { ascending: false });
    if (tab === "comercios" && catFilter !== "todos") {
      query = query.eq("categoria", catFilter);
    }
    const { data } = await query;
    setItems(data || []);
    setItemsLoading(false);
  };

  const handleDelete = async (id: string) => {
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

  const handleTabChange = (newTab: AdminTab, openAdd?: boolean) => {
    setTab(newTab);
    setShowForm(!!openAdd);
    setEditItem(null);
    setCatFilter("todos");
    setSearch("");
    if (isMobile) setMobileSidebarOpen(false);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Cargando...</div>;
  if (!session) return null;

  const isContentTab = contentTabs.includes(tab);
  const filteredItems = search.trim()
    ? items.filter((item) => {
        const q = search.trim().toLowerCase();
        return (item.nombre || item.nombre_usuario || "").toLowerCase().includes(q) || (item.descripcion || "").toLowerCase().includes(q);
      })
    : items;

  return (
    <div className="theme-glass h-screen overflow-hidden flex" data-theme={adminTheme}>
      <Seo title="Panel de administración" description="Panel de administración de Puerto Cisnes Turismo." noindex />
      <img className="glass-bg-image" src={heroCisnes} alt="" aria-hidden="true" />
      {/* Mobile overlay */}
      {isMobile && mobileSidebarOpen && (
        <div className="fixed inset-0 z-30 bg-background/60 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
      )}

      {/* Sidebar - hidden on mobile unless open */}
      <div className={cn(
        isMobile && !mobileSidebarOpen && "hidden",
      )}>
        <AdminSidebar
          activeTab={tab}
          onTabChange={handleTabChange}
          onLogout={handleLogout}
          collapsed={isMobile ? false : sidebarCollapsed}
          onToggleCollapse={() => isMobile ? setMobileSidebarOpen(false) : setSidebarCollapsed(!sidebarCollapsed)}
          unreadNotifs={unreadNotifs}
          userEmail={session?.user?.email}
        />
      </div>

      {/* Main content */}
      <main
        className={cn(
          "flex-1 h-screen min-w-0 flex flex-col p-3 md:p-5 transition-all duration-300",
          !isMobile && (sidebarCollapsed ? "ml-[96px]" : "ml-[292px]")
        )}
      >
        <div className="glass-stage flex-1 min-h-0 flex flex-col overflow-hidden">
          {/* Top bar */}
          <header className="shrink-0 h-16 flex items-center justify-between px-6 border-b border-border">
            <div className="flex items-center gap-4">
              {isMobile && (
                <button onClick={() => setMobileSidebarOpen(true)} className="p-2 rounded-lg hover:bg-muted/50">
                  <Menu className="w-5 h-5 text-foreground" />
                </button>
              )}
              <h2 className="text-lg font-semibold text-foreground">{tabTitles[tab]}</h2>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleAdminTheme}
                className="glass-pill-btn w-9 h-9 grid place-items-center text-foreground hover:bg-muted/50 transition-colors"
                aria-label={adminTheme === "light" ? "Cambiar a tema oscuro" : "Cambiar a tema claro"}
                title={adminTheme === "light" ? "Tema oscuro" : "Tema claro"}
              >
                {adminTheme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
              {isContentTab && (
                <Button onClick={() => { setEditItem(null); setShowForm(!showForm); }}>
                  <Plus className="w-4 h-4" /> {showForm ? "Cerrar" : "Agregar"}
                </Button>
              )}
            </div>
          </header>

          {/* Content area */}
          <div className="flex-1 min-h-0 overflow-y-auto p-6 max-w-7xl">
            {tab === "overview" && <AdminOverview onNavigate={handleTabChange} />}

          {/* Category sub-filters for comercios */}
          {tab === "comercios" && !showForm && (
            <div className="mb-4 -mx-1 overflow-x-auto">
              <div className="flex gap-2 px-1 w-max">
                {comercioCategorias.map((c) => (
                  <button key={c.value} onClick={() => setCatFilter(c.value)}
                    className={cn(
                      "shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium transition-all border",
                      catFilter === c.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-border/80"
                    )}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {isContentTab && !showForm && (
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar por nombre..."
                  className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-input bg-background text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                />
                {search && (
                  <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              {!itemsLoading && (
                <p className="text-sm text-muted-foreground sm:ml-auto">
                  {filteredItems.length} {filteredItems.length === 1 ? "registro" : "registros"}
                </p>
              )}
            </div>
          )}

          {showForm && isContentTab && (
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

          {isContentTab && !showForm && (
            <div className="space-y-3 mt-4">
              {itemsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
                    <Skeleton className="w-16 h-16 rounded-lg shrink-0" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                ))
              ) : (
                <AnimatePresence initial={false}>
                  {filteredItems.map((item) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center gap-4">
                        {item.foto_url && (
                          <img
                            src={item.foto_url}
                            alt={item.nombre || item.nombre_usuario || "Imagen del registro"}
                            className="w-16 h-16 object-cover rounded-lg shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-foreground truncate">{item.nombre || item.nombre_usuario || "Sin nombre"}</p>
                          <p className="text-sm text-muted-foreground truncate mt-0.5">{item.descripcion || ""}</p>
                          {item.categoria && (
                            <Badge variant="secondary" className="mt-2">
                              {comercioCategorias.find(c => c.value === item.categoria)?.label || item.categoria}
                            </Badge>
                          )}
                          {item.amenidades && item.amenidades.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {item.amenidades.map((a: string) => (
                                <Badge key={a} variant="outline" className="text-[10px] border-primary/20 text-primary bg-primary/5">{a}</Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <IconActionButton icon={Pencil} onClick={() => handleEdit(item)} title="Editar" />
                          <ConfirmDialog
                            title="¿Eliminar este registro?"
                            description={`Se eliminará "${item.nombre || item.nombre_usuario || "este registro"}" permanentemente.`}
                            onConfirm={() => handleDelete(item.id)}
                            trigger={<IconActionButton icon={Trash2} variant="destructive" title="Eliminar" />}
                          />
                        </div>
                      </div>
                      {tab === "comercios" && (item.categoria === "restaurantes" || item.categoria === "hospedaje") && (
                        <RestaurantDetailManager comercioId={item.id} />
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
              {!itemsLoading && filteredItems.length === 0 && (
                search ? (
                  <p className="text-center text-muted-foreground py-12">Sin resultados para "{search}"</p>
                ) : (
                  <div className="text-center py-16">
                    <p className="text-muted-foreground mb-4">Todavía no hay registros en esta sección.</p>
                    <Button onClick={() => { setEditItem(null); setShowForm(true); }}>
                      <Plus className="w-4 h-4" /> Agregar el primero
                    </Button>
                  </div>
                )
              )}
            </div>
          )}
          </div>
        </div>
      </main>
    </div>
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

  type FieldDef = {
    key: string;
    label: string;
    type?: "select" | "textarea";
    options?: { v: string; l: string }[];
    section: "basica" | "contacto" | "ubicacion";
    placeholder?: string;
    helper?: string;
  };

  const fields: Record<string, FieldDef[]> = {
    comercios: [
      { key: "nombre", label: "Nombre del negocio", section: "basica", placeholder: "Ej: Restaurante El Fogón" },
      { key: "categoria", label: "Categoría", type: "select", section: "basica", options: [{ v: "restaurantes", l: "Restaurantes" }, { v: "hospedaje", l: "Cabañas / Hospedaje" }, { v: "supermercados", l: "Supermercados" }, { v: "cafeteria", l: "Café / Pastelería" }, { v: "artesania", l: "Artesanía y souvenirs" }, { v: "arriendo", l: "Arriendo de vehículos y equipos" }, { v: "otros", l: "Otros Servicios" }] },
      { key: "slogan", label: "Slogan", section: "basica", placeholder: "Una frase corta y llamativa" },
      { key: "descripcion", label: "Descripción", type: "textarea", section: "basica", placeholder: "Cuéntale a los visitantes qué ofrece este negocio" },
      { key: "telefono", label: "Teléfono", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "whatsapp", label: "WhatsApp", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "instagram", label: "Instagram", section: "contacto", placeholder: "@usuario o link completo" },
      { key: "facebook", label: "Facebook", section: "contacto", placeholder: "Nombre de página o link completo" },
      { key: "direccion", label: "Dirección", section: "ubicacion", placeholder: "Calle y número" },
      { key: "horario", label: "Horario de atención", section: "ubicacion", placeholder: "Ej: Lun a Sáb, 10:00–20:00" },
      { key: "mapa_iframe", label: "Mapa de ubicación", type: "textarea", section: "ubicacion", helper: "En Google Maps: busca el lugar, toca Compartir → Insertar un mapa → Copiar HTML, y pega aquí ese código." },
    ],
    transporte: [
      { key: "nombre", label: "Nombre del servicio", section: "basica", placeholder: "Ej: Transfer Puerto Cisnes" },
      { key: "descripcion", label: "Descripción", type: "textarea", section: "basica", placeholder: "Describe las rutas, horarios o tipo de servicio" },
      { key: "telefono", label: "Teléfono", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "whatsapp", label: "WhatsApp", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "sitio_web", label: "Sitio web", section: "contacto", placeholder: "https://..." },
      { key: "instagram", label: "Instagram", section: "contacto", placeholder: "@usuario o link completo" },
      { key: "facebook", label: "Facebook", section: "contacto", placeholder: "Nombre de página o link completo" },
      { key: "mapa_iframe", label: "Mapa de ubicación", type: "textarea", section: "ubicacion", helper: "En Google Maps: busca el lugar, toca Compartir → Insertar un mapa → Copiar HTML, y pega aquí ese código." },
    ],
    experiencias: [
      { key: "nombre", label: "Nombre de la experiencia", section: "basica", placeholder: "Ej: Trekking Cerro La Picada" },
      { key: "categoria", label: "Categoría", type: "select", section: "basica", options: [{ v: "trekking", l: "Trekking" }, { v: "lancha", l: "Lancha" }, { v: "pesca", l: "Pesca" }, { v: "otro", l: "Otro" }] },
      { key: "dificultad", label: "Dificultad", type: "select", section: "basica", options: [{ v: "facil", l: "Fácil" }, { v: "moderado", l: "Moderado" }, { v: "dificil", l: "Difícil" }] },
      { key: "duracion", label: "Duración", section: "basica", placeholder: "Ej: 3 horas" },
      { key: "descripcion", label: "Descripción", type: "textarea", section: "basica", placeholder: "Describe la actividad, qué incluye y qué esperar" },
      { key: "telefono", label: "Teléfono", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "whatsapp", label: "WhatsApp", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "direccion", label: "Dirección / punto de encuentro", section: "ubicacion", placeholder: "Calle y número, o referencia" },
      { key: "mapa_iframe", label: "Mapa de ubicación", type: "textarea", section: "ubicacion", helper: "En Google Maps: busca el lugar, toca Compartir → Insertar un mapa → Copiar HTML, y pega aquí ese código." },
    ],
    servicios_turisticos: [
      { key: "nombre", label: "Nombre del servicio", section: "basica", placeholder: "Ej: Tour en Kayak por el Fiordo" },
      { key: "tipo_servicio", label: "Tipo de servicio", type: "select", section: "basica", options: [{ v: "tour", l: "Tour guiado" }, { v: "kayak", l: "Kayak" }, { v: "cabalgata", l: "Cabalgata" }, { v: "pesca", l: "Pesca deportiva" }, { v: "navegacion", l: "Navegación" }, { v: "avistamiento", l: "Avistamiento" }, { v: "otro", l: "Otro" }] },
      { key: "precio", label: "Precio", section: "basica", placeholder: "Ej: $25.000 CLP por persona" },
      { key: "horario", label: "Horario", section: "basica", placeholder: "Ej: Todos los días, 09:00–18:00" },
      { key: "descripcion", label: "Descripción", type: "textarea", section: "basica", placeholder: "Describe el servicio, qué incluye y qué esperar" },
      { key: "telefono", label: "Teléfono", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "whatsapp", label: "WhatsApp", section: "contacto", placeholder: "+56 9 1234 5678" },
      { key: "sitio_web", label: "Sitio web", section: "contacto", placeholder: "https://..." },
      { key: "instagram", label: "Instagram", section: "contacto", placeholder: "@usuario o link completo" },
      { key: "facebook", label: "Facebook", section: "contacto", placeholder: "Nombre de página o link completo" },
      { key: "direccion", label: "Dirección / punto de encuentro", section: "ubicacion", placeholder: "Calle y número, o referencia" },
      { key: "mapa_iframe", label: "Mapa de ubicación", type: "textarea", section: "ubicacion", helper: "En Google Maps: busca el lugar, toca Compartir → Insertar un mapa → Copiar HTML, y pega aquí ese código." },
    ],
  };

  const sectionInfo: Record<FieldDef["section"], { label: string; icon: typeof Info }> = {
    basica: { label: "Información básica", icon: Info },
    contacto: { label: "Contacto y redes sociales", icon: Phone },
    ubicacion: { label: "Ubicación y horario", icon: MapPin },
  };
  const sectionOrder: FieldDef["section"][] = ["basica", "contacto", "ubicacion"];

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
      if (["comercios", "transporte", "servicios_turisticos"].includes(tab) && user?.id) {
        payload.user_id = user.id;
      }
      const { error } = await supabase.from(tab as any).insert(payload);
      if (error) toast.error("Error al guardar");
      else { toast.success("Guardado"); onDone(); }
    }
    setSaving(false);
  };

  const tabFields = fields[tab] || [];

  return (
    <Card className="p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-heading text-lg font-semibold text-foreground">{isEdit ? "Editar registro" : "Nuevo registro"}</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Completa la información que quieras mostrar públicamente. Solo el nombre es obligatorio.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>Cancelar</Button>
      </div>

      <div className="space-y-7">
        {sectionOrder.map((sectionKey) => {
          const sectionFields = tabFields.filter((f) => f.section === sectionKey);
          if (sectionFields.length === 0) return null;
          const { label, icon: SectionIcon } = sectionInfo[sectionKey];
          return (
            <div key={sectionKey}>
              <div className="flex items-center gap-2 mb-3 text-primary">
                <SectionIcon className="w-4 h-4" />
                <h4 className="text-xs font-semibold uppercase tracking-wider">{label}</h4>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {sectionFields.map((f) => (
                  <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                    <Label className="text-sm text-muted-foreground font-normal mb-1.5 flex items-center gap-1.5">
                      {f.label}
                      {f.helper && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button type="button" className="text-muted-foreground/70 hover:text-foreground">
                              <HelpCircle className="w-3.5 h-3.5" />
                            </button>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">{f.helper}</TooltipContent>
                        </Tooltip>
                      )}
                    </Label>
                    {f.type === "select" ? (
                      <Select value={form[f.key] || ""} onValueChange={(v) => setForm({ ...form, [f.key]: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar" />
                        </SelectTrigger>
                        <SelectContent>
                          {f.options?.map((o) => <SelectItem key={o.v} value={o.v}>{o.l}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    ) : f.type === "textarea" ? (
                      <Textarea
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        placeholder={f.key === "mapa_iframe" ? '<iframe src="https://www.google.com/maps/embed?..." ...></iframe>' : f.placeholder}
                        rows={f.key === "mapa_iframe" ? 3 : 4}
                      />
                    ) : (
                      <Input
                        type="text"
                        value={form[f.key] || ""}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        placeholder={f.placeholder}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {tab === "comercios" && isHospedaje && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">Servicios y amenidades</h4>
            <div className="flex flex-wrap gap-2">
              {AMENIDADES_OPTIONS.map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggleAmenidad(a)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                    amenidades.includes(a)
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:text-foreground"
                  )}
                >
                  {amenidades.includes(a) && "✓ "}{a}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-primary mb-3">Foto principal</h4>
          {isEdit && editItem?.foto_url && !file && (
            <div className="flex items-center gap-3 mb-3">
              <img src={editItem.foto_url} alt="Foto actual" className="w-14 h-14 object-cover rounded-lg border border-border" />
              <p className="text-xs text-muted-foreground">Foto actual. Sube una nueva solo si quieres reemplazarla.</p>
            </div>
          )}
          <FileInputButton value={file} onChange={setFile} />
        </div>

        <div className="pt-2 flex items-center gap-3">
          <Button onClick={save} disabled={saving || !form.nombre}>
            {saving ? "Guardando..." : isEdit ? "Actualizar" : "Guardar"}
          </Button>
          {!form.nombre && <p className="text-xs text-muted-foreground">Ingresa al menos el nombre para guardar.</p>}
        </div>
      </div>
    </Card>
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
    const table = source === "comercios" ? "comercio_comentarios" : "experiencia_comentarios";
    await supabase.from(table as any).delete().eq("id", id);
    toast.success("Eliminado");
    fetchComments();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Tabs value={source} onValueChange={(v) => setSource(v as typeof source)}>
          <TabsList>
            <TabsTrigger value="experiencias">Turismo</TabsTrigger>
            <TabsTrigger value="comercios">Comercios</TabsTrigger>
          </TabsList>
        </Tabs>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList>
            <TabsTrigger value="pendiente">Pendientes</TabsTrigger>
            <TabsTrigger value="aprobada">Aprobadas</TabsTrigger>
            <TabsTrigger value="rechazada">Rechazadas</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </Card>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No hay comentarios {filter}s por aquí.</p>
      ) : (
        <div className="space-y-3">
          {comments.map((c: any) => (
            <Card key={c.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{c.nombre_usuario}</span>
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
                        <img key={`${c.id}-${index}`} src={imgUrl} alt="Imagen adjunta" className="w-16 h-16 object-cover rounded-lg border border-border" />
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">
                    {new Date(c.created_at).toLocaleDateString("es-CL")}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {filter === "pendiente" && (
                    <>
                      <Button size="sm" variant="outline" className="text-xs h-8 border-primary/30 text-primary hover:bg-primary/10" onClick={() => updateStatus(c.id, "aprobada")}>
                        Aprobar
                      </Button>
                      <Button size="sm" variant="outline" className="text-xs h-8 border-destructive/30 text-destructive hover:bg-destructive/10" onClick={() => updateStatus(c.id, "rechazada")}>
                        Rechazar
                      </Button>
                    </>
                  )}
                  <ConfirmDialog
                    title="¿Eliminar este comentario?"
                    description="Esta acción no se puede deshacer."
                    onConfirm={() => deleteComment(c.id)}
                    trigger={<IconActionButton icon={Trash2} variant="destructive" title="Eliminar" />}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function PaymentsManager() {
  const [pagos, setPagos] = useState<any[]>([]);
  const [perfiles, setPerfiles] = useState<Record<string, any>>({});
  const [comercios, setComercios] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"todos" | "activa" | "pendiente" | "rechazada" | "expirada">("todos");

  const fetchPagos = async () => {
    setLoading(true);
    let query = (supabase.from("membresias").select("*") as any)
      .order("created_at", { ascending: false });
    if (filter !== "todos") {
      query = query.eq("estado", filter);
    }
    const { data } = await query;
    setPagos(data || []);

    const userIds = [...new Set((data || []).map((p: any) => p.user_id).filter(Boolean))];
    if (userIds.length > 0) {
      const { data: perfilesData } = await (supabase.from("perfiles" as any).select("*") as any)
        .in("user_id", userIds);
      const map: Record<string, any> = {};
      (perfilesData || []).forEach((p: any) => { map[p.user_id] = p; });
      setPerfiles(map);
    }

    const comercioIds = [...new Set((data || []).map((p: any) => p.comercio_id).filter(Boolean))] as string[];
    if (comercioIds.length > 0) {
      const { data: comerciosData } = await supabase.from("comercios").select("id, nombre").in("id", comercioIds);
      const map: Record<string, any> = {};
      (comerciosData || []).forEach((c: any) => { map[c.id] = c; });
      setComercios(map);
    }
    setLoading(false);
  };

  useEffect(() => { fetchPagos(); }, [filter]);

  // Compute stats from all data (not filtered)
  const [allPagos, setAllPagos] = useState<any[]>([]);
  useEffect(() => {
    (async () => {
      const { data } = await (supabase.from("membresias").select("*") as any);
      setAllPagos(data || []);
    })();
  }, [pagos]);

  const stats = {
    activa: allPagos.filter((p: any) => p.estado === "activa").length,
    pendiente: allPagos.filter((p: any) => p.estado === "pendiente").length,
    rechazada: allPagos.filter((p: any) => p.estado === "rechazada").length,
    expirada: allPagos.filter((p: any) => {
      if (p.estado !== "activa" || !p.fecha_fin) return false;
      return new Date(p.fecha_fin) < new Date();
    }).length,
    totalIngresos: allPagos.filter((p: any) => p.estado === "activa").reduce((sum: number, p: any) => sum + (p.monto || 0), 0),
    recurrentes: allPagos.filter((p: any) => p.auto_recurrente).length,
  };

  const statCards = [
    { label: "Activas", value: stats.activa, filterKey: "activa" as const, color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" },
    { label: "Pendientes", value: stats.pendiente, filterKey: "pendiente" as const, color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" },
    { label: "Rechazadas", value: stats.rechazada, filterKey: "rechazada" as const, color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
    { label: "Ingresos activos", value: `$${stats.totalIngresos.toLocaleString("es-CL")}`, filterKey: "todos" as const, color: "text-primary", bg: "bg-primary/10 border-primary/20" },
  ];

  const estadoBadge: Record<string, string> = {
    activa: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    pendiente: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    rechazada: "bg-red-500/15 text-red-400 border-red-500/20",
  };

  const isExpiringSoon = (fechaFin: string) => {
    if (!fechaFin) return false;
    const diff = new Date(fechaFin).getTime() - Date.now();
    return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000;
  };

  return (
    <div>
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <button
            key={s.label}
            onClick={() => setFilter(s.filterKey)}
            className={cn(
              "rounded-xl border p-4 text-left transition-all hover:scale-[1.02]",
              filter === s.filterKey ? "ring-2 ring-primary/40" : "",
              s.bg
            )}
          >
            <p className="text-xs font-medium text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-bold", s.color)}>{s.value}</p>
          </button>
        ))}
      </div>

      {/* Extra info row */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        {filter !== "todos" && (
          <button onClick={() => setFilter("todos")} className="text-sm font-medium text-primary hover:underline">
            Ver todos
          </button>
        )}
        <span className="text-sm text-muted-foreground">
          🔄 {stats.recurrentes} recurrentes
        </span>
        {stats.expirada > 0 && (
          <span className="text-sm text-amber-600">
            ⚠️ {stats.expirada} por vencer / vencidas
          </span>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-1/2" />
            </Card>
          ))}
        </div>
      ) : pagos.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">Sin pagos registrados todavía.</p>
      ) : (
        <div className="space-y-3">
          {pagos.map((p: any) => {
            const perfil = p.user_id ? perfiles[p.user_id] : null;
            const comercio = p.comercio_id ? comercios[p.comercio_id] : null;
            const expiringSoon = p.fecha_fin && isExpiringSoon(p.fecha_fin);
            return (
              <Card key={p.id} className={cn("p-5 transition-colors", expiringSoon && "border-amber-500/40")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {perfil ? (
                      <div className="mb-2">
                        <p className="font-semibold text-foreground">
                          {perfil.nombre} {perfil.apellido}
                        </p>
                        <p className="text-sm text-muted-foreground mt-0.5">📞 {perfil.telefono} · ✉️ {perfil.email}</p>
                      </div>
                    ) : (
                      <p className="font-semibold text-foreground mb-2">{p.user_email || p.user_id || "Sin usuario"}</p>
                    )}
                    {comercio && (
                      <p className="text-sm text-muted-foreground mb-2">🏪 {comercio.nombre}</p>
                    )}
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                      <span>Monto: <span className="font-semibold text-foreground">${p.monto?.toLocaleString("es-CL")}</span></span>
                      {p.fecha_inicio && (
                        <span>
                          {new Date(p.fecha_inicio).toLocaleDateString("es-CL")} — {new Date(p.fecha_fin).toLocaleDateString("es-CL")}
                          {expiringSoon && <span className="text-amber-400 ml-1 text-xs font-medium">⚠ Por vencer</span>}
                        </span>
                      )}
                      {p.auto_recurrente && <span className="text-primary text-xs font-medium">🔄 Recurrente</span>}
                    </div>
                    {p.mercadopago_payment_id && (
                      <p className="text-xs text-muted-foreground mt-1 font-mono">MP: {p.mercadopago_payment_id}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(p.created_at).toLocaleString("es-CL")}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <Badge className={cn("font-semibold", estadoBadge[p.estado] || "bg-muted text-muted-foreground border-border")} variant="outline">
                      {p.estado}
                    </Badge>
                  </div>
                </div>
              </Card>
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
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">
          {unreadCount > 0 ? `${unreadCount} sin leer` : "Todo al día ✨"}
        </p>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" onClick={markAllRead}>
            Marcar todas como leídas
          </Button>
        )}
      </div>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="p-5 space-y-2">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-3 w-2/3" />
            </Card>
          ))}
        </div>
      ) : notifs.length === 0 ? (
        <p className="text-muted-foreground text-center py-12">No tienes notificaciones por ahora.</p>
      ) : (
        <div className="space-y-3">
          {notifs.map((n: any) => (
            <Card key={n.id} className={cn("p-5 transition-colors", !n.leida && "border-primary/40 bg-primary/5")}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Bell className={cn("w-4 h-4", !n.leida ? "text-primary" : "text-muted-foreground")} />
                    <p className="font-semibold text-sm text-foreground">{n.titulo}</p>
                  </div>
                  <p className="text-sm text-muted-foreground ml-6">{n.mensaje}</p>
                  <p className="text-xs text-muted-foreground mt-2 ml-6">
                    {new Date(n.created_at).toLocaleString("es-CL")}
                  </p>
                </div>
                {!n.leida && (
                  <IconActionButton icon={Check} variant="primary" onClick={() => markRead(n.id)} title="Marcar como leída" />
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
