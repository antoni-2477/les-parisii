ALTER TABLE public.commandes ADD COLUMN IF NOT EXISTS langue text NOT NULL DEFAULT 'fr';
ALTER TABLE public.commandes ADD CONSTRAINT commandes_langue_check CHECK (langue IN ('fr','en'));