ALTER TABLE public.liste_attente
  ADD COLUMN confirmed_at timestamptz,
  ADD COLUMN confirmation_token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  ADD COLUMN confirmation_sent_at timestamptz,
  ADD COLUMN langue text NOT NULL DEFAULT 'fr';

UPDATE public.liste_attente
SET confirmed_at = created_at
WHERE source = 'achat' AND confirmed_at IS NULL;

ALTER TABLE public.liste_attente
  ADD CONSTRAINT liste_attente_langue_check CHECK (langue IN ('fr', 'en'));

CREATE TABLE public.rate_limits (
  action text NOT NULL,
  ip_hash text NOT NULL,
  window_start timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (action, ip_hash, window_start)
);
GRANT ALL ON public.rate_limits TO service_role;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(_action text, _ip_hash text, _limit integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE current_attempts integer;
BEGIN
  IF _action NOT IN ('contact', 'waitlist', 'checkout') OR _ip_hash !~ '^[0-9a-f]{64}$' OR _limit < 1 THEN
    RAISE EXCEPTION 'Invalid rate limit input';
  END IF;

  DELETE FROM public.rate_limits
  WHERE window_start < date_trunc('hour', now()) - interval '1 hour';

  INSERT INTO public.rate_limits (action, ip_hash, window_start, attempts)
  VALUES (_action, _ip_hash, date_trunc('hour', now()), 1)
  ON CONFLICT (action, ip_hash, window_start)
  DO UPDATE SET attempts = public.rate_limits.attempts + 1, updated_at = now()
  RETURNING attempts INTO current_attempts;

  RETURN current_attempts <= _limit;
END;
$$;

CREATE OR REPLACE FUNCTION public.join_waitlist(_email text, _source text, _lang text)
RETURNS TABLE(
  subscriber_id uuid,
  subscriber_email text,
  confirm_token uuid,
  unsub_token uuid,
  send_confirmation boolean,
  confirmed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE subscriber public.liste_attente%ROWTYPE;
BEGIN
  IF _source NOT IN ('achat', 'formulaire') OR _lang NOT IN ('fr', 'en') THEN
    RAISE EXCEPTION 'Invalid waitlist input';
  END IF;

  INSERT INTO public.liste_attente (email, source, langue, confirmed_at)
  VALUES (lower(trim(_email)), _source, _lang, CASE WHEN _source = 'achat' THEN now() ELSE NULL END)
  ON CONFLICT DO NOTHING
  RETURNING * INTO subscriber;

  IF subscriber.id IS NULL THEN
    SELECT * INTO subscriber FROM public.liste_attente
    WHERE lower(trim(email)) = lower(trim(_email))
    FOR UPDATE;
  END IF;

  IF _source = 'achat' THEN
    UPDATE public.liste_attente
    SET confirmed_at = COALESCE(confirmed_at, now()), langue = _lang
    WHERE id = subscriber.id
    RETURNING * INTO subscriber;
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

  UPDATE public.liste_attente
  SET confirmation_sent_at = now(), langue = _lang
  WHERE id = subscriber.id
  RETURNING * INTO subscriber;
  RETURN QUERY SELECT subscriber.id, subscriber.email, subscriber.confirmation_token, subscriber.unsubscribe_token, true, false;
END;
$$;

REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT SELECT (product_id, quantity, initial_quantity, sold) ON public.stock TO anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
GRANT EXECUTE ON FUNCTION public.sell_stock(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.sell_stock_numbered(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.decrement_stock(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.claim_stock_alerts(text) TO service_role;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.join_waitlist(text, text, text) TO service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated;