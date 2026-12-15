
-- ── Anti-cheat: Block self-bidding ─────────────────────────────────────────
-- Prevent a project owner from bidding on their own project
CREATE OR REPLACE FUNCTION prevent_self_bid()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_owner_id uuid;
BEGIN
  SELECT user_id INTO v_owner_id
  FROM freelance_projects
  WHERE id = NEW.project_id;

  IF v_owner_id = auth.uid() THEN
    RAISE EXCEPTION 'SELF_BID: You cannot bid on your own project.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_self_bid ON freelance_bids;
CREATE TRIGGER trg_prevent_self_bid
  BEFORE INSERT ON freelance_bids
  FOR EACH ROW EXECUTE FUNCTION prevent_self_bid();

-- ── Anti-cheat: Daily bid rate limit ───────────────────────────────────────
-- Limit free users to 5 bids per day (subscribers get unlimited)
CREATE OR REPLACE FUNCTION enforce_bid_rate_limit()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_count      int;
  v_has_sub    boolean;
  v_limit      int := 5;
BEGIN
  -- Check if user has an active paid subscription
  SELECT EXISTS (
    SELECT 1 FROM subscriptions
    WHERE user_id = auth.uid()
      AND status = 'active'
      AND current_period_end > now()
  ) INTO v_has_sub;

  IF v_has_sub THEN
    RETURN NEW; -- Subscribers bypass rate limit
  END IF;

  -- Count bids placed today
  SELECT COUNT(*) INTO v_count
  FROM freelance_bids
  WHERE freelancer_id = auth.uid()
    AND created_at >= date_trunc('day', now());

  IF v_count >= v_limit THEN
    RAISE EXCEPTION 'RATE_LIMIT: Daily bid limit reached (% bids). Upgrade to Pro for unlimited bids.', v_limit;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bid_rate_limit ON freelance_bids;
CREATE TRIGGER trg_bid_rate_limit
  BEFORE INSERT ON freelance_bids
  FOR EACH ROW EXECUTE FUNCTION enforce_bid_rate_limit();

-- ── Anti-cheat: Prevent duplicate bids ─────────────────────────────────────
-- One bid per freelancer per project (enforced at DB level)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE tablename = 'freelance_bids'
      AND indexname = 'uq_freelance_bids_freelancer_project'
  ) THEN
    CREATE UNIQUE INDEX uq_freelance_bids_freelancer_project
      ON freelance_bids (freelancer_id, project_id);
  END IF;
END$$;

-- ── Anti-cheat: Minimum bid amount guard ───────────────────────────────────
-- Block zero or negative bids
ALTER TABLE freelance_bids
  DROP CONSTRAINT IF EXISTS chk_bid_positive_price;
ALTER TABLE freelance_bids
  ADD CONSTRAINT chk_bid_positive_price CHECK (proposed_price > 0);

-- ── Anti-cheat: Minimum delivery days guard ────────────────────────────────
ALTER TABLE freelance_bids
  DROP CONSTRAINT IF EXISTS chk_bid_positive_days;
ALTER TABLE freelance_bids
  ADD CONSTRAINT chk_bid_positive_days CHECK (delivery_days > 0);
