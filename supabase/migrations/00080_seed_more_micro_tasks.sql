DO $$ 
DECLARE
  v_employer_id UUID;
BEGIN
  SELECT id INTO v_employer_id FROM auth.users 
  WHERE email = 'employer@demo.com' OR email = 'demoadmin@360jobai.com' 
  LIMIT 1;

  IF v_employer_id IS NULL THEN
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
      'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
      v_employer_id,
      'AI Data Labeling - Vehicle Identification',
      'Draw bounding boxes around vehicles in 10 street images.',
      'AI Data Labeling',
      'Medium',
      150,
      200,
      NOW() + INTERVAL '10 days',
      '15 mins',
      '["Download the image set", "Use our label tool to box vehicles", "Submit the JSON file"]'::jsonb,
      'active'
    ),
    (
      'e5f6a7b8-c9d0-1e2f-3a4b-5c6d7e8f9a0b',
      v_employer_id,
      'Voice Recording - Hindi Sentences',
      'Record yourself reading 5 short Hindi sentences for AI training.',
      'Voice Recording',
      'Easy',
      100,
      500,
      NOW() + INTERVAL '20 days',
      '5 mins',
      '["Read the provided script clearly", "Ensure no background noise", "Upload the .wav or .mp3 file"]'::jsonb,
      'active'
    ),
    (
      'f6a7b8c9-d0e1-2f3a-4b5c-6d7e8f9a0b1c',
      v_employer_id,
      'App Feedback Survey',
      'Use our food delivery app for 5 minutes and complete a short feedback survey.',
      'Surveys',
      'Easy',
      80,
      300,
      NOW() + INTERVAL '5 days',
      '10 mins',
      '["Download the app", "Browse for 5 mins", "Fill out the survey form", "Submit screenshot of survey completion"]'::jsonb,
      'active'
    ),
    (
      'a7b8c9d0-e1f2-3a4b-5c6d-7e8f9a0b1c2d',
      v_employer_id,
      'Image Tagging - Fashion Items',
      'Categorize 20 images of clothing into appropriate fashion tags (e.g., Casual, Formal, Summer).',
      'Image Tagging',
      'Easy',
      120,
      150,
      NOW() + INTERVAL '12 days',
      '12 mins',
      '["Review the folder of 20 images", "Create a text file mapping Image ID to Tags", "Upload the text file"]'::jsonb,
      'active'
    ),
    (
      'b8c9d0e1-f2a3-4b5c-6d7e-8f9a0b1c2d3e',
      v_employer_id,
      'Mobile App UI Bug Hunting',
      'Find and report at least 2 UI glitches on our beta iOS app.',
      'Mobile App Testing',
      'Hard',
      400,
      30,
      NOW() + INTERVAL '7 days',
      '30 mins',
      '["Install TestFlight app", "Explore all main screens", "Document issues with screenshots and description", "Upload the bug report PDF"]'::jsonb,
      'active'
    );
  END IF;
END $$;