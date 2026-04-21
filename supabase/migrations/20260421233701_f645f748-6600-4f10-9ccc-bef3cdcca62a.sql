
-- 1. Create admin_users table to replace email-based admin check
CREATE TABLE public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Only existing admins can manage admin_users (bootstrap via SQL)
CREATE POLICY "Only admins can view admin_users"
ON public.admin_users FOR SELECT TO authenticated
USING (public.is_admin());

CREATE POLICY "Only admins can manage admin_users"
ON public.admin_users FOR ALL TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- Seed current admin by email
INSERT INTO public.admin_users (user_id)
SELECT id FROM auth.users WHERE email = 'admin@puertocisnes.cl'
ON CONFLICT DO NOTHING;

-- 2. Replace is_admin() to use admin_users table instead of email
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  )
$$;

-- 3. Fix membresias INSERT policy: require authenticated + own user_id
DROP POLICY IF EXISTS "Anyone can insert membresias" ON public.membresias;

CREATE POLICY "Authenticated users can insert own membresias"
ON public.membresias
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 4. Fix storage DELETE policy: restrict to owner or admin
DROP POLICY IF EXISTS "Authenticated users can delete files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated deletes" ON storage.objects;

-- Find and drop any existing permissive delete policy on storage.objects for fotos
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE tablename = 'objects' AND schemaname = 'storage' AND cmd = 'DELETE'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

CREATE POLICY "Owner or admin can delete files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'fotos' AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.is_admin()
  )
);
