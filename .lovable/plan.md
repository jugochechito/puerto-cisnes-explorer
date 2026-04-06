
## Plan: Autogestión de establecimientos

### 1. Base de datos
- Agregar columna `user_id` (uuid, nullable) a la tabla `comercios` para vincular cada comercio a su dueño
- Actualizar RLS: los dueños pueden editar solo SU comercio, el público solo puede ver
- Los comercios existentes (creados por admin) quedan sin `user_id`

### 2. Autenticación de dueños
- Página `/registro` con formulario de email y contraseña (Supabase Auth)
- Página `/login` para iniciar sesión
- Separar del login de admin existente

### 3. Flujo: Registrarse → Pagar → Crear
- Después de registrarse/loguearse, redirigir a `/membresia` para pagar
- Solo después de que el pago sea confirmado (membresía activa), se habilita la creación del establecimiento

### 4. Panel del dueño (`/mi-negocio`)
- Dashboard donde el dueño puede:
  - Crear su establecimiento (seleccionar categoría: Restaurante, Hospedaje, Supermercado, Otro)
  - Editar nombre, descripción, dirección, teléfono, WhatsApp, horario, slogan
  - Subir foto principal y galería de imágenes
  - Gestionar menú (si es restaurante) o amenidades (si es hospedaje)
  - Ver estado de su membresía
- Si no tiene membresía activa → mostrar botón de pagar
- Si tiene membresía activa pero no ha creado comercio → formulario de creación
- Si ya tiene comercio → panel de edición

### 5. Integración con membresía existente
- Vincular la membresía al `user_id` del dueño (además del `comercio_id`)
- Actualizar la página de membresía para usar el usuario autenticado
