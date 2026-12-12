ALTER TABLE public.liste_attente DROP CONSTRAINT liste_attente_source_check;
ALTER TABLE public.liste_attente ADD CONSTRAINT liste_attente_source_check CHECK (source IN ('achat','formulaire','newsletter'));

CREATE OR REPLACE FUNCTION public.join_waitlist(_email text, _source text, _lang text)
 RETURNS TABLE(subscriber_id uuid, subscriber_email text, confirm_token uuid, unsub_token uuid, send_confirmation boolean, confirmed boolean)
 LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $function$
DECLARE subscriber public.liste_attente%ROWTYPE;
BEGIN
  IF _source NOT IN ('achat', 'formulaire', 'newsletter') OR _lang NOT IN ('fr', 'en') THEN
    RAISE EXCEPTION 'Invalid waitlist input';
  END IF;
  INSERT INTO public.liste_attente (email, source, langue, confirmed_at)
  VALUES (lower(trim(_email)), _source, _lang, CASE WHEN _source = 'achat' THEN now() ELSE NULL END)
  ON CONFLICT DO NOTHING
  RETURNING * INTO subscriber;
  IF subscriber.id IS NULL THEN
    SELECT * INTO subscriber FROM public.liste_attente WHERE lower(trim(email)) = lower(trim(_email)) FOR UPDATE;
  END IF;
  IF _source = 'achat' THEN
    UPDATE public.liste_attente SET confirmed_at = COALESCE(confirmed_at, now()), langue = _lang
    WHERE id = subscriber.id RETURNING * INTO subscriber;
    RETURN QUERY SELECT subscriber.id, subscriber.email, subscriber.confirmation_token, subscriber.unsubscribe_token, false, true;
    RETURN;
  END IF;
  IF subscriber.confirmed_at IS NOT NULL THEN
    RETURN QUERY SELECT subscriber.id, subscriber.email, subscriber.confirmation_token, subscriber.unsubscribe_token, false, true;
    RETURN;
  END IF;
  IF subscriber.confirmation_sent_at IS NOT NULL THEN
    RETURN QUERY SELECT subscriber.id, subscriber.email, subscriber.confirmation_token, subscriber.unsubscribe_token, false, false;
    RETURN;
  END IF;
  UPDATE public.liste_attente SET confirmation_sent_at = now(), langue = _lang
  WHERE id = subscriber.id RETURNING * INTO subscriber;
  RETURN QUERY SELECT subscriber.id, subscriber.email, subscriber.confirmation_token, subscriber.unsubscribe_token, true, false;
END;
$function$;

ALTER TABLE public.commandes ADD COLUMN product_id text NOT NULL DEFAULT 'la_casquette';
UPDATE public.commandes SET product_id = 'la_casquette' WHERE product_id IS DISTINCT FROM 'la_casquette';
ALTER TABLE public.commandes ADD CONSTRAINT commandes_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.stock(product_id);

ALTER TABLE public.messages_contact ADD COLUMN commande_id uuid REFERENCES public.commandes(id) ON DELETE SET NULL;
CREATE INDEX messages_contact_commande_id_idx ON public.messages_contact(commande_id);

CREATE OR REPLACE FUNCTION public.link_contact_commande()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO ''
AS $$
DECLARE digits text;
BEGIN
  IF NEW.commande_id IS NULL AND NEW.numero_commande IS NOT NULL THEN
    digits := regexp_replace(NEW.numero_commande, '\D', '', 'g');
    IF digits <> '' AND length(digits) <= 9 THEN
      SELECT id INTO NEW.commande_id FROM public.commandes WHERE order_number = digits::integer LIMIT 1;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.link_contact_commande() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER messages_contact_link_commande BEFORE INSERT OR UPDATE OF numero_commande ON public.messages_contact
FOR EACH ROW EXECUTE FUNCTION public.link_contact_commande();