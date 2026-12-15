DO $$
DECLARE
  v_emp_id uuid;
BEGIN
  -- Get some employer
  SELECT id INTO v_emp_id FROM profiles WHERE role = 'employer' LIMIT 1;
  
  -- If we don't have an employer, let's skip
  IF v_emp_id IS NULL THEN
    RETURN;
  END IF;

  -- Generate 5000 rows
  INSERT INTO micro_tasks (employer_id, title, description, category, reward_amount, estimated_minutes, participants_needed, deadline, status)
  SELECT 
    v_emp_id,
    'Task ' || i || ': App Testing & Feedback',
    'Test our new flow ' || i || ' for 5 minutes and provide brief feedback.',
    CASE WHEN i % 5 = 0 THEN 'App Testing'
         WHEN i % 5 = 1 THEN 'Data Entry'
         WHEN i % 5 = 2 THEN 'Voice Notes'
         WHEN i % 5 = 3 THEN 'Photo Edit'
         ELSE 'Field Work'
    END,
    50 + (i % 10) * 10,
    5 + (i % 5) * 5,
    50,
    NOW() + INTERVAL '7 days',
    'active'
  FROM generate_series(1, 5000) AS i
  ON CONFLICT DO NOTHING;
END $$;
