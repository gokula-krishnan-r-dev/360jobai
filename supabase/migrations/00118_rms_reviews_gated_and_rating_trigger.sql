
-- ══════════════════════════════════════════════════════════════════════════════
-- 1. SECURITY DEFINER helper: verify caller has a completed booking for a skill
--    Returns the booking row if eligible, NULL if not.
-- ══════════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.get_completed_booking_for_review(p_skill_id uuid)
RETURNS TABLE (booking_id uuid, already_reviewed boolean)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    b.id AS booking_id,
    (b.review_id IS NOT NULL) AS already_reviewed
  FROM rms_bookings b
  WHERE b.skill_id     = p_skill_id
    AND b.customer_id  = auth.uid()
    AND b.status       = 'completed'
  ORDER BY b.completed_at DESC NULLS LAST
  LIMIT 1;
END;
$$;

-- ══════════════════════════════════════════════════════════════════════════════
-- 2. SECURITY DEFINER helper used by RLS INSERT policy
--    Returns TRUE only when the inserting user has a completed, un-reviewed
--    booking for the skill being reviewed.
-- ══════════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.can_review_skill(p_skill_id uuid, p_booking_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*) INTO v_count
  FROM rms_bookings b
  WHERE b.id          = p_booking_id
    AND b.skill_id    = p_skill_id
    AND b.customer_id = auth.uid()
    AND b.status      = 'completed'
    AND b.review_id   IS NULL;
  RETURN v_count > 0;
END;
$$;

-- ══════════════════════════════════════════════════════════════════════════════
-- 3. Replace the bare INSERT policy with one that enforces completed-booking gate
-- ══════════════════════════════════════════════════════════════════════════════
DROP POLICY IF EXISTS rms_rev_insert ON public.rms_reviews;

CREATE POLICY rms_rev_insert ON public.rms_reviews
  FOR INSERT
  WITH CHECK (
    customer_id = auth.uid()
    AND can_review_skill(skill_id, booking_id)
  );

-- ══════════════════════════════════════════════════════════════════════════════
-- 4. Trigger: keep avg_rating + total_reviews on rms_skills in sync automatically
-- ══════════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.sync_skill_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_skill_id uuid;
  v_avg      numeric;
  v_total    integer;
BEGIN
  -- Determine which skill_id was affected
  v_skill_id := CASE TG_OP WHEN 'DELETE' THEN OLD.skill_id ELSE NEW.skill_id END;

  SELECT
    COALESCE(ROUND(AVG(rating)::numeric, 1), 0),
    COUNT(*)
  INTO v_avg, v_total
  FROM rms_reviews
  WHERE skill_id = v_skill_id;

  UPDATE rms_skills
  SET
    avg_rating    = v_avg,
    total_reviews = v_total,
    updated_at    = now()
  WHERE id = v_skill_id;

  RETURN NULL; -- AFTER trigger, return value ignored
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_skill_rating ON public.rms_reviews;
CREATE TRIGGER trg_sync_skill_rating
  AFTER INSERT OR UPDATE OR DELETE ON public.rms_reviews
  FOR EACH ROW EXECUTE FUNCTION public.sync_skill_rating();

-- ══════════════════════════════════════════════════════════════════════════════
-- 5. Trigger: stamp rms_bookings.review_id after a review is inserted
--    so the "already reviewed" CTA disappears without a round-trip
-- ══════════════════════════════════════════════════════════════════════════════
CREATE OR REPLACE FUNCTION public.stamp_booking_review_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE rms_bookings
  SET review_id  = NEW.id,
      updated_at = now()
  WHERE id = NEW.booking_id
    AND review_id IS NULL;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_stamp_booking_review_id ON public.rms_reviews;
CREATE TRIGGER trg_stamp_booking_review_id
  AFTER INSERT ON public.rms_reviews
  FOR EACH ROW EXECUTE FUNCTION public.stamp_booking_review_id();

-- Grant execute on RPC helpers to authenticated + anon (needed for RLS evaluation)
GRANT EXECUTE ON FUNCTION public.can_review_skill(uuid, uuid)        TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.get_completed_booking_for_review(uuid) TO authenticated, anon;
