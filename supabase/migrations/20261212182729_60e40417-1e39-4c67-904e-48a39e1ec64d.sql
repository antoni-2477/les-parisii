CREATE INDEX commandes_product_id_idx ON public.commandes(product_id);
CREATE OR REPLACE FUNCTION public.link_contact_commande()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE digits text;
BEGIN
  IF NEW.commande_id IS NULL AND NEW.numero_commande IS NOT NULL AND trim(NEW.numero_commande) ~* '^(LP-|#)?[0-9]{1,9}$' THEN
    digits := regexp_replace(NEW.numero_commande, '\D', '', 'g');
    SELECT id INTO NEW.commande_id FROM public.commandes WHERE order_number = digits::integer LIMIT 1;
  END IF;
  RETURN NEW;
END;
$$;