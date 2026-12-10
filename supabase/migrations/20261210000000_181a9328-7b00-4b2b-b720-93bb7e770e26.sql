-- Permite a comercios, transporte y servicios turísticos mostrar sus redes sociales.
ALTER TABLE public.comercios ADD COLUMN IF NOT EXISTS instagram text;
ALTER TABLE public.comercios ADD COLUMN IF NOT EXISTS facebook text;

ALTER TABLE public.transporte ADD COLUMN IF NOT EXISTS instagram text;
ALTER TABLE public.transporte ADD COLUMN IF NOT EXISTS facebook text;

ALTER TABLE public.servicios_turisticos ADD COLUMN IF NOT EXISTS instagram text;
ALTER TABLE public.servicios_turisticos ADD COLUMN IF NOT EXISTS facebook text;
