import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** true si hay alguien con la sesión iniciada. No redirige a ningún lado. */
export function useHaySesion() {
  const [hay, setHay] = useState(false);
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setHay(!!s));
    supabase.auth.getSession().then(({ data: { session } }) => setHay(!!session));
    return () => subscription.unsubscribe();
  }, []);
  return hay;
}
