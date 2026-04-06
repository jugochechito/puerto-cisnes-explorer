
DROP POLICY IF EXISTS "Membresias viewable by everyone" ON public.membresias;

CREATE POLICY "Membresias viewable by everyone"
ON public.membresias
FOR SELECT
TO public
USING (true);

CREATE POLICY "Authenticated can manage all membresias"
ON public.membresias
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
