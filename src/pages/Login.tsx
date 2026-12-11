import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import BotonGoogle, { SeparadorO } from "@/components/BotonGoogle";
import { LogIn, ArrowLeft } from "lucide-react";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [theme] = useGlassTheme();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error("Credenciales inválidas");
    } else {
      // Determine admin status from server-backed admin_users table (not hardcoded email)
      const { data: adminRow } = await supabase
        .from("admin_users" as any)
        .select("id")
        .eq("user_id", data.user!.id)
        .maybeSingle();
      navigate(adminRow ? "/admin" : "/dashboard");
    }
    setLoading(false);
  };

  return (
    <div className="theme-glass min-h-screen flex items-center justify-center section-padding relative" data-theme={theme}>
      <Seo title="Iniciar sesión" description="Inicia sesión en tu cuenta de Puerto Cisnes Turismo." noindex />
      <Link to="/" className="absolute top-6 left-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Volver al inicio
      </Link>
      <div className="bg-card border border-border rounded-lg p-8 w-full max-w-sm">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-primary/10 p-3 rounded-full">
            <LogIn className="w-6 h-6 text-primary" />
          </div>
        </div>
        <h1 className="font-heading text-2xl font-bold text-center mb-2 text-foreground">Iniciar Sesión</h1>
        <p className="text-center text-sm text-muted-foreground mb-6">
          Accede a tu panel de negocio
        </p>
        <BotonGoogle texto="Entrar con Google" />
        <SeparadorO />
        <form onSubmit={handleLogin} className="space-y-4">
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium text-sm hover:opacity-90 disabled:opacity-50">
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          ¿No tienes cuenta?{" "}
          <Link to="/registro" className="text-primary hover:underline">Regístrate</Link>
        </p>
      </div>
    </div>
  );
}
