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