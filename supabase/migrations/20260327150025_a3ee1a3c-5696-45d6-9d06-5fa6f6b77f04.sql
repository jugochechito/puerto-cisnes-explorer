-- Add location fields to experiencias
ALTER TABLE public.experiencias 
ADD COLUMN IF NOT EXISTS latitud double precision,
ADD COLUMN IF NOT EXISTS longitud double precision,
ADD COLUMN IF NOT EXISTS direccion text;

-- Gallery images for experiencias
CREATE TABLE public.experiencia_imagenes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experiencia_id uuid NOT NULL REFERENCES public.experiencias(id) ON DELETE CASCADE,
  foto_url text NOT NULL,
  orden integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.experiencia_imagenes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Experiencia images viewable by everyone" ON public.experiencia_imagenes FOR SELECT TO public USING (true);
CREATE POLICY "Experiencia images manageable by authenticated" ON public.experiencia_imagenes FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Comments with star ratings and moderation
CREATE TABLE public.experiencia_comentarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  experiencia_id uuid NOT NULL REFERENCES public.experiencias(id) ON DELETE CASCADE,
  nombre_usuario text NOT NULL,
  comentario text NOT NULL,
  calificacion integer NOT NULL CHECK (calificacion >= 1 AND calificacion <= 5),
  estado text NOT NULL DEFAULT 'pendiente',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.experiencia_comentarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert comments" ON public.experiencia_comentarios FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Approved comments viewable by everyone" ON public.experiencia_comentarios FOR SELECT TO public USING (estado = 'aprobada');
CREATE POLICY "Authenticated can manage all comments" ON public.experiencia_comentarios FOR ALL TO authenticated USING (true) WITH CHECK (true);