
CREATE POLICY "Admin can manage all membresias"
ON public.membresias
FOR ALL
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());
