-- Seed sample active micro tasks for demo purposes
DO $$ 
DECLARE
  v_employer_id UUID;
BEGIN
  -- Get the demo employer id
  SELECT id INTO v_employer_id FROM auth.users 
  WHERE email = 'employer@demo.com' OR email = 'demoadmin@360jobai.com' 
  LIMIT 1;

  IF v_employer_id IS NULL THEN
    -- Fallback: just get any employer profile user
    SELECT id INTO v_employer_id FROM public.profiles 
    WHERE role = 'employer' 
    LIMIT 1;
  END IF;

  IF v_employer_id IS NOT NULL THEN
    INSERT INTO public.micro_tasks (
      id, employer_id, title, description, category, difficulty, 
      reward_amount, max_participants, deadline, estimated_time, instructions, status
    ) VALUES 
    (
      'a1b2c3d4-e5f6-4a5b-8c7d-9e0f1a2b3c4d',
      v_employer_id,
      'Data Entry - Retail Receipts',
      'We need you to extract the date, total amount, and vendor name from 5 retail receipts.',
      'Data Entry',
      'Easy',
      50,
      100,
      NOW() + INTERVAL '30 days',
      '10 mins',
      '["Review the provided receipt images", "Extract Vendor Name, Date, and Total Amount", "Enter them in the submission box comma separated"]'::jsonb,
      'active'
    ),
    (
      'b2c3d4e5-f6a7-5b6c-9d8e-0f1a2b3c4d5e',
      v_employer_id,
      'Website Checkout Flow Testing',
      'Go to our demo website and test the checkout flow using a dummy card. Record a screen video.',
      'Website Testing',
      'Medium',
      300,
      50,
      NOW() + INTERVAL '15 days',
      '20 mins',
      '["Go to demo-store.com", "Add any 2 items to cart", "Proceed to checkout", "Use card 4242... to test", "Upload the screen recording as proof"]'::jsonb,
      'active'
    ),
    (
      'c3d4e5f6-a7b8-6c7d-0e1f-1a2b3c4d5e6f',
      v_employer_id,
      'Translate Menu to Hindi',
      'Translate a 1-page restaurant menu from English to Hindi.',
      'Translation',
      'Hard',
      200,
      5,
      NOW() + INTERVAL '5 days',
      '30 mins',
      '["Download the PDF menu", "Translate item names and descriptions", "Submit as a text file or paste directly"]'::jsonb,
      'active'
    );
  END IF;
END $$;