CREATE TABLE public.comercio_comentarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  comercio_id UUID NOT NULL REFERENCES public.comercios(id) ON DELETE CASCADE,
  nombre_usuario TEXT NOT NULL,
  comentario TEXT NOT NULL,
  calificacion INTEGER NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente',
  imagenes TEXT[] DEFAULT '{}'::text[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.comercio_comentarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert comercio comments"
ON public.comercio_comentarios
FOR INSERT
TO public
WITH CHECK (
  calificacion BETWEEN 1 AND 5
  AND char_length(nombre_usuario) BETWEEN 1 AND 100
  AND char_length(comentario) BETWEEN 1 AND 1000
  AND COALESCE(array_length(imagenes, 1), 0) <= 4
);

CREATE POLICY "Approved comercio comments viewable by everyone"
ON public.comercio_comentarios
FOR SELECT
TO public
USING (estado = 'aprobada');

CREATE POLICY "Only admin can manage comercio comments"
ON public.comercio_comentarios
FOR ALL
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

CREATE INDEX idx_comercio_comentarios_comercio_id_created_at
ON public.comercio_comentarios (comercio_id, created_at DESC);

CREATE INDEX idx_comercio_comentarios_estado
ON public.comercio_comentarios (estado);