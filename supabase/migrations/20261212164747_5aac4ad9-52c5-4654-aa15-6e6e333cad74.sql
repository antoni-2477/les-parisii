CREATE OR REPLACE FUNCTION public.consume_rate_limit(_action text, _ip_hash text, _limit integer)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE current_attempts integer;
BEGIN
  IF _action NOT IN ('contact', 'waitlist', 'checkout', 'ai_draft', 'order_summary') OR _ip_hash !~ '^[0-9a-f]{64}$' OR _limit < 1 THEN
    RAISE EXCEPTION 'Invalid rate limit input';
  END IF;
  DELETE FROM public.rate_limits WHERE window_start < date_trunc('hour', now()) - interval '1 hour';
  INSERT INTO public.rate_limits (action, ip_hash, window_start, attempts)
  VALUES (_action, _ip_hash, date_trunc('hour', now()), 1)
  ON CONFLICT (action, ip_hash, window_start)
  DO UPDATE SET attempts = public.rate_limits.attempts + 1, updated_at = now()
  RETURNING attempts INTO current_attempts;
  RETURN current_attempts <= _limit;
END;
$$;
REVOKE ALL ON FUNCTION public.consume_rate_limit(text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, text, integer) TO service_role;

DROP TABLE IF EXISTS public.users;
DROP FUNCTION IF EXISTS private.is_admin();
DROP SCHEMA IF EXISTS private;

-- Conservation (RGPD), exécutée chaque nuit :
--   messages_contact : supprimés 2 ans après réception
--   commandes : 2 ans après l'expédition (ou la commande si jamais expédiée), adresse et email effacés ;
--               numéro, montants, dates et nom conservés pour la comptabilité
--   liste_attente : inscriptions jamais confirmées supprimées après 30 jours
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE OR REPLACE FUNCTION public.purge_retention()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  DELETE FROM public.messages_contact WHERE created_at < now() - interval '2 years';
  UPDATE public.commandes SET shipping_address = '[]'::jsonb, customer_email = NULL
  WHERE coalesce(shipped_at, created_at) < now() - interval '2 years'
    AND (customer_email IS NOT NULL OR shipping_address <> '[]'::jsonb);
  DELETE FROM public.liste_attente WHERE confirmed_at IS NULL AND created_at < now() - interval '30 days';
END;
$$;
REVOKE ALL ON FUNCTION public.purge_retention() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_retention() TO service_role;
SELECT cron.schedule('retention-purge', '26 3 * * *', 'select public.purge_retention()');