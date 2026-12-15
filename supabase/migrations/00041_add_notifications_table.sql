
-- Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type        text NOT NULL DEFAULT 'info',   -- 'application_status' | 'bid_status' | 'info'
  title       text NOT NULL,
  message     text NOT NULL DEFAULT '',
  link        text,                            -- optional deep-link (e.g. /applications)
  read        boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id     ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read        ON public.notifications(user_id, read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at  ON public.notifications(created_at DESC);

-- RLS
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own notifications"
  ON public.notifications FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE
  USING (user_id = auth.uid());

-- Allow the trigger function (runs as SECURITY DEFINER) to insert
CREATE POLICY "Service inserts notifications"
  ON public.notifications FOR INSERT
  WITH CHECK (true);

-- ── Trigger: application status change → notify applicant ──────────────
CREATE OR REPLACE FUNCTION public.notify_on_application_status_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_title   text;
  v_message text;
  v_type    text := 'application_status';
  v_job_title text;
BEGIN
  -- Only fire when status actually changes
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;

  -- Fetch job title for a richer message
  SELECT title INTO v_job_title FROM public.jobs WHERE id = NEW.job_id;
  v_job_title := COALESCE(v_job_title, 'a job');

  CASE NEW.status
    WHEN 'reviewed' THEN
      v_title   := 'Application Under Review';
      v_message := 'Your application for "' || v_job_title || '" is being reviewed by the employer.';
    WHEN 'shortlisted' THEN
      v_title   := 'You''ve Been Shortlisted! 🎉';
      v_message := 'Great news — you''ve been shortlisted for "' || v_job_title || '". Expect to hear from the employer soon.';
    WHEN 'rejected' THEN
      v_title   := 'Application Update';
      v_message := 'Thank you for applying to "' || v_job_title || '". Unfortunately you were not selected this time. Keep going!';
    WHEN 'withdrawn' THEN
      RETURN NEW; -- no notification for self-withdrawal
    ELSE
      v_title   := 'Application Status Updated';
      v_message := 'Your application for "' || v_job_title || '" status changed to: ' || NEW.status || '.';
  END CASE;

  INSERT INTO public.notifications(user_id, type, title, message, link)
  VALUES (NEW.applicant_id, v_type, v_title, v_message, '/applications');

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_application_status ON public.applications;
CREATE TRIGGER trg_notify_application_status
  AFTER UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_application_status_change();

-- ── Trigger: bid status change → notify freelancer ─────────────────────
CREATE OR REPLACE FUNCTION public.notify_on_bid_status_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_title   text;
  v_message text;
  v_project_title text;
BEGIN
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;

  SELECT title INTO v_project_title FROM public.freelance_projects WHERE id = NEW.project_id;
  v_project_title := COALESCE(v_project_title, 'a project');

  CASE NEW.status
    WHEN 'awarded' THEN
      v_title   := 'Bid Awarded! 🏆';
      v_message := 'Congratulations! Your bid on "' || v_project_title || '" has been awarded. Check the project for next steps.';
    WHEN 'rejected' THEN
      v_title   := 'Bid Not Selected';
      v_message := 'Your bid on "' || v_project_title || '" was not selected this time. Keep bidding!';
    ELSE
      RETURN NEW;
  END CASE;

  INSERT INTO public.notifications(user_id, type, title, message, link)
  VALUES (NEW.freelancer_id, 'bid_status', v_title, v_message, '/my-bids');

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_notify_bid_status ON public.freelance_bids;
CREATE TRIGGER trg_notify_bid_status
  AFTER UPDATE ON public.freelance_bids
  FOR EACH ROW EXECUTE FUNCTION public.notify_on_bid_status_change();
