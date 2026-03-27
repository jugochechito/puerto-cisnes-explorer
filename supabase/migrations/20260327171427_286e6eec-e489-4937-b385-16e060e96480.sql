CREATE TABLE public.servicios_turisticos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre text NOT NULL,
  descripcion text,
  foto_url text,
  tipo_servicio text NOT NULL DEFAULT 'tour',
  precio text,
  horario text,
  sitio_web text,
  telefono text,
  whatsapp text,
  direccion text,
  latitud double precision,
  longitud double precision,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.servicios_turisticos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Servicios viewable by everyone"
  ON public.servicios_turisticos FOR SELECT TO public
  USING (true);

CREATE POLICY "Servicios manageable by authenticated"
  ON public.servicios_turisticos FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

CREATE TABLE public.servicio_turistico_imagenes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  servicio_id uuid NOT NULL REFERENCES public.servicios_turisticos(id) ON DELETE CASCADE,
  foto_url text NOT NULL,
  orden integer DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.servicio_turistico_imagenes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Servicio images viewable by everyone"
  ON public.servicio_turistico_imagenes FOR SELECT TO public
  USING (true);

CREATE POLICY "Servicio images manageable by authenticated"
  ON public.servicio_turistico_imagenes FOR ALL TO authenticated
  USING (true) WITH CHECK (true);