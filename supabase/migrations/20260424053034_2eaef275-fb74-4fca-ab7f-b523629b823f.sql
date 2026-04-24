-- 1) Membresias: INSERT policy estricta para usuarios autenticados
CREATE POLICY "Users can insert own membresia"
ON public.membresias
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 2) Storage fotos: UPDATE solo dueño o admin
CREATE POLICY "Owners or admins can update fotos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'fotos'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.is_admin()
  )
)
WITH CHECK (
  bucket_id = 'fotos'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.is_admin()
  )
);

-- 3) Storage fotos: restringir listado del bucket público
-- Eliminar políticas SELECT permisivas existentes sobre 'fotos' que permitan listar todo
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND cmd = 'SELECT'
      AND (qual ILIKE '%bucket_id = ''fotos''%' OR qual ILIKE '%''fotos''%')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

-- Permitir lectura solo a admins (las URLs públicas siguen funcionando vía CDN público del bucket)
CREATE POLICY "Admins can list fotos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'fotos' AND public.is_admin()
);