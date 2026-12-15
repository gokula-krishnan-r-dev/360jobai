-- Create a function to auto-approve old pending submissions
CREATE OR REPLACE FUNCTION auto_approve_stale_micro_tasks()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_updated_count integer := 0;
  v_rec record;
BEGIN
  -- Approve submissions pending for > 48 hours
  FOR v_rec IN 
    SELECT s.id, s.worker_id, s.task_id, t.reward_amount
    FROM micro_task_submissions s
    JOIN micro_tasks t ON s.task_id = t.id
    WHERE s.status = 'pending' 
      AND s.updated_at < NOW() - INTERVAL '48 hours'
  LOOP
    UPDATE micro_task_submissions 
    SET status = 'approved',
        feedback = 'Auto-approved by system (48h timeout without employer review)',
        updated_at = NOW()
    WHERE id = v_rec.id;
    
    UPDATE micro_tasks
    SET participants_completed = LEAST(participants_completed + 1, participants_needed)
    WHERE id = v_rec.task_id;
    
    -- Wallet credit is handled by the existing auto_approve_funds_transfer trigger 
    -- if it exists on the table, or other triggers handling the 'approved' state transition.
    
    v_updated_count := v_updated_count + 1;
  END LOOP;
  
  RETURN v_updated_count;
END;
$$;

-- Note: In a real Supabase environment with pg_cron extension enabled, we would do:
-- SELECT cron.schedule('auto-approve-micro-tasks', '0 * * * *', $$ SELECT public.auto_approve_stale_micro_tasks(); $$);
