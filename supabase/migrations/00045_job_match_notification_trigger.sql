
-- ─────────────────────────────────────────────────────────────────────────────
-- Trigger: when a new job is inserted, find active job_alerts whose
-- keywords or category match and insert a notification for each matching user.
-- Capped at 200 users per job insertion to avoid runaway inserts.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION notify_job_match()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rec     RECORD;
  v_link    TEXT;
  v_count   INT := 0;
BEGIN
  -- Only fire for active jobs
  IF NEW.status IS DISTINCT FROM 'active' THEN
    RETURN NEW;
  END IF;

  v_link := '/jobs/' || NEW.id::text;

  FOR v_rec IN
    SELECT DISTINCT ja.user_id
    FROM   job_alerts ja
    WHERE  ja.active = TRUE
      AND  ja.user_id <> NEW.employer_id   -- don't notify the poster
      AND  (
             -- category match
             (ja.category IS NOT NULL AND ja.category = NEW.category)
             OR
             -- any keyword matches job title or description (case-insensitive)
             EXISTS (
               SELECT 1
               FROM   unnest(ja.keywords) AS kw
               WHERE  NEW.title       ILIKE '%' || kw || '%'
                  OR  NEW.description ILIKE '%' || kw || '%'
             )
           )
    LIMIT 200
  LOOP
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      v_rec.user_id,
      'job_match',
      '🔔 New job match: ' || NEW.title,
      'A new ' || COALESCE(NEW.category, 'job') || ' role in ' ||
        COALESCE(NEW.location, 'India') || ' matches your job alert. Apply now!',
      v_link
    )
    ON CONFLICT DO NOTHING;

    v_count := v_count + 1;
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_job_match_notify ON jobs;

CREATE TRIGGER trg_job_match_notify
AFTER INSERT ON jobs
FOR EACH ROW
EXECUTE FUNCTION notify_job_match();
