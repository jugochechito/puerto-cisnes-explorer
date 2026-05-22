CREATE POLICY "Anyone can upload to galeria folder"
ON storage.objects FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'fotos' AND (storage.foldername(name))[1] = 'galeria');