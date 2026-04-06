
-- Add user_id to membresias
ALTER TABLE public.membresias ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add user_id to comercios  
ALTER TABLE public.comercios ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update RLS on membresias: users can only see their own
DROP POLICY IF EXISTS "Authenticated can manage all membresias" ON public.membresias;
DROP POLICY IF EXISTS "Membresias manageable by authenticated" ON public.membresias;

CREATE POLICY "Users can view own membresias"
ON public.membresias FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own membresias"
ON public.membresias FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Update RLS on comercios: users can only manage their own, everyone can view
DROP POLICY IF EXISTS "Comercios are manageable by authenticated users" ON public.comercios;

CREATE POLICY "Users can manage own comercios"
ON public.comercios FOR ALL TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);
