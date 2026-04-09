

## Plan: Panel personal para usuarios + control total para admin

### Resumen
- El admin (`admin@puertocisnes.cl`) puede crear, editar, eliminar **cualquier** servicio, imagen y contenido
- Usuarios normales con membresía activa pueden crear **un solo** servicio propio, editarlo y eliminarlo

### 1. Migración de base de datos -- Políticas RLS para owners

Agregar políticas que permitan a usuarios autenticados gestionar sus propios registros:

```sql
-- comercios: owner puede INSERT/UPDATE/DELETE su propio registro
CREATE POLICY "Owner can insert own comercio" ON comercios FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update own comercio" ON comercios FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete own comercio" ON comercios FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Lo mismo para transporte y servicios_turisticos

-- comercio_imagenes: owner puede gestionar imágenes de su comercio
CREATE POLICY "Owner can manage own comercio images" ON comercio_imagenes FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM comercios WHERE id = comercio_id AND user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM comercios WHERE id = comercio_id AND user_id = auth.uid()));

-- comercio_menu_items: igual vía subquery al comercio del owner
-- servicio_turistico_imagenes: igual vía subquery al servicio del owner
```

### 2. Dashboard (`src/pages/Dashboard.tsx`)

Cuando la membresía está activa, reemplazar el mensaje estático actual por:

- **Consultar las 3 tablas** (`comercios`, `transporte`, `servicios_turisticos`) filtrando por `user_id` para ver si ya tiene un servicio
- **Sin servicio**: mostrar selector de tipo (Comercio, Transporte, Servicio Turístico) con botón que lleve a `/mi-negocio`, `/mi-transporte` o `/mi-servicio-turistico`
- **Con servicio**: mostrar tarjeta con el nombre del servicio y enlace directo a editarlo
- **Límite de 1**: si ya tiene un servicio, no mostrar el selector para crear otro

### 3. Páginas de gestión personal (`MiNegocio.tsx`, `MiTransporte.tsx`, `MiServicioTuristico.tsx`)

- Agregar botón **"Eliminar mi servicio"** con diálogo de confirmación
- Al eliminar, redirigir al dashboard
- Estas páginas ya manejan el CRUD con `user_id`, solo necesitan el botón de eliminar y que las políticas RLS lo permitan

### 4. Archivos a modificar

| Archivo | Cambio |
|---------|--------|
| Nueva migración SQL | Políticas RLS owner para 6 tablas |
| `src/pages/Dashboard.tsx` | Sección de gestión de servicio para miembros activos |
| `src/pages/MiNegocio.tsx` | Botón eliminar servicio |
| `src/pages/MiTransporte.tsx` | Botón eliminar servicio |
| `src/pages/MiServicioTuristico.tsx` | Botón eliminar servicio |

