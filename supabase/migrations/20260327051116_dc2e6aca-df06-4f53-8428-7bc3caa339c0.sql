
-- Comercios table
CREATE TABLE public.comercios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  categoria TEXT NOT NULL CHECK (categoria IN ('restaurantes', 'comida_rapida', 'tiendas')),
  foto_url TEXT,
  telefono TEXT,
  whatsapp TEXT,
  direccion TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.comercios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Comercios are viewable by everyone" ON public.comercios
  FOR SELECT USING (true);

CREATE POLICY "Comercios are manageable by authenticated users" ON public.comercios
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Transporte table
CREATE TABLE public.transporte (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  foto_url TEXT,
  telefono TEXT,
  whatsapp TEXT,
  sitio_web TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.transporte ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Transporte is viewable by everyone" ON public.transporte
  FOR SELECT USING (true);

CREATE POLICY "Transporte is manageable by authenticated users" ON public.transporte
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Experiencias table
CREATE TABLE public.experiencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT,
  categoria TEXT NOT NULL CHECK (categoria IN ('trekking', 'lancha', 'pesca')),
  foto_url TEXT,
  dificultad TEXT CHECK (dificultad IN ('facil', 'moderado', 'dificil')),
  duracion TEXT,
  telefono TEXT,
  whatsapp TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.experiencias ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Experiencias are viewable by everyone" ON public.experiencias
  FOR SELECT USING (true);

CREATE POLICY "Experiencias are manageable by authenticated users" ON public.experiencias
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Galería de fotos table
CREATE TABLE public.galeria_fotos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  foto_url TEXT NOT NULL,
  descripcion TEXT,
  nombre_usuario TEXT,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobada', 'rechazada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.galeria_fotos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Approved photos are viewable by everyone" ON public.galeria_fotos
  FOR SELECT USING (estado = 'aprobada');

CREATE POLICY "Anyone can insert photos" ON public.galeria_fotos
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Authenticated users can manage all photos" ON public.galeria_fotos
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Storage bucket for photos
INSERT INTO storage.buckets (id, name, public) VALUES ('fotos', 'fotos', true);

CREATE POLICY "Anyone can upload photos" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'fotos');

CREATE POLICY "Anyone can view photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'fotos');

CREATE POLICY "Authenticated users can delete photos" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'fotos');
