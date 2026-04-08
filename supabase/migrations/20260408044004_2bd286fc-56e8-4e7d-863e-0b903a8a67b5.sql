
-- Helper function to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (SELECT email FROM auth.users WHERE id = auth.uid()) = 'admin@puertocisnes.cl'
$$;

-- COMERCIOS: drop old policy, create admin-only
DROP POLICY IF EXISTS "Users can manage own comercios" ON public.comercios;
CREATE POLICY "Only admin can manage comercios"
ON public.comercios
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- TRANSPORTE: drop old policy, create admin-only
DROP POLICY IF EXISTS "Users can manage own transporte" ON public.transporte;
CREATE POLICY "Only admin can manage transporte"
ON public.transporte
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- SERVICIOS_TURISTICOS: drop old policy, create admin-only
DROP POLICY IF EXISTS "Users can manage own servicios_turisticos" ON public.servicios_turisticos;
CREATE POLICY "Only admin can manage servicios_turisticos"
ON public.servicios_turisticos
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
