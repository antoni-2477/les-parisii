CREATE TABLE public.abonnes_instagram (id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY, abonnes integer NOT NULL CHECK (abonnes >= 0), releve_le timestamptz NOT NULL DEFAULT now(), created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.abonnes_instagram TO service_role;
ALTER TABLE public.abonnes_instagram ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No client access" ON public.abonnes_instagram FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
CREATE INDEX abonnes_instagram_releve_idx ON public.abonnes_instagram (releve_le DESC);