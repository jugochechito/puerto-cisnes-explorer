import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

/**
 * Floating "Mi Panel" button. Visible only when a user session exists
 * (sessions persist in localStorage, so going Back from MercadoPago or
 * any external page keeps the user logged in). Clicking it routes to
 * the user's own service page if they have one, otherwise /dashboard.
 */
export default function PanelButton() {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data: { session: s } }) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const handleClick = async () => {
    if (!session) return;
    const uid = session.user.id;

    try {
      // Admins (tabla admin_users) van directo al panel de administración
      const { data: admin } = await supabase
        .from("admin_users" as any)
        .select("id")
        .eq("user_id", uid)
        .maybeSingle();
      if (admin) {
        navigate("/admin");
        return;
      }

      const [{ data: comercio }, { data: transporte }, { data: servicio }] = await Promise.all([
        supabase.from("comercios").select("id").eq("user_id", uid).maybeSingle(),
        supabase.from("transporte").select("id").eq("user_id", uid).maybeSingle(),
        supabase.from("servicios_turisticos").select("id").eq("user_id", uid).maybeSingle(),
      ]);
      if (comercio) navigate("/mi-negocio");
      else if (transporte) navigate("/mi-transporte");
      else if (servicio) navigate("/mi-servicio-turistico");
      else navigate("/dashboard");
    } catch {
      navigate("/dashboard");
    }
  };

  if (!session) return null;

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform font-medium text-sm"
      aria-label="Ir a mi panel"
    >
      <LayoutDashboard className="w-4 h-4" />
      Mi Panel
    </button>
  );
}
