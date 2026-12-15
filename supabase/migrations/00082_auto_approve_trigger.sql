-- Function to check AI score and auto-approve
CREATE OR REPLACE FUNCTION public.auto_approve_micro_task()
RETURNS TRIGGER AS $$
BEGIN
  -- If AI score is 90 or above, automatically approve it
  IF NEW.ai_score >= 90 AND NEW.status = 'pending_review' THEN
    NEW.status := 'approved';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to run before insert or update on submissions
DROP TRIGGER IF EXISTS check_auto_approve ON public.micro_task_submissions;
CREATE TRIGGER check_auto_approve
  BEFORE INSERT OR UPDATE
  ON public.micro_task_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_approve_micro_task();