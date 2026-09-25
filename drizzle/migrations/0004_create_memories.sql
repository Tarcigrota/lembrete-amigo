ALTER TABLE public.people
  ADD CONSTRAINT people_id_user_id_unique UNIQUE (id, user_id);

CREATE TABLE public.memories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  person_id UUID NOT NULL,
  photo TEXT,
  title TEXT NOT NULL,
  date DATE NOT NULL,
  location TEXT,
  event TEXT,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT memories_person_owner_fkey
    FOREIGN KEY (person_id, user_id)
    REFERENCES public.people (id, user_id)
    ON DELETE CASCADE,
  CONSTRAINT memories_title_length CHECK (char_length(title) BETWEEN 1 AND 120),
  CONSTRAINT memories_photo_length CHECK (photo IS NULL OR char_length(photo) <= 500),
  CONSTRAINT memories_location_length CHECK (location IS NULL OR char_length(location) <= 160),
  CONSTRAINT memories_event_length CHECK (event IS NULL OR char_length(event) <= 80),
  CONSTRAINT memories_caption_length CHECK (caption IS NULL OR char_length(caption) <= 2000)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.memories TO authenticated;
GRANT ALL ON public.memories TO service_role;

ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own memories"
  ON public.memories
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER memories_updated_at
  BEFORE UPDATE ON public.memories
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX memories_user_idx ON public.memories (user_id);
CREATE INDEX memories_person_idx ON public.memories (person_id);
CREATE INDEX memories_person_date_idx ON public.memories (person_id, date DESC);

CREATE POLICY "memory photos select own"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'memory-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "memory photos insert own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'memory-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "memory photos update own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'memory-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'memory-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "memory photos delete own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'memory-photos'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );