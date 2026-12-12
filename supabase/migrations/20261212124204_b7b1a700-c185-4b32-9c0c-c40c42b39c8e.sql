REVOKE ALL ON FUNCTION public.grant_owner_admin() FROM PUBLIC, anon, authenticated, service_role;
DROP POLICY "Users read own roles" ON public.user_roles;
CREATE POLICY "Users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));