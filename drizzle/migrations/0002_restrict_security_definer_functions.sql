ALTER FUNCTION public.sync_notifications() SECURITY INVOKER;
REVOKE ALL ON FUNCTION public.sync_notifications() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_notifications() TO authenticated, service_role;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;