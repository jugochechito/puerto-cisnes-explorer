import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import BotonGoogle, { SeparadorO } from "@/components/BotonGoogle";
import { UserPlus, ArrowLeft } from "lucide-react";
import Seo from "@/components/Seo";
import { useGlassTheme } from "@/hooks/useGlassTheme";

export default function Registro() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [theme] = useGlassTheme();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin + "/dashboard" },
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Cuenta creada. Revisa tu email para confirmar.");
      navigate("/completar-perfil");
    }
    setLoading(false);
  };

  return (
    <div className="theme-glass min-h-screen flex items-center justify-center section-padding relative" data-theme={theme}>
      <Seo title="Crear cuenta" description="Crea tu cuenta para registrar tu negocio en la guía turística de Puerto Cisnes." noindex />
      <Link to="/" className="absolute top-6 left-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Volver al inicio
      </Link>
      <div className="bg-card border border-border rounded-lg p-8 w-full max-w-sm">
        <div className="flex items-center justify-center mb-6">
          <div className="bg-primary/10 p-3 rounded-full">
            <UserPlus className="w-6 h-6 text-primary" />
          </div>
        </div>
        <h1 className="font-heading text-2xl font-bold text-center mb-2 text-foreground">Crear Cuenta</h1>
        <p className="text-center text-sm text-muted-foreground mb-6">
          Registra tu negocio en Puerto Cisnes
        </p>
        <BotonGoogle texto="Registrarme con Google" />
        <SeparadorO />
        <form onSubmit={handleRegister} className="space-y-4">
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
          <input type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
          <input type="password" placeholder="Confirmar contraseña" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm" required />
          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground py-2 rounded-md font-medium text-sm hover:opacity-90 disabled:opacity-50">
            {loading ? "Creando cuenta..." : "Registrarse"}
          </button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-4">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-primary hover:underline">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
