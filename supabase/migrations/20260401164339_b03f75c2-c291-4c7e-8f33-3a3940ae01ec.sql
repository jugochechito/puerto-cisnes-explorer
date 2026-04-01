CREATE TABLE public.servicio_turistico_comentarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  servicio_id UUID NOT NULL REFERENCES public.servicios_turisticos(id) ON DELETE CASCADE,
  nombre_usuario TEXT NOT NULL,
  comentario TEXT NOT NULL,
  calificacion INTEGER NOT NULL,
  imagenes TEXT[] DEFAULT '{}'::text[],
  estado TEXT NOT NULL DEFAULT 'pendiente'::text,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.servicio_turistico_comentarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert comments"
ON public.servicio_turistico_comentarios
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Approved comments viewable by everyone"
ON public.servicio_turistico_comentarios
FOR SELECT
USING (estado = 'aprobada'::text);

CREATE POLICY "Authenticated can manage all comments"
ON public.servicio_turistico_comentarios
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);