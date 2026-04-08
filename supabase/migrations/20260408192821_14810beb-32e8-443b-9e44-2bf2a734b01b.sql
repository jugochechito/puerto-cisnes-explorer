
-- 1. PERFILES: Fix overly broad SELECT
DROP POLICY IF EXISTS "Admin can view all profiles" ON public.perfiles;
CREATE POLICY "Admin can view all profiles"
ON public.perfiles FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.is_admin());

-- 2. NOTIFICACIONES_ADMIN: Restrict everything to admin
DROP POLICY IF EXISTS "Anyone can insert notifications" ON public.notificaciones_admin;
DROP POLICY IF EXISTS "Authenticated can update notifications" ON public.notificaciones_admin;
DROP POLICY IF EXISTS "Authenticated can view notifications" ON public.notificaciones_admin;

CREATE POLICY "Only admin can manage notifications"
ON public.notificaciones_admin FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 3. GALERIA_CATEGORIAS: Restrict management to admin
DROP POLICY IF EXISTS "Categories manageable by authenticated" ON public.galeria_categorias;
CREATE POLICY "Only admin can manage categories"
ON public.galeria_categorias FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 4. EXPERIENCIAS: Restrict management to admin
DROP POLICY IF EXISTS "Experiencias are manageable by authenticated users" ON public.experiencias;
CREATE POLICY "Only admin can manage experiencias"
ON public.experiencias FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 5. COMERCIO_IMAGENES: Restrict to admin
DROP POLICY IF EXISTS "Images manageable by authenticated" ON public.comercio_imagenes;
CREATE POLICY "Only admin can manage comercio images"
ON public.comercio_imagenes FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 6. COMERCIO_MENU_ITEMS: Restrict to admin
DROP POLICY IF EXISTS "Menu manageable by authenticated" ON public.comercio_menu_items;
CREATE POLICY "Only admin can manage menu items"
ON public.comercio_menu_items FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 7. EXPERIENCIA_IMAGENES: Restrict to admin
DROP POLICY IF EXISTS "Experiencia images manageable by authenticated" ON public.experiencia_imagenes;
CREATE POLICY "Only admin can manage experiencia images"
ON public.experiencia_imagenes FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 8. SERVICIO_TURISTICO_IMAGENES: Restrict to admin
DROP POLICY IF EXISTS "Servicio images manageable by authenticated" ON public.servicio_turistico_imagenes;
CREATE POLICY "Only admin can manage servicio images"
ON public.servicio_turistico_imagenes FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 9. GALERIA_FOTOS: Restrict management to admin (keep public insert for community, keep approved SELECT)
DROP POLICY IF EXISTS "Authenticated users can manage all photos" ON public.galeria_fotos;
CREATE POLICY "Only admin can manage all photos"
ON public.galeria_fotos FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 10. EXPERIENCIA_COMENTARIOS: Restrict management to admin
DROP POLICY IF EXISTS "Authenticated can manage all comments" ON public.experiencia_comentarios;
CREATE POLICY "Only admin can manage experiencia comments"
ON public.experiencia_comentarios FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 11. SERVICIO_TURISTICO_COMENTARIOS: Restrict management to admin
DROP POLICY IF EXISTS "Authenticated can manage all comments" ON public.servicio_turistico_comentarios;
CREATE POLICY "Only admin can manage servicio comments"
ON public.servicio_turistico_comentarios FOR ALL TO authenticated
USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 12. MEMBRESIAS: Remove public SELECT if exists, ensure only owner or admin
DROP POLICY IF EXISTS "Membresias viewable by everyone" ON public.membresias;
