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