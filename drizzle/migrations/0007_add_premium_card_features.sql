ALTER TABLE public.cards
  ADD COLUMN photo_layout TEXT NOT NULL DEFAULT 'none',
  ADD COLUMN decorative_elements TEXT[] NOT NULL DEFAULT '{}';

ALTER TABLE public.cards
  ADD CONSTRAINT cards_photo_layout_allowed
    CHECK (photo_layout IN ('none', 'single', 'duo', 'trio', 'grid')),
  ADD CONSTRAINT cards_decorative_elements_allowed
    CHECK (decorative_elements <@ ARRAY['sparkles', 'hearts', 'leaves', 'stars', 'confetti', 'ornaments']::TEXT[]),
  ADD CONSTRAINT cards_decorative_elements_limit
    CHECK (cardinality(decorative_elements) <= 3);

ALTER TABLE public.cards
  ADD CONSTRAINT cards_id_user_id_unique UNIQUE (id, user_id);

CREATE TABLE public.card_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  card_id UUID NOT NULL,
  storage_path TEXT NOT NULL,
  position SMALLINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT card_photos_card_owner_fkey
    FOREIGN KEY (card_id, user_id)
    REFERENCES public.cards (id, user_id)
    ON DELETE CASCADE,
  CONSTRAINT card_photos_path_length CHECK (char_length(storage_path) BETWEEN 1 AND 500),
  CONSTRAINT card_photos_position_range CHECK (position BETWEEN 0 AND 3),
  CONSTRAINT card_photos_card_position_unique UNIQUE (card_id, position),
  CONSTRAINT card_photos_storage_path_unique UNIQUE (storage_path)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.card_photos TO authenticated;
GRANT ALL ON public.card_photos TO service_role;

ALTER TABLE public.card_photos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own card photos"
  ON public.card_photos
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX card_photos_user_idx ON public.card_photos (user_id);
CREATE INDEX card_photos_card_idx ON public.card_photos (card_id, position);

CREATE OR REPLACE FUNCTION public.can_use_feature(feature_key TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT CASE
    WHEN feature_key IN ('dates', 'reminders', 'messages', 'basic_cards', 'card_sharing') THEN TRUE
    WHEN feature_key IN (
      'unlimited_people', 'memories', 'premium_templates', 'custom_colors',
      'premium_frames', 'card_photos', 'multiple_card_photos',
      'decorative_elements', 'full_message_history', 'gift_suggestions',
      'memory_context_ai', 'priority_support'
    ) THEN public.current_user_plan() = 'premium'
    ELSE FALSE
  END;
$$;

REVOKE ALL ON FUNCTION public.can_use_feature(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.can_use_feature(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.can_use_feature(TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.enforce_card_premium_features()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  owner_plan TEXT;
  uses_premium_theme BOOLEAN;
  changes_custom_color BOOLEAN;
  uses_premium_template BOOLEAN;
  changes_decorations BOOLEAN;
  changes_photo_layout BOOLEAN;
BEGIN
  SELECT COALESCE(p.plan, 'free') INTO owner_plan
  FROM public.profiles p
  WHERE p.id = NEW.user_id;

  owner_plan := COALESCE(owner_plan, 'free');
  IF owner_plan = 'premium' THEN RETURN NEW; END IF;

  uses_premium_theme := NEW.theme IN ('ameixa', 'salvia', 'ceu', 'vinho', 'perola');
  changes_custom_color := NEW.custom_color IS NOT NULL
    AND (TG_OP = 'INSERT' OR NEW.custom_color IS DISTINCT FROM OLD.custom_color);
  uses_premium_template := COALESCE(NEW.template_id, '') IN (
    'premium-photo-story', 'premium-celebration', 'premium-botanical-letter', 'premium-timeless'
  );
  changes_decorations := cardinality(NEW.decorative_elements) > 0
    AND (TG_OP = 'INSERT' OR NEW.decorative_elements IS DISTINCT FROM OLD.decorative_elements);
  changes_photo_layout := NEW.photo_layout <> 'none'
    AND (TG_OP = 'INSERT' OR NEW.photo_layout IS DISTINCT FROM OLD.photo_layout);

  IF uses_premium_theme OR changes_custom_color OR uses_premium_template OR changes_decorations OR changes_photo_layout THEN
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Esse recurso faz parte do Lembre-me Premium.';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_card_premium_features() FROM PUBLIC;

CREATE TRIGGER cards_premium_features
  BEFORE INSERT OR UPDATE ON public.cards
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_card_premium_features();

CREATE OR REPLACE FUNCTION public.enforce_card_photo_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  owner_plan TEXT;
  photo_count INTEGER;
BEGIN
  SELECT COALESCE(p.plan, 'free') INTO owner_plan
  FROM public.profiles p
  WHERE p.id = NEW.user_id;

  IF COALESCE(owner_plan, 'free') <> 'premium' THEN
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Fotos nos cartões fazem parte do Lembre-me Premium.';
  END IF;

  SELECT count(*) INTO photo_count
  FROM public.card_photos cp
  WHERE cp.card_id = NEW.card_id
    AND cp.id <> NEW.id;

  IF photo_count >= 4 THEN
    RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'Cada cartão pode ter até 4 fotos.';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_card_photo_access() FROM PUBLIC;

CREATE TRIGGER card_photos_premium_access
  BEFORE INSERT OR UPDATE ON public.card_photos
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_card_photo_access();

CREATE POLICY "card photos storage select own"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'card-photos' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "card photos storage insert premium"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'card-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND public.can_use_feature('card_photos')
  );

CREATE POLICY "card photos storage update premium"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'card-photos' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (
    bucket_id = 'card-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
    AND public.can_use_feature('card_photos')
  );

CREATE POLICY "card photos storage delete own"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'card-photos' AND (storage.foldername(name))[1] = auth.uid()::text);