-- Revoke direct INSERT from authenticated users; only service role (webhook/edge fn) can create memberships
DROP POLICY IF EXISTS "Users can insert own membresia" ON public.membresias;