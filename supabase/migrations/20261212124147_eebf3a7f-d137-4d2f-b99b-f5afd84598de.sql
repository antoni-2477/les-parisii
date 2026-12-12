CREATE TABLE public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.users TO service_role;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.liste_attente (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  source text NOT NULL DEFAULT 'formulaire' CHECK (source IN ('achat','formulaire')),
  unsubscribe_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX liste_attente_email_unique ON public.liste_attente (lower(trim(email)));
GRANT ALL ON public.liste_attente TO service_role;
ALTER TABLE public.liste_attente ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.stock (
  product_id text PRIMARY KEY,
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.stock TO service_role;
ALTER TABLE public.stock ENABLE ROW LEVEL SECURITY;
INSERT INTO public.stock (product_id, quantity) VALUES ('la_casquette', 100);

CREATE OR REPLACE FUNCTION public.decrement_stock(_product text, _qty integer)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.stock SET quantity = GREATEST(quantity - _qty, 0), updated_at = now()
  WHERE product_id = _product RETURNING quantity
$$;
REVOKE ALL ON FUNCTION public.decrement_stock(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.decrement_stock(text, integer) TO service_role;

CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.grant_owner_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL AND lower(NEW.email) = 'contact@lesparisii.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_owner_admin
AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.grant_owner_admin();

CREATE TABLE public.commandes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  stripe_session_id text NOT NULL UNIQUE,
  environment text NOT NULL CHECK (environment IN ('sandbox','live')),
  customer_email text,
  customer_name text,
  shipping_address jsonb NOT NULL DEFAULT '[]'::jsonb,
  quantity integer NOT NULL DEFAULT 1,
  amount_total integer NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'eur',
  status text NOT NULL DEFAULT 'a_expedier' CHECK (status IN ('a_expedier','expediee')),
  carrier text CHECK (carrier IN ('colissimo','mondial_relay')),
  tracking_number text,
  shipped_at timestamptz,
  email_sent_at timestamptz,
  confirmation_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX commandes_status_created_idx ON public.commandes (status, created_at DESC);
GRANT ALL ON public.commandes TO service_role;
ALTER TABLE public.commandes ENABLE ROW LEVEL SECURITY;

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

DROP POLICY "Anyone reads stock" ON public.stock;
REVOKE SELECT ON public.stock FROM anon, authenticated;
GRANT SELECT (product_id, quantity, initial_quantity, sold) ON public.stock TO anon, authenticated;
CREATE POLICY "Public reads cap counter" ON public.stock FOR SELECT TO anon, authenticated USING (product_id = 'la_casquette');

ALTER TABLE public.commandes ADD COLUMN order_number serial;
ALTER TABLE public.commandes ADD CONSTRAINT commandes_order_number_key UNIQUE (order_number);
ALTER TABLE public.commandes ADD COLUMN series_start integer;
ALTER TABLE public.commandes ADD COLUMN series_end integer;
GRANT USAGE, SELECT ON SEQUENCE public.commandes_order_number_seq TO service_role;

CREATE OR REPLACE FUNCTION public.sell_stock_numbered(_product text, _qty integer)
RETURNS TABLE(first_no integer, last_no integer) LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.stock SET sold = sold + _qty, quantity = quantity - _qty, updated_at = now()
  WHERE product_id = _product AND _qty > 0 AND quantity >= _qty
  RETURNING sold - _qty + 1, sold
$$;
REVOKE ALL ON FUNCTION public.sell_stock_numbered(text, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.sell_stock_numbered(text, integer) TO service_role;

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

CREATE TABLE public.messages_contact (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prenom text NOT NULL,
  email text NOT NULL,
  sujet text NOT NULL CHECK (sujet IN ('commande','retour','presse','autre')),
  numero_commande text,
  message text NOT NULL,
  notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.messages_contact TO service_role;
ALTER TABLE public.messages_contact ENABLE ROW LEVEL SECURITY;
CREATE INDEX messages_contact_created_at_idx ON public.messages_contact (created_at DESC);

ALTER TABLE public.commandes ADD COLUMN shipping_method text, ADD COLUMN shipping_amount integer NOT NULL DEFAULT 0;
ALTER TABLE public.commandes ADD COLUMN IF NOT EXISTS langue text NOT NULL DEFAULT 'fr';
ALTER TABLE public.commandes ADD CONSTRAINT commandes_langue_check CHECK (langue IN ('fr','en'));
ALTER TABLE public.messages_contact ADD COLUMN reply_body text, ADD COLUMN replied_at timestamptz;