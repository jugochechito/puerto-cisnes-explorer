
-- 1. Private schema for internal helpers (not exposed to PostgREST)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO postgres, service_role;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
$$;

GRANT EXECUTE ON FUNCTION private.is_admin() TO anon, authenticated, service_role;

-- 2. Recreate every public-schema policy that referenced public.is_admin()
DROP POLICY IF EXISTS "Only admin can manage all photos" ON public.galeria_fotos;
CREATE POLICY "Only admin can manage all photos" ON public.galeria_fotos
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage experiencia comments" ON public.experiencia_comentarios;
CREATE POLICY "Only admin can manage experiencia comments" ON public.experiencia_comentarios
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage servicio comments" ON public.servicio_turistico_comentarios;
CREATE POLICY "Only admin can manage servicio comments" ON public.servicio_turistico_comentarios
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage comercios" ON public.comercios;
CREATE POLICY "Only admin can manage comercios" ON public.comercios
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage transporte" ON public.transporte;
CREATE POLICY "Only admin can manage transporte" ON public.transporte
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage servicios_turisticos" ON public.servicios_turisticos;
CREATE POLICY "Only admin can manage servicios_turisticos" ON public.servicios_turisticos
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admin can view all profiles" ON public.perfiles;
CREATE POLICY "Admin can view all profiles" ON public.perfiles
  FOR SELECT USING ((auth.uid() = user_id) OR private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage notifications" ON public.notificaciones_admin;
CREATE POLICY "Only admin can manage notifications" ON public.notificaciones_admin
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage categories" ON public.galeria_categorias;
CREATE POLICY "Only admin can manage categories" ON public.galeria_categorias
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage experiencias" ON public.experiencias;
CREATE POLICY "Only admin can manage experiencias" ON public.experiencias
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage comercio images" ON public.comercio_imagenes;
CREATE POLICY "Only admin can manage comercio images" ON public.comercio_imagenes
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage menu items" ON public.comercio_menu_items;
CREATE POLICY "Only admin can manage menu items" ON public.comercio_menu_items
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage experiencia images" ON public.experiencia_imagenes;
CREATE POLICY "Only admin can manage experiencia images" ON public.experiencia_imagenes
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage servicio images" ON public.servicio_turistico_imagenes;
CREATE POLICY "Only admin can manage servicio images" ON public.servicio_turistico_imagenes
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admin can view all membresias" ON public.membresias;
CREATE POLICY "Admin can view all membresias" ON public.membresias
  FOR SELECT USING (private.is_admin());

DROP POLICY IF EXISTS "Only admin can manage comercio comments" ON public.comercio_comentarios;
CREATE POLICY "Only admin can manage comercio comments" ON public.comercio_comentarios
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Only admins can view admin_users" ON public.admin_users;
CREATE POLICY "Only admins can view admin_users" ON public.admin_users
  FOR SELECT USING (private.is_admin());

DROP POLICY IF EXISTS "Only admins can manage admin_users" ON public.admin_users;
CREATE POLICY "Only admins can manage admin_users" ON public.admin_users
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "Admin can manage all membresias" ON public.membresias;
CREATE POLICY "Admin can manage all membresias" ON public.membresias
  FOR ALL USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 3. Recreate storage policies that referenced public.is_admin()
DROP POLICY IF EXISTS "Admins can list fotos" ON storage.objects;
CREATE POLICY "Admins can list fotos" ON storage.objects
  FOR SELECT USING (bucket_id = 'fotos' AND private.is_admin());

DROP POLICY IF EXISTS "Authenticated users can upload own photos" ON storage.objects;
CREATE POLICY "Authenticated users can upload own photos" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'fotos'
    AND (((storage.foldername(name))[1] = (auth.uid())::text) OR private.is_admin())
  );

DROP POLICY IF EXISTS "Owner or admin can delete files" ON storage.objects;
CREATE POLICY "Owner or admin can delete files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'fotos'
    AND (((storage.foldername(name))[1] = (auth.uid())::text) OR private.is_admin())
  );

DROP POLICY IF EXISTS "Owners or admins can update fotos" ON storage.objects;
CREATE POLICY "Owners or admins can update fotos" ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'fotos' AND (((storage.foldername(name))[1] = (auth.uid())::text) OR private.is_admin()))
  WITH CHECK (bucket_id = 'fotos' AND (((storage.foldername(name))[1] = (auth.uid())::text) OR private.is_admin()));

-- 4. Drop the public is_admin() now that nothing references it
DROP FUNCTION IF EXISTS public.is_admin();

-- 5. Lock down trigger helper so it isn't callable via the API
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- 6. Replace WITH CHECK (true) public-submission policies
DROP POLICY IF EXISTS "Anyone can insert photos" ON public.galeria_fotos;
CREATE POLICY "Anyone can insert photos" ON public.galeria_fotos
  FOR INSERT WITH CHECK (estado = 'pendiente');

DROP POLICY IF EXISTS "Anyone can insert comments" ON public.experiencia_comentarios;
CREATE POLICY "Anyone can insert comments" ON public.experiencia_comentarios
  FOR INSERT WITH CHECK (estado = 'pendiente');

DROP POLICY IF EXISTS "Anyone can insert comments" ON public.servicio_turistico_comentarios;
CREATE POLICY "Anyone can insert comments" ON public.servicio_turistico_comentarios
  FOR INSERT WITH CHECK (estado = 'pendiente');
