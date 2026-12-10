/**
 * Precio mensual mostrado en la web (CLP).
 * OJO: el cobro real lo fija el servidor en
 * supabase/functions/crear-preferencia-mercadopago (MEMBERSHIP_AMOUNT_CLP).
 * Si cambias el precio, cambia ambos.
 */
export const PRECIO_MEMBRESIA_CLP = 1000;

export const precioFormateado = () => `$${PRECIO_MEMBRESIA_CLP.toLocaleString("es-CL")}`;
