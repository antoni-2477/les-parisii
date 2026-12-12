CREATE OR REPLACE FUNCTION public.consume_rate_limit(_action text, _ip_hash text, _limit integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE current_attempts integer;
BEGIN
  IF _action NOT IN ('contact', 'waitlist', 'checkout', 'ai_draft') OR _ip_hash !~ '^[0-9a-f]{64}$' OR _limit < 1 THEN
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

REVOKE ALL ON FUNCTION public.consume_rate_limit(text, text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, text, integer) TO service_role;