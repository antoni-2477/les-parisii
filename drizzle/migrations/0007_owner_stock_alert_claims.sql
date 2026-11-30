ALTER TABLE public.stock ADD COLUMN low_alert_sent_at timestamptz;
ALTER TABLE public.stock ADD COLUMN empty_alert_sent_at timestamptz;
CREATE OR REPLACE FUNCTION public.claim_stock_alerts(_product text)
RETURNS TABLE(alert_kind text, alert_key text, remaining integer)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE s public.stock%ROWTYPE; stamp timestamptz := clock_timestamp();
BEGIN
  SELECT * INTO s FROM public.stock WHERE product_id = _product FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  IF s.quantity <= 10 AND s.low_alert_sent_at IS NULL THEN
    UPDATE public.stock SET low_alert_sent_at = stamp WHERE product_id = _product;
    alert_kind := 'low'; alert_key := stamp::text; remaining := s.quantity; RETURN NEXT;
  END IF;
  IF s.quantity = 0 AND s.empty_alert_sent_at IS NULL THEN
    UPDATE public.stock SET empty_alert_sent_at = stamp WHERE product_id = _product;
    alert_kind := 'empty'; alert_key := stamp::text; remaining := s.quantity; RETURN NEXT;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.claim_stock_alerts(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_stock_alerts(text) TO service_role;
CREATE OR REPLACE FUNCTION public.reset_stock_alerts_on_restock()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.quantity > OLD.quantity THEN
    IF NEW.quantity > 10 THEN NEW.low_alert_sent_at := NULL; END IF;
    IF NEW.quantity > 0 THEN NEW.empty_alert_sent_at := NULL; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER reset_stock_alerts_on_restock BEFORE UPDATE OF quantity ON public.stock
FOR EACH ROW EXECUTE FUNCTION public.reset_stock_alerts_on_restock();