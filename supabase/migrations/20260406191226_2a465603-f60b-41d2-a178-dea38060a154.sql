
CREATE TABLE public.membresias (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  comercio_id uuid REFERENCES public.comercios(id) ON DELETE CASCADE NOT NULL,
  estado text NOT NULL DEFAULT 'pendiente',
  monto integer NOT NULL,
  mercadopago_preference_id text,
  mercadopago_payment_id text,
  fecha_inicio timestamp with time zone,
  fecha_fin timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.membresias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Membresias viewable by everyone"
ON public.membresias FOR SELECT
TO public
USING (true);

CREATE POLICY "Membresias manageable by authenticated"
ON public.membresias FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Anyone can insert membresias"
ON public.membresias FOR INSERT
TO public
WITH CHECK (true);

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_membresias_updated_at
BEFORE UPDATE ON public.membresias
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
