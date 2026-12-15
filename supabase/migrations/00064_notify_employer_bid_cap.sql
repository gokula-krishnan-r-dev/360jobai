-- ─────────────────────────────────────────────────────────────────────────────
-- Trigger: notify employer when bid milestones are hit (10, 15, 20 bids).
-- Fires on every new bid INSERT. Counts current bids for the project and
-- inserts a notification for the project owner at each threshold, exactly once.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION notify_employer_bid_milestone()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bid_count      integer;
  v_project_title  text;
  v_employer_id    uuid;
  v_link           text;
  v_title          text;
  v_message        text;
  v_already_sent   boolean;
BEGIN
  -- Count bids for this project (including the new one)
  SELECT COUNT(*) INTO v_bid_count
  FROM   freelance_bids
  WHERE  project_id = NEW.project_id;

  -- Only act at milestone thresholds
  IF v_bid_count NOT IN (10, 15, 20) THEN
    RETURN NEW;
  END IF;

  -- Fetch project info
  SELECT title, client_id
  INTO   v_project_title, v_employer_id
  FROM   freelance_projects
  WHERE  id = NEW.project_id;

  IF v_employer_id IS NULL THEN
    RETURN NEW;
  END IF;

  v_link := '/bidding/' || NEW.project_id::text;

  -- De-duplicate: skip if we already sent this exact milestone notification
  SELECT EXISTS (
    SELECT 1 FROM notifications
    WHERE  user_id = v_employer_id
      AND  type    = 'bid_status'
      AND  link    = v_link
      AND  message LIKE '%' || v_bid_count::text || ' bid%'
  ) INTO v_already_sent;

  IF v_already_sent THEN
    RETURN NEW;
  END IF;

  -- Build message per milestone
  IF v_bid_count = 20 THEN
    v_title   := '🚀 Bid limit reached!';
    v_message := 'Your project "' || COALESCE(v_project_title, 'Untitled') || '" has received all ' || v_bid_count || ' bids. Review proposals and award a winner now.';
  ELSIF v_bid_count = 15 THEN
    v_title   := '⚡ 15 bids and counting!';
    v_message := '"' || COALESCE(v_project_title, 'Your project') || '" has 15 bids — only 5 slots remaining. Start shortlisting before it fills up.';
  ELSE
    v_title   := '🎯 10 bids received!';
    v_message := '"' || COALESCE(v_project_title, 'Your project') || '" has 10 bids. Good momentum — review proposals anytime.';
  END IF;

  INSERT INTO notifications (user_id, type, title, message, link)
  VALUES (v_employer_id, 'bid_status', v_title, v_message, v_link);

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_employer_bid_milestone ON freelance_bids;

CREATE TRIGGER trg_notify_employer_bid_milestone
AFTER INSERT ON freelance_bids
FOR EACH ROW
EXECUTE FUNCTION notify_employer_bid_milestone();