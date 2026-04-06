-- Make comercio_id nullable since users pay before creating a service
ALTER TABLE public.membresias ALTER COLUMN comercio_id DROP NOT NULL;

-- Allow comercio_id to be null in the FK
ALTER TABLE public.membresias DROP CONSTRAINT IF EXISTS membresias_comercio_id_fkey;
ALTER TABLE public.membresias ADD CONSTRAINT membresias_comercio_id_fkey 
  FOREIGN KEY (comercio_id) REFERENCES public.comercios(id) ON DELETE SET NULL;
