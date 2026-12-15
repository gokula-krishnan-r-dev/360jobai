-- Drop old trigger and function
DROP TRIGGER IF EXISTS check_auto_approve ON public.micro_task_submissions;
DROP FUNCTION IF EXISTS public.auto_approve_micro_task();

-- Function to check AI score, auto-approve, and handle payout
CREATE OR REPLACE FUNCTION public.process_micro_task_submission()
RETURNS TRIGGER AS $$
DECLARE
  v_task public.micro_tasks%ROWTYPE;
  v_reward NUMERIC(10,2);
  v_employer_id UUID;
  v_seeker_id UUID;
  v_seeker_balance NUMERIC(10,2);
BEGIN
  -- Get task details
  SELECT * INTO v_task FROM public.micro_tasks WHERE id = NEW.task_id;
  v_reward := v_task.reward_amount;
  v_employer_id := v_task.employer_id;
  v_seeker_id := NEW.seeker_id;

  -- 1. AI Auto-Approval Logic (only if pending)
  IF (TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.status = 'pending_review')) 
     AND NEW.status = 'pending_review' 
     AND NEW.ai_score >= 90 THEN
    NEW.status := 'approved';
  END IF;

  -- 2. Payout Logic (only triggers when status transitions to 'approved')
  IF TG_OP = 'UPDATE' AND OLD.status != 'approved' AND NEW.status = 'approved' THEN
    -- In a real app we'd deduct from employer, but for now we just add to seeker
    
    -- Ensure seeker has a wallet
    INSERT INTO public.wallets (user_id, balance, total_earned) 
    VALUES (v_seeker_id, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    -- Update seeker wallet
    UPDATE public.wallets 
    SET balance = balance + v_reward,
        total_earned = total_earned + v_reward,
        updated_at = NOW()
    WHERE user_id = v_seeker_id
    RETURNING balance INTO v_seeker_balance;

    -- Record transaction
    INSERT INTO public.wallet_transactions (
      user_id, 
      type, 
      amount, 
      balance_after, 
      source_type, 
      source_id, 
      description
    ) VALUES (
      v_seeker_id,
      'credit',
      v_reward,
      v_seeker_balance,
      'micro_task',
      NEW.id,
      'Payment for completing Micro Task: ' || v_task.title
    );
  END IF;
  
  -- Also handle insertions that are immediately approved (auto-approval on insert)
  IF TG_OP = 'INSERT' AND NEW.status = 'approved' THEN
     -- Ensure seeker has a wallet
    INSERT INTO public.wallets (user_id, balance, total_earned) 
    VALUES (v_seeker_id, 0, 0)
    ON CONFLICT (user_id) DO NOTHING;

    -- Update seeker wallet
    UPDATE public.wallets 
    SET balance = balance + v_reward,
        total_earned = total_earned + v_reward,
        updated_at = NOW()
    WHERE user_id = v_seeker_id
    RETURNING balance INTO v_seeker_balance;

    -- Record transaction
    INSERT INTO public.wallet_transactions (
      user_id, 
      type, 
      amount, 
      balance_after, 
      source_type, 
      source_id, 
      description
    ) VALUES (
      v_seeker_id,
      'credit',
      v_reward,
      v_seeker_balance,
      'micro_task',
      NEW.id,
      'Payment for completing Micro Task: ' || v_task.title
    );
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to run before insert or update on submissions
CREATE TRIGGER check_auto_approve_and_payout
  BEFORE INSERT OR UPDATE
  ON public.micro_task_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.process_micro_task_submission();