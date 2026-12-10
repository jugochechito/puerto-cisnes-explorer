import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { User, Phone, Mail, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { Session } from "@supabase/supabase-js";

export default function CompletarPerfil() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("+56");
  const [descripcionServicio, setDescripcionServicio] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!s) { navigate("/login"); return; }
      setSession(s);
      setEmail(s.user.email || "");
      // Si entró con Google, ya conocemos su nombre: lo dejamos escrito (puede cambiarlo).
      const meta = s.user.user_metadata ?? {};
      const [primero, ...resto] = String(meta.full_name ?? meta.name ?? "").trim().split(/\s+/);
      setNombre(meta.given_name ?? primero ?? "");
      setApellido(meta.family_name ?? resto.join(" "));
      // Check if profile already exists
      supabase.from("perfiles" as any).select("*").eq("user_id", s.user.id).maybeSingle()
        .then(({ data }) => {
          if (data) {
            // Profile already exists, go to dashboard
            navigate("/dashboard");
          }
          setLoading(false);
        });
    });
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !apellido.trim() || !telefono.trim() || !descripcionServicio.trim()) {
      toast.error("Por favor completa todos los campos");
      return;
    }
    if (!telefono.startsWith("+56") || telefono.length < 11) {
      toast.error("Ingresa un número de teléfono válido (+56...)");
      return;
    }
    setSaving(true);
    const { error } = await (supabase.from("perfiles" as any).insert({
      user_id: session!.user.id,
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: email.trim(),
      telefono: telefono.trim(),
      descripcion_servicio: descripcionServicio.trim(),
    }) as any);
    if (error) {
      toast.error("Error al guardar: " + error.message);
    } else {
      toast.success("¡Perfil completado!");
      navigate("/dashboard");
    }
    setSaving(false);
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">Cargando...</div>;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
            <User className="w-7 h-7 text-primary" />
          </div>
          <CardTitle className="text-2xl">Completa tu perfil</CardTitle>
          <CardDescription>
            Cuéntanos sobre ti y tu servicio para que podamos darte la mejor visibilidad en Puerto Cisnes
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Nombre</label>
                <Input placeholder="Tu nombre" value={nombre} onChange={e => setNombre(e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-1.5 block">Apellido</label>
                <Input placeholder="Tu apellido" value={apellido} onChange={e => setApellido(e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                <Mail className="w-4 h-4" /> Correo electrónico
              </label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                <Phone className="w-4 h-4" /> Teléfono
              </label>
              <Input
                placeholder="+56 9 1234 5678"
                value={telefono}
                onChange={e => {
                  let val = e.target.value;
                  if (!val.startsWith("+56")) val = "+56";
                  setTelefono(val);
                }}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">Formato chileno: +56 9 XXXX XXXX</p>
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 flex items-center gap-1.5">
                <FileText className="w-4 h-4" /> Descripción de tu servicio
              </label>
              <Textarea
                placeholder="Cuéntanos qué servicio ofreces a la comunidad y turistas de Puerto Cisnes..."
                value={descripcionServicio}
                onChange={e => setDescripcionServicio(e.target.value)}
                rows={4}
                required
              />
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={saving}>
              {saving ? "Guardando..." : "Continuar"}
              {!saving && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
