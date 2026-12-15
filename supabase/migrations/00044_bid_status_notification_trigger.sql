
-- ─────────────────────────────────────────────────────────────────────────────
-- Trigger: push a notification row whenever a freelance bid status changes
-- to 'awarded' or 'rejected'.  The Supabase realtime subscription in
-- useNotifications.ts picks up the INSERT and surfaces it as an in-app
-- push notification + toast.
-- ─────────────────────────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION notify_bid_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_project_title TEXT;
  v_link          TEXT;
BEGIN
  -- Only fire when status changes to 'awarded' or 'rejected'
  IF NEW.status NOT IN ('awarded', 'rejected') THEN
    RETURN NEW;
  END IF;
  IF OLD.status = NEW.status THEN
    RETURN NEW;   -- no actual change
  END IF;

  -- Fetch project title for the notification message
  SELECT title INTO v_project_title
  FROM   freelance_projects
  WHERE  id = NEW.project_id;

  v_link := '/bidding/' || NEW.project_id::text;

  IF NEW.status = 'awarded' THEN
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      NEW.freelancer_id,
      'bid_status',
      '🎉 Your bid was awarded!',
      'Congratulations! You won the project: ' || COALESCE(v_project_title, 'a freelance project') || '. Check it out now.',
      v_link
    );
  ELSIF NEW.status = 'rejected' THEN
    INSERT INTO notifications (user_id, type, title, message, link)
    VALUES (
      NEW.freelancer_id,
      'bid_status',
      'Bid update',
      'Your bid on "' || COALESCE(v_project_title, 'a freelance project') || '" was not selected this time. Keep bidding!',
      v_link
    );
  END IF;

  RETURN NEW;
END;
$$;

-- Drop old version if it exists, then recreate
DROP TRIGGER IF EXISTS trg_bid_status_notify ON freelance_bids;

CREATE TRIGGER trg_bid_status_notify
AFTER UPDATE OF status ON freelance_bids
FOR EACH ROW
EXECUTE FUNCTION notify_bid_status_change();
