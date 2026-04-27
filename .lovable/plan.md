## Objetivo

Resolver el conflicto de correos en MercadoPago Preapproval permitiendo que **cualquier persona** (no solo el dueño del comercio) pueda pagar la membresía mensual, sin que MercadoPago bloquee el botón "Confirmar" por discordancia de correos.

Hoy el sistema fuerza `payer_email = correo de la cuenta del usuario logueado`. Si Juan paga por el comercio de María, MercadoPago bloquea el pago. La solución es **dejar que el pagador escriba el correo de su propia cuenta MercadoPago**, que puede ser distinto al correo de la app.

---

## Cambios en el frontend — `src/pages/Membresia.tsx`

1. **Agregar un nuevo campo** debajo del selector de comercio:
   - Label: **"Correo de MercadoPago del pagador"**
   - Tipo: `email`, `required`
   - Pre-llenado automáticamente con `user.email` cuando el usuario carga la página (sugerencia, pero editable).
   - Texto de ayuda debajo del campo:
     > *"Este es el correo de la cuenta MercadoPago de quien va a pagar. Si otra persona pagará por ti (un familiar, socio, etc.), escribe el correo de **su** cuenta MercadoPago. Es el correo con el que iniciará sesión en MercadoPago al momento de confirmar el pago."*

2. **Validación cliente** con `zod`:
   - Email válido, máximo 255 caracteres, no vacío.
   - Mostrar error inline si está mal formado antes de invocar la edge function.

3. **Aviso visible (Alert)** arriba del botón de pago, con ícono informativo:
   > *"⚠️ Para que el pago funcione, el pagador debe iniciar sesión en MercadoPago con exactamente este mismo correo. Si no coincide, el botón "Confirmar" quedará deshabilitado."*

4. **Enviar el campo al backend** en el body de `supabase.functions.invoke('crear-preferencia-mercadopago', ...)`:
   - Agregar `payer_email_mp: <valor del nuevo campo>` al body.
   - Quitar el envío redundante de `user_email`, `user_id` y `monto` (el backend ya los ignora y los deriva del JWT — limpieza menor).

5. **Mejorar UX** (mejoras menores aprovechando el cambio):
   - Deshabilitar el botón mientras el email no sea válido.
   - Mostrar el correo MP que se usará en un pequeño resumen antes de pagar: *"Pagarás CLP 1.000/mes con la cuenta MercadoPago: `correo@ejemplo.cl`"*.

---

## Cambios en el backend — `supabase/functions/crear-preferencia-mercadopago/index.ts`

1. **Aceptar el nuevo campo** `payer_email_mp` del body.

2. **Validar con zod** en el servidor (no confiar en el cliente):
   - Email válido, máximo 255 caracteres.
   - Si falta o es inválido → responder `400` con mensaje claro.

3. **Usar `payer_email_mp` como `payer_email`** en la llamada a la API de MercadoPago Preapproval, en lugar del correo de la cuenta autenticada.

4. **Mantener el correo de la cuenta** (`authedUserEmail`) en el campo `user_email` de la tabla `membresias` — así el admin sigue sabiendo **quién es el dueño del comercio en la app**, separado de **quién pagó**.

5. **Guardar también el correo del pagador MP** en la tabla `membresias` para trazabilidad (ver migración abajo).

6. **Logs**: registrar ambos correos para que se pueda diagnosticar fácilmente si un pago falla.

---

## Cambio en la base de datos

Agregar una columna a la tabla `membresias` para guardar el correo de MercadoPago del pagador (separado del correo de la cuenta del dueño):

```sql
ALTER TABLE public.membresias
ADD COLUMN payer_email_mp text;
```

- Nullable (las membresías existentes no la tienen).
- Sin default — se llena solo en nuevas membresías.
- No necesita cambios en RLS (hereda las políticas existentes de `membresias`).

---

## Cambio en el panel de admin (opcional pero recomendado)

En `src/components/admin/UsersManager.tsx` o donde se listen las membresías, mostrar **ambos correos** cuando difieren:
- Correo del dueño (cuenta de la app).
- Correo del pagador MP (si es distinto, mostrar con un ícono pequeño tipo "pagado por terceros").

Esto evita confusión cuando admin revise por qué un comercio aparece pagado con un correo desconocido.

---

## Flujo resultante para el usuario

1. Juan (dueño del comercio "Restaurante Las Olas") entra a `/membresia`.
2. Selecciona su comercio.
3. Ve el campo "Correo de MercadoPago del pagador" pre-llenado con su correo `juan@gmail.com`.
4. Como es su sobrina Carla quien tiene la cuenta MP, Juan **borra su correo y escribe** `carla@gmail.com`.
5. Lee el aviso amarillo y entiende que Carla debe iniciar sesión en MP con `carla@gmail.com`.
6. Hace clic en "Pagar con MercadoPago" → es redirigido a MP con `payer_email = carla@gmail.com`.
7. Le pasa el link a Carla por WhatsApp (o ella misma está al lado).
8. Carla inicia sesión en MP con su correo, el botón "Confirmar" se habilita, paga.
9. Webhook actualiza la membresía a `activa`. En la DB queda registrado:
   - `user_email = juan@gmail.com` (dueño)
   - `payer_email_mp = carla@gmail.com` (pagador)

---

## Lo que NO se cambia

- ✅ El monto sigue siendo CLP 1.000/mes (server-enforced).
- ✅ La suscripción sigue siendo recurrente (Preapproval).
- ✅ La membresía se sigue asociando al `user_id` del dueño del comercio (auth).
- ✅ MercadoPago sigue siendo el único proveedor (Stripe queda fuera de este cambio).
- ✅ RLS y permisos no cambian.

---

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Usuario escribe mal el correo MP → botón Confirmar bloqueado en MP | Aviso amarillo claro + posibilidad de volver atrás y reintentar. La membresía queda en `pendiente` hasta que el webhook confirme. |
| Pagador usa cuenta MP de otro país | MercadoPago lo bloquea naturalmente; no es nuestro problema resolverlo. |
| Membresías antiguas sin `payer_email_mp` | Columna nullable, no rompe nada. |

---

## Próximas mejoras sugeridas (no incluidas ahora)

Si más adelante ves que mucha gente comparte el pago entre familias, podemos sumar la **Opción C** (link compartible por WhatsApp con token único), que permitiría que el dueño no necesite siquiera estar logueado al momento del pago.
