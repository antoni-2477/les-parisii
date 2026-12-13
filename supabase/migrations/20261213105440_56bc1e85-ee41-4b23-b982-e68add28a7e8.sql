CREATE POLICY "No client access" ON public.objectifs_reglages FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "No client access" ON public.indicateurs_hebdo FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY "No client access" ON public.tests_achat FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);