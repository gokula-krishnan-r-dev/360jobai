DO $$ 
DECLARE
  v_seeker_id UUID;
  v_task_id UUID;
BEGIN
  -- Get the demo seeker id
  SELECT id INTO v_seeker_id FROM auth.users 
  WHERE email = 'jobseeker@demo.com' OR email = 'seeker@demo.com'
  LIMIT 1;

  IF v_seeker_id IS NULL THEN
    SELECT id INTO v_seeker_id FROM public.profiles 
    WHERE role::text = 'job_seeker' OR role::text = 'seeker'
    LIMIT 1;
  END IF;

  -- Get another active task
  SELECT id INTO v_task_id FROM public.micro_tasks 
  WHERE status = 'active'
  ORDER BY created_at DESC
  LIMIT 1 OFFSET 1;

  IF v_seeker_id IS NOT NULL AND v_task_id IS NOT NULL THEN
    -- Check if it already exists to prevent unique constraint violation
    IF NOT EXISTS (
        SELECT 1 FROM public.micro_task_submissions 
        WHERE task_id = v_task_id AND seeker_id = v_seeker_id
    ) THEN
        INSERT INTO public.micro_task_submissions (
          task_id, seeker_id, extracted_data, ai_score, status
        ) VALUES (
          v_task_id,
          v_seeker_id,
          'Test auto approval with score 92',
          92.0,
          'pending_review'
        );
    END IF;
  END IF;
END $$;