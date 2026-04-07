
-- Create perfiles table
CREATE TABLE public.perfiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  email TEXT NOT NULL,
  telefono TEXT NOT NULL,
  descripcion_servicio TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

ALTER TABLE public.perfiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
ON public.perfiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
ON public.perfiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
ON public.perfiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Admin can view all profiles
CREATE POLICY "Admin can view all profiles"
ON public.perfiles FOR SELECT
TO authenticated
USING (true);

-- Create notificaciones_admin table
CREATE TABLE public.notificaciones_admin (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  mensaje TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'general',
  leida BOOLEAN NOT NULL DEFAULT false,
  referencia_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.notificaciones_admin ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view notifications"
ON public.notificaciones_admin FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Authenticated can update notifications"
ON public.notificaciones_admin FOR UPDATE
TO authenticated
USING (true);

CREATE POLICY "Anyone can insert notifications"
ON public.notificaciones_admin FOR INSERT
TO public
WITH CHECK (true);

-- Trigger to update updated_at on perfiles
CREATE TRIGGER update_perfiles_updated_at
BEFORE UPDATE ON public.perfiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
