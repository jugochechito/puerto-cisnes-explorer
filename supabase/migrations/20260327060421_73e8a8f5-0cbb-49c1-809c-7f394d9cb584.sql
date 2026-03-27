
-- Add extra fields to comercios
ALTER TABLE public.comercios ADD COLUMN IF NOT EXISTS horario text;
ALTER TABLE public.comercios ADD COLUMN IF NOT EXISTS slogan text;

-- Restaurant gallery images
CREATE TABLE public.comercio_imagenes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comercio_id uuid REFERENCES public.comercios(id) ON DELETE CASCADE NOT NULL,
  foto_url text NOT NULL,
  orden integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.comercio_imagenes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Images viewable by everyone" ON public.comercio_imagenes FOR SELECT TO public USING (true);
CREATE POLICY "Images manageable by authenticated" ON public.comercio_imagenes FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Restaurant menu items
CREATE TABLE public.comercio_menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  comercio_id uuid REFERENCES public.comercios(id) ON DELETE CASCADE NOT NULL,
  nombre text NOT NULL,
  descripcion text,
  precio text,
  categoria_menu text DEFAULT 'principal',
  foto_url text,
  orden integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.comercio_menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Menu viewable by everyone" ON public.comercio_menu_items FOR SELECT TO public USING (true);
CREATE POLICY "Menu manageable by authenticated" ON public.comercio_menu_items FOR ALL TO authenticated USING (true) WITH CHECK (true);
