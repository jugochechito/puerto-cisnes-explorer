
-- Create gallery categories table
CREATE TABLE public.galeria_categorias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  descripcion text,
  foto_portada_url text,
  orden integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.galeria_categorias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Categories viewable by everyone" ON public.galeria_categorias
  FOR SELECT TO public USING (true);

CREATE POLICY "Categories manageable by authenticated" ON public.galeria_categorias
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Add categoria_id to galeria_fotos
ALTER TABLE public.galeria_fotos
  ADD COLUMN categoria_id uuid REFERENCES public.galeria_categorias(id) ON DELETE SET NULL;
