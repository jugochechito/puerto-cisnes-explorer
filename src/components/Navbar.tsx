import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Mountain, LayoutDashboard } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

const links = [
  { to: "/", label: "Inicio" },
  { to: "/comercio", label: "Comercio" },
  { to: "/transporte", label: "Transporte" },
  { to: "/experiencias", label: "Experiencias" },
  { to: "/galeria", label: "Galería" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.auth.getSession().then(({ data: { session: s } }) => setSession(s));
    return () => subscription.unsubscribe();
  }, []);

  const goToPanel = async () => {
    if (!session) return;
    setOpen(false);
    const uid = session.user.id;
    try {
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

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-md border-b border-border">
      <div className="container-narrow flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2 text-primary font-heading text-xl font-bold">
          <Mountain className="w-6 h-6" />
          Puerto Cisnes
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                location.pathname === l.to ? "text-primary" : "text-muted-foreground"
              }`}
            >
              {l.label}
            </Link>
          ))}
          {session && (
            <button
              onClick={goToPanel}
              className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-3 py-1.5 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
            >
              <LayoutDashboard className="w-4 h-4" />
              Mi Panel
            </button>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-card border-b border-border overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-3">
              {links.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className={`text-sm font-medium py-2 ${
                    location.pathname === l.to ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
              {session && (
                <button
                  onClick={goToPanel}
                  className="inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground px-3 py-2 rounded-full text-sm font-medium mt-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Mi Panel
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
