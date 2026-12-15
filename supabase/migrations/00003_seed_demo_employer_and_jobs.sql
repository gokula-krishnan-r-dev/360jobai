
-- Create a demo employer auth user so we have a valid employer_id FK
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  aud, role
)
VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  '00000000-0000-0000-0000-000000000000',
  'demo-employer@360jobai.com',
  crypt('DemoEmployer@360!', gen_salt('bf')),
  NOW(), NOW(), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"360JobAI Demo","role":"employer"}'::jsonb,
  'authenticated', 'authenticated'
)
ON CONFLICT (id) DO NOTHING;

-- The trigger should have created a profile row; update it to employer
UPDATE public.profiles
SET
  role        = 'employer'::user_role,
  full_name   = '360JobAI Demo',
  company_name        = '360JobAI',
  company_website     = 'https://360jobai.com',
  company_description = 'AI-powered job platform connecting top talent with leading companies worldwide.',
  location    = 'San Francisco, CA'
WHERE id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

-- Seed 12 sample jobs across categories
INSERT INTO public.jobs (employer_id, title, description, requirements, salary_min, salary_max, location, category, experience_level, status)
VALUES
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Senior Full-Stack Engineer',
    'Join our core product team to build scalable web applications used by millions. You will work on both frontend and backend systems, collaborate with product managers, and ship features end-to-end. We use React, Node.js, and PostgreSQL.',
    '5+ years of full-stack development experience, proficiency in React and Node.js, experience with PostgreSQL or similar databases, strong understanding of REST APIs.',
    120000, 160000, 'San Francisco, CA', 'Technology', 'senior', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'AI/ML Engineer',
    'Build and deploy machine learning models to power our AI job matching and career recommendation features. Work closely with data scientists and product teams to bring AI features to production.',
    '3+ years ML engineering experience, proficiency in Python and TensorFlow/PyTorch, experience with model deployment and MLOps, familiarity with LLMs and prompt engineering.',
    140000, 190000, 'Remote', 'Data & Analytics', 'senior', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Product Manager – Growth',
    'Lead product strategy for our user growth and engagement initiatives. Define roadmaps, run A/B tests, and collaborate with engineering and design to deliver features that delight users.',
    '4+ years of product management experience, strong data analysis skills, experience with growth or consumer products, excellent communication skills.',
    110000, 145000, 'New York, NY', 'Product', 'senior', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'UX/UI Designer',
    'Design beautiful and intuitive user experiences for our web and mobile platforms. Own end-to-end design from research and wireframing to high-fidelity prototypes and design systems.',
    '3+ years of product design experience, proficiency in Figma, strong portfolio demonstrating UX process, experience with design systems.',
    90000, 125000, 'Austin, TX', 'Design', 'mid', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Data Scientist',
    'Analyze large datasets to uncover insights that drive product and business decisions. Build predictive models, design experiments, and communicate findings to stakeholders.',
    '2+ years data science experience, strong Python and SQL skills, experience with statistical modeling and A/B testing, ability to communicate insights clearly.',
    100000, 135000, 'Seattle, WA', 'Data & Analytics', 'mid', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Frontend Engineer (React)',
    'Build pixel-perfect, performant user interfaces for our job portal platform. Work with our design team to implement beautiful experiences and contribute to our component library.',
    '2+ years React experience, strong TypeScript skills, familiarity with Tailwind CSS, understanding of web performance and accessibility.',
    85000, 120000, 'Remote', 'Technology', 'mid', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'DevOps / Platform Engineer',
    'Own and improve our cloud infrastructure on AWS. Implement CI/CD pipelines, manage Kubernetes clusters, and ensure high availability and security across all our services.',
    '3+ years DevOps/SRE experience, strong AWS skills, experience with Kubernetes and Terraform, knowledge of monitoring and observability tools.',
    115000, 150000, 'Remote', 'Engineering', 'senior', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Marketing Manager – Content',
    'Create and execute a content marketing strategy to drive organic growth. Write engaging blog posts, case studies, and social media content that positions 360JobAI as a thought leader.',
    '3+ years content marketing experience, strong writing skills, SEO expertise, experience with content management systems, data-driven mindset.',
    75000, 100000, 'New York, NY', 'Marketing', 'mid', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Customer Success Manager',
    'Build long-term relationships with our enterprise employer clients. Onboard new accounts, drive adoption, and identify expansion opportunities to grow revenue and reduce churn.',
    '2+ years customer success or account management experience, strong communication skills, familiarity with SaaS products, data-driven approach to measuring success.',
    70000, 95000, 'Chicago, IL', 'Customer Support', 'mid', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Junior Software Engineer',
    'A great opportunity for a new graduate or early-career developer to join our engineering team. You will work on real features from day one, with mentorship from senior engineers.',
    'Computer Science degree or equivalent bootcamp, knowledge of at least one programming language, eagerness to learn and grow, good communication skills.',
    65000, 85000, 'Remote', 'Technology', 'entry', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'Head of Engineering',
    'Lead our engineering organization of 20+ engineers. Define technical strategy, hire and grow talent, drive architectural decisions, and partner with the CTO and product teams to ship great products.',
    '10+ years engineering experience including 3+ years in engineering leadership, track record of building and scaling engineering teams, strong communication and organizational skills.',
    180000, 240000, 'San Francisco, CA', 'Technology', 'executive', 'active'
  ),
  (
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    'HR Business Partner',
    'Partner with business leaders to support organizational design, talent management, and employee engagement. Own HR programs that help us attract, retain, and develop top talent.',
    '4+ years HRBP experience, strong knowledge of employment law and HR best practices, experience supporting fast-growing tech companies, excellent interpersonal skills.',
    85000, 115000, 'Austin, TX', 'Human Resources', 'mid', 'active'
  );
