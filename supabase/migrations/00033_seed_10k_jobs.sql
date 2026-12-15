
DO $$
DECLARE
  employer_ids uuid[] := ARRAY[
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890','e418e60e-08b0-47d2-9fdc-ce68c25a5d5c',
    '2e953f2a-cb91-4d6a-8ac6-702ff87d10a2','8aa68a46-fd19-4774-b103-c4a5b57f1c46',
    'c222acc8-cdb9-409a-9076-95f7e57c1abe','899b28cf-14b7-441b-bb5c-71eb5c2c5936',
    '7bfe6841-a53e-4dce-9766-7d66ca659071','d713b34e-b412-4fb3-a3f8-5a64c44237cb',
    '3670308b-60a0-4500-9d70-2299f4e4f496','1e81f5ff-ace0-4d10-91f6-d0da0dfca7f4',
    '7cc4d375-a959-4358-b93b-2b48a5041f8e','2a74b1f8-5b5d-424c-a576-953f98f53d4c',
    'f9fa313a-e704-4af8-8a22-35d1e667f238','1513425e-f363-4d9a-b17d-b896a58e166e',
    'efb05981-1fbe-4766-b9d9-f2099b6c0eb3','9effb2aa-f2a4-449f-a7ca-2845e2b37657',
    '07c53c58-0c3a-4532-9934-9ef3c870fe21','332d7d19-e8d6-42a1-80ce-8d36d1e3f273',
    '13069281-53dc-4c51-88aa-08dcde7aa8c4','5339e9a5-857f-42cf-81a9-b1ed3f6a16ad',
    'd3a27732-7919-435a-9f8b-f52ca134e7a3','6db5b5a9-a562-43a5-b404-7e59a34d723b',
    '812407a7-bd6b-43b4-9ea9-1f74c34d09f6','f6af1744-a972-4f9f-a759-3837efe5b6e4',
    'ed77c35a-ea76-4cc2-87dc-006d4f0b9176','b379f3ca-5479-4b98-ae6b-c937ff82fa0b',
    'd9a6c8cd-6c62-4840-b350-1674a2893b13','15144c75-a0ce-4d27-9230-ab857f41cb89',
    'c325600d-c408-43ce-98d1-70b272d0b311','a1d8f45f-2950-4dd1-930b-0ef6768d89bd',
    '591cb4e4-d45b-4e92-a543-9b70ae7c71a2','35cc574f-82bf-4aef-865d-9fb4a9e488f9'
  ];

  titles text[] := ARRAY[
    -- Technology (50)
    'Frontend Developer','Backend Developer','Full Stack Engineer','DevOps Engineer',
    'Cloud Architect','Site Reliability Engineer','Mobile Developer (iOS)','Mobile Developer (Android)',
    'React Native Developer','Software Engineer','Senior Software Engineer','Principal Engineer',
    'Staff Engineer','Engineering Manager','VP of Engineering','CTO',
    'QA Engineer','Test Automation Engineer','Security Engineer','Penetration Tester',
    'Blockchain Developer','Smart Contract Engineer','Embedded Systems Engineer','Firmware Engineer',
    'Game Developer','Unity Developer','Unreal Engine Developer','AR/VR Developer',
    'Python Developer','Go Developer','Rust Developer','Java Developer',
    'C++ Developer','Node.js Developer','TypeScript Developer','PHP Developer',
    'Ruby on Rails Developer','Scala Developer','Kotlin Developer','Swift Developer',
    'API Developer','Microservices Architect','Platform Engineer','Infrastructure Engineer',
    'Release Engineer','Build Engineer','Performance Engineer','Database Administrator',
    'System Administrator','Network Engineer',
    -- Finance (30)
    'Financial Analyst','Senior Financial Analyst','Finance Manager','CFO',
    'Investment Banker','Portfolio Manager','Risk Analyst','Quantitative Analyst',
    'Credit Analyst','Compliance Officer','Accounting Manager','Controller',
    'Payroll Specialist','Tax Accountant','Auditor','Internal Auditor',
    'Treasury Analyst','FP&A Analyst','Budget Analyst','Cost Accountant',
    'Mortgage Loan Officer','Financial Advisor','Wealth Manager','Actuary',
    'Insurance Underwriter','Claims Adjuster','Hedge Fund Analyst','Private Equity Associate',
    'M&A Associate','Venture Capital Associate',
    -- Healthcare (30)
    'Registered Nurse','Nurse Practitioner','Physician Assistant','Clinical Research Coordinator',
    'Medical Writer','Healthcare Data Analyst','Hospital Administrator','Health IT Specialist',
    'Medical Coder','Billing Specialist','Radiologist','Sonographer',
    'Physical Therapist','Occupational Therapist','Speech Therapist','Pharmacist',
    'Medical Laboratory Technician','Clinical Laboratory Scientist','Dental Hygienist','Optometrist',
    'Healthcare Project Manager','Patient Care Coordinator','Care Manager','Social Worker',
    'Mental Health Counselor','Nutritionist','Dietitian','EMT','Paramedic','Public Health Analyst',
    -- Marketing (25)
    'Marketing Manager','Digital Marketing Manager','SEO Specialist','SEM Specialist',
    'Content Marketing Manager','Social Media Manager','Email Marketing Specialist','Brand Manager',
    'Growth Hacker','Performance Marketing Manager','Affiliate Marketing Manager','CMO',
    'Influencer Marketing Manager','Marketing Analyst','Marketing Coordinator','Copywriter',
    'Creative Director','Campaign Manager','Product Marketing Manager','Event Marketing Manager',
    'PR Manager','Communications Manager','Content Strategist','Video Marketing Specialist',
    'Marketing Automation Specialist',
    -- Design (20)
    'UX Designer','UI Designer','Product Designer','Visual Designer',
    'Brand Designer','Graphic Designer','Motion Designer','Web Designer',
    'Interaction Designer','UX Researcher','UX Writer','Design Manager',
    'Creative Director','Art Director','Illustrator','3D Artist',
    'Industrial Designer','Design Systems Engineer','Accessibility Designer','Design Lead',
    -- Data & Analytics (20)
    'Data Analyst','Senior Data Analyst','Data Scientist','Senior Data Scientist',
    'Machine Learning Engineer','ML Ops Engineer','AI Engineer','NLP Engineer',
    'Computer Vision Engineer','Data Engineer','Senior Data Engineer','Analytics Engineer',
    'Business Intelligence Analyst','BI Developer','Data Architect','Data Platform Engineer',
    'Research Scientist','Applied Scientist','Quantitative Researcher','Statistician',
    -- Sales (20)
    'Account Executive','Senior Account Executive','Sales Development Representative',
    'Business Development Representative','Sales Manager','Regional Sales Manager',
    'VP of Sales','Sales Engineer','Solutions Consultant','Customer Success Manager',
    'Enterprise Account Manager','Inside Sales Representative','Outside Sales Representative',
    'Sales Operations Analyst','Channel Sales Manager','Sales Director','Revenue Operations Manager',
    'Presales Consultant','Commercial Manager','Partnerships Manager',
    -- Operations (15)
    'Operations Manager','Operations Analyst','Supply Chain Manager','Logistics Coordinator',
    'Procurement Manager','Vendor Manager','Project Manager','Program Manager',
    'PMO Lead','Scrum Master','Agile Coach','Business Analyst','Process Improvement Analyst',
    'Quality Manager','Operations Director',
    -- HR (10)
    'HR Manager','HR Business Partner','Talent Acquisition Specialist','Recruiter',
    'Technical Recruiter','Learning & Development Manager','Compensation Analyst',
    'HR Analyst','People Operations Manager','Chief People Officer',
    -- Legal (10)
    'Corporate Counsel','Paralegal','Legal Analyst','Compliance Manager',
    'Contract Manager','Intellectual Property Attorney','Employment Attorney',
    'Privacy Counsel','General Counsel','Legal Operations Manager',
    -- Education (10)
    'Curriculum Designer','Instructional Designer','Training Specialist','E-Learning Developer',
    'Corporate Trainer','Education Program Manager','Academic Advisor','Tutoring Coordinator',
    'Learning Experience Designer','Educational Technology Specialist',
    -- Product (15)
    'Product Manager','Senior Product Manager','Principal Product Manager','Director of Product',
    'VP of Product','Group Product Manager','Associate Product Manager','Technical Product Manager',
    'Product Analyst','Product Operations Manager','Growth Product Manager',
    'Platform Product Manager','Consumer Product Manager','Enterprise Product Manager','Head of Product',
    -- Customer Support (10)
    'Customer Support Specialist','Customer Support Manager','Technical Support Engineer',
    'Help Desk Technician','Customer Experience Manager','Support Operations Manager',
    'Customer Success Specialist','Implementation Specialist','Onboarding Specialist','Service Desk Analyst',
    -- Engineering non-software (10)
    'Mechanical Engineer','Civil Engineer','Electrical Engineer','Chemical Engineer',
    'Aerospace Engineer','Structural Engineer','Environmental Engineer','Manufacturing Engineer',
    'Process Engineer','Systems Engineer'
  ];

  categories text[] := ARRAY[
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology',
    'Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance',
    'Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance',
    'Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance',
    'Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare',
    'Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare',
    'Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare',
    'Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare',
    'Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing',
    'Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing',
    'Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing','Marketing',
    'Design','Design','Design','Design','Design','Design','Design','Design','Design','Design',
    'Design','Design','Design','Design','Design','Design','Design','Design','Design','Design',
    'Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics',
    'Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics',
    'Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics',
    'Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics','Data & Analytics',
    'Sales','Sales','Sales','Sales','Sales','Sales','Sales','Sales','Sales','Sales',
    'Sales','Sales','Sales','Sales','Sales','Sales','Sales','Sales','Sales','Sales',
    'Operations','Operations','Operations','Operations','Operations','Operations','Operations','Operations',
    'Operations','Operations','Operations','Operations','Operations','Operations','Operations',
    'Human Resources','Human Resources','Human Resources','Human Resources','Human Resources',
    'Human Resources','Human Resources','Human Resources','Human Resources','Human Resources',
    'Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal',
    'Education','Education','Education','Education','Education','Education','Education','Education',
    'Education','Education',
    'Product','Product','Product','Product','Product','Product','Product','Product','Product',
    'Product','Product','Product','Product','Product','Product',
    'Customer Support','Customer Support','Customer Support','Customer Support','Customer Support',
    'Customer Support','Customer Support','Customer Support','Customer Support','Customer Support',
    'Engineering','Engineering','Engineering','Engineering','Engineering','Engineering',
    'Engineering','Engineering','Engineering','Engineering'
  ];

  locations text[] := ARRAY[
    'San Francisco, CA','New York, NY','Austin, TX','Seattle, WA','Boston, MA',
    'Chicago, IL','Los Angeles, CA','Denver, CO','Atlanta, GA','Miami, FL',
    'Remote','Remote (US)','Remote (Global)','Remote (Europe)','Remote (Asia)',
    'London, UK','Berlin, Germany','Toronto, Canada','Sydney, Australia','Singapore',
    'Amsterdam, Netherlands','Dublin, Ireland','Paris, France','Bangalore, India',
    'Tokyo, Japan','Dubai, UAE','Vancouver, Canada','Melbourne, Australia',
    'Stockholm, Sweden','Zurich, Switzerland','Mumbai, India','São Paulo, Brazil',
    'Mexico City, Mexico','Madrid, Spain','Warsaw, Poland','Prague, Czech Republic',
    'Tel Aviv, Israel','Seoul, South Korea','Hong Kong','Taipei, Taiwan',
    'Dallas, TX','Houston, TX','Phoenix, AZ','Portland, OR','Minneapolis, MN',
    'Pittsburgh, PA','Raleigh, NC','Charlotte, NC','Salt Lake City, UT','Nashville, TN'
  ];

  levels text[] := ARRAY['entry','mid','senior','executive'];
  statuses text[] := ARRAY['active','active','active','active','active','closed'];

  sal_ranges int[][] := ARRAY[
    ARRAY[40000,65000],   -- entry
    ARRAY[65000,110000],  -- mid
    ARRAY[110000,180000], -- senior
    ARRAY[180000,320000]  -- executive
  ];

  descriptions text[] := ARRAY[
    'We are looking for a talented and motivated professional to join our growing team. You will work closely with cross-functional teams to deliver high-quality solutions that delight our customers and drive business outcomes. This is a great opportunity to make a significant impact at a fast-growing company.',
    'Join our world-class team and help shape the future of our product. You will own key initiatives end-to-end, collaborate with stakeholders across the organization, and contribute to a culture of excellence and continuous improvement.',
    'This role offers an exciting opportunity to work on challenging problems at scale. You will leverage your expertise to build, optimize, and maintain systems that serve millions of users globally. We value innovation, ownership, and results.',
    'We are seeking an experienced professional who thrives in a collaborative environment. You will partner with leadership to define strategy, drive execution, and deliver measurable results. Strong communication and analytical skills are essential.',
    'Be part of a mission-driven team making a real difference. In this role, you will bring your skills to bear on complex problems, work in an agile environment, and help us build products that create lasting value for our users and the communities we serve.'
  ];

  requirements text[] := ARRAY[
    'Bachelor''s degree in a relevant field or equivalent experience. 2+ years of professional experience. Strong problem-solving skills and attention to detail. Excellent communication skills. Ability to work independently and as part of a team.',
    'Proven track record of delivering results in a fast-paced environment. Strong analytical and critical thinking skills. Experience with modern tools and methodologies. Ability to manage competing priorities and meet deadlines.',
    '5+ years of relevant experience. Deep expertise in your domain. Experience mentoring junior team members. Strong stakeholder management skills. Track record of leading successful projects or initiatives.',
    '8+ years of experience with a demonstrated history of senior-level contributions. Experience building and leading high-performing teams. Strategic mindset with the ability to translate vision into execution. Executive presence and strong communication skills.',
    'Relevant degree or certification required. Excellent organizational skills and ability to manage multiple projects simultaneously. Data-driven decision-making approach. Strong interpersonal skills and collaborative mindset.'
  ];

  i int;
  title_idx int;
  loc_idx int;
  level_idx int;
  status_val text;
  sal_min int;
  sal_max int;
  emp_id uuid;
  created_ts timestamptz;
BEGIN
  FOR i IN 1..10200 LOOP
    title_idx  := (i % array_length(titles, 1)) + 1;
    loc_idx    := ((i * 7) % array_length(locations, 1)) + 1;
    level_idx  := ((i * 3) % 4) + 1;
    status_val := statuses[((i * 11) % array_length(statuses, 1)) + 1];
    sal_min    := sal_ranges[level_idx][1] + ((i * 137) % 15000);
    sal_max    := sal_ranges[level_idx][2] + ((i * 89) % 20000);
    emp_id     := employer_ids[((i * 13) % array_length(employer_ids, 1)) + 1];
    -- Spread over last 90 days so 3-day filter shows fresh jobs
    created_ts := now() - (((i * 17) % 90) || ' hours')::interval - (((i * 5) % 24) || ' minutes')::interval;

    INSERT INTO jobs (
      id, employer_id, title, description, requirements,
      salary_min, salary_max, location, category,
      experience_level, status, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      emp_id,
      titles[title_idx] || CASE WHEN i % 5 = 0 THEN ' — Remote' WHEN i % 7 = 0 THEN ' (Contract)' WHEN i % 11 = 0 THEN ' (Part-time)' ELSE '' END,
      descriptions[((i * 3) % 5) + 1],
      requirements[((i * 7) % 5) + 1],
      sal_min,
      sal_max,
      locations[loc_idx],
      categories[title_idx],
      levels[level_idx]::experience_level,
      status_val::job_status,
      created_ts,
      created_ts
    );
  END LOOP;
END $$;
