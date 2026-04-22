
-- Drop the overly permissive INSERT policy
DROP POLICY IF EXISTS "Authenticated users can upload photos" ON storage.objects;

-- Recreate with path enforcement: user can only upload to their own folder
CREATE POLICY "Authenticated users can upload own photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'fotos'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.is_admin()
  )
);
