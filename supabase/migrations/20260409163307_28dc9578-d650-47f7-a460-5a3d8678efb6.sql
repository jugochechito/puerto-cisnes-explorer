
-- Owner policies for comercios
CREATE POLICY "Owner can insert own comercio" ON public.comercios FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update own comercio" ON public.comercios FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete own comercio" ON public.comercios FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Owner policies for transporte
CREATE POLICY "Owner can insert own transporte" ON public.transporte FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update own transporte" ON public.transporte FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete own transporte" ON public.transporte FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Owner policies for servicios_turisticos
CREATE POLICY "Owner can insert own servicio" ON public.servicios_turisticos FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Owner can update own servicio" ON public.servicios_turisticos FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Owner can delete own servicio" ON public.servicios_turisticos FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Owner policies for comercio_imagenes (via parent comercio ownership)
CREATE POLICY "Owner can manage own comercio images" ON public.comercio_imagenes FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.comercios WHERE id = comercio_id AND user_id = auth.uid()));
CREATE POLICY "Owner can update own comercio images" ON public.comercio_imagenes FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercios WHERE id = comercio_id AND user_id = auth.uid()));
CREATE POLICY "Owner can delete own comercio images" ON public.comercio_imagenes FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercios WHERE id = comercio_id AND user_id = auth.uid()));

-- Owner policies for comercio_menu_items (via parent comercio ownership)
CREATE POLICY "Owner can manage own menu items" ON public.comercio_menu_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.comercios WHERE id = comercio_id AND user_id = auth.uid()));
CREATE POLICY "Owner can update own menu items" ON public.comercio_menu_items FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercios WHERE id = comercio_id AND user_id = auth.uid()));
CREATE POLICY "Owner can delete own menu items" ON public.comercio_menu_items FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.comercios WHERE id = comercio_id AND user_id = auth.uid()));

-- Owner policies for servicio_turistico_imagenes (via parent servicio ownership)
CREATE POLICY "Owner can manage own servicio images" ON public.servicio_turistico_imagenes FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.servicios_turisticos WHERE id = servicio_id AND user_id = auth.uid()));
CREATE POLICY "Owner can update own servicio images" ON public.servicio_turistico_imagenes FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.servicios_turisticos WHERE id = servicio_id AND user_id = auth.uid()));
CREATE POLICY "Owner can delete own servicio images" ON public.servicio_turistico_imagenes FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.servicios_turisticos WHERE id = servicio_id AND user_id = auth.uid()));
