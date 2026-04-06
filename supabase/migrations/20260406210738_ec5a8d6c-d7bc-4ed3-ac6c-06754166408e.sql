-- Add user_id to transporte
ALTER TABLE public.transporte ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Add user_id to servicios_turisticos
ALTER TABLE public.servicios_turisticos ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update RLS for transporte: owners can manage their own
DROP POLICY IF EXISTS "Transporte is manageable by authenticated users" ON public.transporte;
CREATE POLICY "Users can manage own transporte" ON public.transporte
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Update RLS for servicios_turisticos: owners can manage their own
DROP POLICY IF EXISTS "Servicios manageable by authenticated" ON public.servicios_turisticos;
CREATE POLICY "Users can manage own servicios_turisticos" ON public.servicios_turisticos
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);