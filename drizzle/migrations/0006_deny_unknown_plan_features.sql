CREATE OR REPLACE FUNCTION public.can_use_feature(feature_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT CASE
    WHEN feature_key IN (
      'dates',
      'reminders',
      'messages',
      'basic_cards',
      'card_sharing'
    ) THEN TRUE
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
    ELSE FALSE
  END;
$$;

REVOKE ALL ON FUNCTION public.can_use_feature(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_use_feature(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_use_feature(TEXT) TO service_role;