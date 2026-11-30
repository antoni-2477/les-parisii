ALTER TABLE public.commandes ADD COLUMN order_number serial;
ALTER TABLE public.commandes ADD CONSTRAINT commandes_order_number_key UNIQUE (order_number);
ALTER TABLE public.commandes ADD COLUMN series_start integer;
ALTER TABLE public.commandes ADD COLUMN series_end integer;

CREATE OR REPLACE FUNCTION public.sell_stock_numbered(_product text, _qty integer)
RETURNS TABLE(first_no integer, last_no integer) LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.stock SET sold = sold + _qty, quantity = quantity - _qty, updated_at = now()
  WHERE product_id = _product AND _qty > 0 AND quantity >= _qty
  RETURNING sold - _qty + 1, sold
$$;
REVOKE ALL ON FUNCTION public.sell_stock_numbered(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sell_stock_numbered(text, integer) TO service_role;