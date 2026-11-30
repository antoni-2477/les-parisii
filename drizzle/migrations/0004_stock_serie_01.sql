ALTER TABLE public.stock ADD COLUMN initial_quantity integer NOT NULL DEFAULT 100;
ALTER TABLE public.stock ADD COLUMN sold integer NOT NULL DEFAULT 0;
UPDATE public.stock SET sold = GREATEST(initial_quantity - quantity, 0);
ALTER TABLE public.commandes ADD COLUMN hors_stock boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.sell_stock(_product text, _qty integer)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.stock SET sold = sold + _qty, quantity = quantity - _qty, updated_at = now()
  WHERE product_id = _product AND _qty > 0 AND quantity >= _qty RETURNING quantity
$$;
REVOKE ALL ON FUNCTION public.sell_stock(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sell_stock(text, integer) TO service_role;

GRANT SELECT ON public.stock TO anon, authenticated;
CREATE POLICY "Anyone reads stock" ON public.stock FOR SELECT TO anon, authenticated USING (true);
ALTER PUBLICATION supabase_realtime ADD TABLE public.stock;