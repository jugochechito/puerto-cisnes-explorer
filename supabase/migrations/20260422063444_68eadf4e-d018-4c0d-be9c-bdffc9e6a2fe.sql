
-- Drop the overly permissive ALL policy that lets users update their own payment records
DROP POLICY IF EXISTS "Users can manage own membresias" ON public.membresias;

-- Drop the redundant SELECT policy
DROP POLICY IF EXISTS "Users can view own membresias" ON public.membresias;

-- Drop the INSERT policy (memberships should only be created via edge function / webhook)
DROP POLICY IF EXISTS "Authenticated users can insert own membresias" ON public.membresias;

-- Users can only READ their own memberships
CREATE POLICY "Users can view own membresias"
ON public.membresias
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
