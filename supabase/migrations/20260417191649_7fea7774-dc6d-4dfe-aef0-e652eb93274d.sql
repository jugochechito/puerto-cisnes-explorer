INSERT INTO public.perfiles (user_id, nombre, apellido, email, telefono, descripcion_servicio)
VALUES ('d9011475-ff8e-463e-87eb-27a901f0da41', 'Test', 'Flow', 'test.flow@puertocisnes.test', '+56900000000', 'Cuenta de prueba para verificar flujo de usuario')
ON CONFLICT DO NOTHING;

INSERT INTO public.membresias (user_id, user_email, monto, estado, fecha_inicio, fecha_fin, auto_recurrente)
VALUES ('d9011475-ff8e-463e-87eb-27a901f0da41', 'test.flow@puertocisnes.test', 7500, 'activa', now(), now() + interval '30 days', false);