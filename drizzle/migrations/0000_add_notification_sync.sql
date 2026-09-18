-- Evita notificações duplicadas para a mesma data/ocorrência
CREATE UNIQUE INDEX IF NOT EXISTS notifications_unique_occurrence
  ON public.notifications (user_id, date_id, remind_at)
  WHERE date_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.sync_notifications()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  inserted integer := 0;
BEGIN
  IF uid IS NULL THEN
    RETURN 0;
  END IF;

  WITH cand AS (
    SELECT
      d.id AS date_id,
      d.person_id,
      d.title,
      d.date_type,
      d.event_date,
      d.reminder_days_before,
      CASE
        WHEN NOT d.repeats_yearly THEN d.event_date
        WHEN (d.event_date + make_interval(years => (EXTRACT(YEAR FROM CURRENT_DATE)::int - EXTRACT(YEAR FROM d.event_date)::int)))::date < CURRENT_DATE
          THEN (d.event_date + make_interval(years => (EXTRACT(YEAR FROM CURRENT_DATE)::int - EXTRACT(YEAR FROM d.event_date)::int + 1)))::date
        ELSE (d.event_date + make_interval(years => (EXTRACT(YEAR FROM CURRENT_DATE)::int - EXTRACT(YEAR FROM d.event_date)::int)))::date
      END AS occurrence
    FROM public.important_dates d
    WHERE d.user_id = uid
  ), win AS (
    SELECT
      c.*,
      (c.occurrence - CURRENT_DATE) AS days_left,
      CASE c.date_type
        WHEN 'aniversario' THEN '🎂'
        WHEN 'casamento' THEN '💍'
        WHEN 'namoro' THEN '💗'
        WHEN 'formatura' THEN '🎓'
        WHEN 'trabalho' THEN '💼'
        ELSE '✨'
      END AS emoji,
      COALESCE(p.nickname, p.name) AS person_label
    FROM cand c
    LEFT JOIN public.people p ON p.id = c.person_id
    WHERE (c.occurrence - CURRENT_DATE) >= 0
      AND (c.occurrence - CURRENT_DATE) <= COALESCE(c.reminder_days_before, 7)
      AND (
        (c.occurrence - CURRENT_DATE) IN (0, 1, 3, 7)
        OR (c.occurrence - CURRENT_DATE) = COALESCE(c.reminder_days_before, 7)
      )
  ), ins AS (
    INSERT INTO public.notifications (user_id, person_id, date_id, title, description, remind_at)
    SELECT
      uid,
      w.person_id,
      w.date_id,
      CASE
        WHEN w.days_left = 0 THEN w.emoji || ' Hoje é ' || w.title ||
          COALESCE(' de ' || w.person_label, '') || '! Que tal mandar uma mensagem especial?'
        WHEN w.days_left = 1 THEN w.emoji || ' ' || w.title ||
          COALESCE(' de ' || w.person_label, '') || ' é amanhã!'
        ELSE w.emoji || ' ' || w.title || COALESCE(' de ' || w.person_label, '') ||
          ' é daqui a ' || w.days_left || ' dias.'
      END,
      COALESCE(w.person_label || ' · ', '') ||
        to_char(w.occurrence, 'DD/MM/YYYY'),
      CURRENT_DATE
    FROM win w
    ON CONFLICT DO NOTHING
    RETURNING 1
  )
  SELECT count(*)::int INTO inserted FROM ins;

  RETURN inserted;
END;
$$;

REVOKE ALL ON FUNCTION public.sync_notifications() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.sync_notifications() FROM anon;
GRANT EXECUTE ON FUNCTION public.sync_notifications() TO authenticated;