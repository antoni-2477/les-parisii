DROP POLICY "Anyone reads stock" ON public.stock;
REVOKE SELECT ON public.stock FROM anon, authenticated;
GRANT SELECT (product_id, quantity, initial_quantity, sold) ON public.stock TO anon, authenticated;
CREATE POLICY "Public reads cap counter" ON public.stock FOR SELECT TO anon, authenticated USING (product_id = 'la_casquette');