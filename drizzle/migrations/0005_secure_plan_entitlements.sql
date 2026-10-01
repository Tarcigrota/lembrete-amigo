ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_plan_allowed_values
  CHECK (plan IN ('free', 'premium'));

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (full_name, avatar_url, updated_at) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.current_user_plan()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT p.plan FROM public.profiles p WHERE p.id = auth.uid()),
    'free'
  );
$$;

REVOKE ALL ON FUNCTION public.current_user_plan() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_user_plan() TO authenticated;
GRANT EXECUTE ON FUNCTION public.current_user_plan() TO service_role;

CREATE OR REPLACE FUNCTION public.can_use_feature(feature_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT CASE
    WHEN feature_key IN (
      'unlimited_people',
      'memories',
      'premium_templates',
      'custom_colors',
      'premium_frames',
      'card_photos',
      'multiple_card_photos',
      'full_message_history',
      'gift_suggestions',
      'memory_context_ai',
      'priority_support'
    ) THEN public.current_user_plan() = 'premium'
    ELSE TRUE
  END;
$$;

REVOKE ALL ON FUNCTION public.can_use_feature(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_use_feature(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_use_feature(TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.can_create_person()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT public.current_user_plan() = 'premium'
    OR (SELECT count(*) FROM public.people WHERE user_id = auth.uid()) < 10;
$$;

REVOKE ALL ON FUNCTION public.can_create_person() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_create_person() TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_create_person() TO service_role;

CREATE OR REPLACE FUNCTION public.enforce_people_plan_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  owner_plan TEXT;
  current_count INTEGER;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext(NEW.user_id::text));

  SELECT p.plan INTO owner_plan
  FROM public.profiles p
  WHERE p.id = NEW.user_id;

  owner_plan := COALESCE(owner_plan, 'free');

  IF owner_plan = 'free' THEN
    SELECT count(*) INTO current_count
    FROM public.people
    WHERE user_id = NEW.user_id;

    IF current_count >= 10 THEN
      RAISE EXCEPTION USING
        ERRCODE = 'P0001',
        MESSAGE = 'Você chegou ao limite de 10 pessoas do plano gratuito.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_people_plan_limit() FROM PUBLIC;

CREATE TRIGGER people_plan_limit
  BEFORE INSERT ON public.people
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_people_plan_limit();