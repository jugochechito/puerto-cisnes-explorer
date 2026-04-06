
-- 1. Fix membresias: remove public SELECT, keep authenticated access
DROP POLICY IF EXISTS "Membresias viewable by everyone" ON public.membresias;

-- 2. Add DB-level constraints for comment validation
ALTER TABLE public.experiencia_comentarios
  ADD CONSTRAINT calificacion_range CHECK (calificacion BETWEEN 1 AND 5);

ALTER TABLE public.experiencia_comentarios
  ADD CONSTRAINT comentario_length CHECK (char_length(comentario) <= 2000);

ALTER TABLE public.experiencia_comentarios
  ADD CONSTRAINT nombre_usuario_length CHECK (char_length(nombre_usuario) <= 200);

ALTER TABLE public.servicio_turistico_comentarios
  ADD CONSTRAINT calificacion_range CHECK (calificacion BETWEEN 1 AND 5);

ALTER TABLE public.servicio_turistico_comentarios
  ADD CONSTRAINT comentario_length CHECK (char_length(comentario) <= 2000);

ALTER TABLE public.servicio_turistico_comentarios
  ADD CONSTRAINT nombre_usuario_length CHECK (char_length(nombre_usuario) <= 200);

-- Add length constraint on galeria_fotos text fields
ALTER TABLE public.galeria_fotos
  ADD CONSTRAINT descripcion_length CHECK (char_length(descripcion) <= 1000);

ALTER TABLE public.galeria_fotos
  ADD CONSTRAINT nombre_usuario_length CHECK (char_length(nombre_usuario) <= 200);

-- 3. Fix storage: restrict uploads to authenticated users only
DROP POLICY IF EXISTS "Anyone can upload photos" ON storage.objects;

CREATE POLICY "Authenticated users can upload photos"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'fotos');
