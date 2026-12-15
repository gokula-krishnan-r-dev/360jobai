DO $$
DECLARE
  v_seeker_id UUID;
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

  IF v_seeker_id IS NOT NULL THEN
    INSERT INTO public.withdrawal_requests (
      user_id,
      amount,
      method,
      upi_id,
      status
    ) VALUES (
      v_seeker_id,
      50.00,
      'upi',
      'test@upi',
      'pending'
    );
  END IF;
END $$;