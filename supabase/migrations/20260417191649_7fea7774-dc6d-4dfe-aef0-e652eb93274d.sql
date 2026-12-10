-- Esta migración insertaba una cuenta de prueba ("Test Flow") del Supabase anterior.
-- Ese usuario no existe en bases nuevas y hacía fallar la instalación, así que quedó vacía.
SELECT 1;
