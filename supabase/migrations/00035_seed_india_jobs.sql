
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

  -- 50 major Indian cities across all states
  india_cities text[] := ARRAY[
    'Mumbai, Maharashtra','Delhi, NCR','Bangalore, Karnataka','Hyderabad, Telangana',
    'Chennai, Tamil Nadu','Pune, Maharashtra','Kolkata, West Bengal','Ahmedabad, Gujarat',
    'Jaipur, Rajasthan','Surat, Gujarat','Lucknow, Uttar Pradesh','Kanpur, Uttar Pradesh',
    'Nagpur, Maharashtra','Indore, Madhya Pradesh','Thane, Maharashtra','Bhopal, Madhya Pradesh',
    'Visakhapatnam, Andhra Pradesh','Pimpri-Chinchwad, Maharashtra','Patna, Bihar',
    'Vadodara, Gujarat','Ghaziabad, Uttar Pradesh','Ludhiana, Punjab','Agra, Uttar Pradesh',
    'Nashik, Maharashtra','Faridabad, Haryana','Meerut, Uttar Pradesh','Rajkot, Gujarat',
    'Kalyan, Maharashtra','Vasai-Virar, Maharashtra','Varanasi, Uttar Pradesh',
    'Srinagar, Jammu & Kashmir','Aurangabad, Maharashtra','Dhanbad, Jharkhand',
    'Amritsar, Punjab','Navi Mumbai, Maharashtra','Allahabad, Uttar Pradesh',
    'Ranchi, Jharkhand','Howrah, West Bengal','Coimbatore, Tamil Nadu','Jabalpur, Madhya Pradesh',
    'Gwalior, Madhya Pradesh','Vijayawada, Andhra Pradesh','Jodhpur, Rajasthan',
    'Madurai, Tamil Nadu','Raipur, Chhattisgarh','Kota, Rajasthan','Guwahati, Assam',
    'Chandigarh, Punjab','Solapur, Maharashtra','Hubli-Dharwad, Karnataka',
    'Remote, India','Noida, Uttar Pradesh','Gurugram, Haryana'
  ];

  titles text[] := ARRAY[
    -- Technology
    'Software Engineer','Senior Software Engineer','Full Stack Developer','Frontend Developer',
    'Backend Developer','React Developer','Node.js Developer','Python Developer',
    'Java Developer','DevOps Engineer','Cloud Engineer','Data Engineer',
    'Machine Learning Engineer','AI Engineer','Mobile Developer (Android)','Mobile Developer (iOS)',
    'QA Engineer','Technical Lead','Engineering Manager','Solutions Architect',
    'Cybersecurity Analyst','Database Administrator','Embedded Systems Engineer',
    'Product Manager','Technical Product Manager',
    -- Finance & Banking
    'Financial Analyst','Investment Banker','Credit Analyst','Risk Manager','Compliance Officer',
    'Chartered Accountant','Cost Accountant','Tax Consultant','Audit Manager','Finance Manager',
    'Treasury Analyst','Equity Research Analyst','Relationship Manager','Branch Manager',
    'Loan Officer','Insurance Advisor','Mutual Fund Advisor','SEBI Compliance Officer',
    -- Healthcare
    'Registered Nurse','Hospital Administrator','Medical Coder','Healthcare Data Analyst',
    'Pharmacist','Lab Technician','Radiographer','Medical Representative',
    'Clinical Research Associate','Health IT Specialist',
    -- Marketing & Sales
    'Digital Marketing Manager','SEO Specialist','Social Media Manager','Content Writer',
    'Brand Manager','Sales Executive','Business Development Executive','Key Account Manager',
    'Inside Sales Representative','Marketing Analyst','Performance Marketing Manager',
    'E-commerce Manager','Growth Hacker','PR Manager','Campaign Manager',
    -- Operations & Logistics
    'Operations Manager','Supply Chain Manager','Logistics Coordinator','Procurement Manager',
    'Warehouse Manager','Fleet Manager','Import Export Executive','Project Manager',
    'Business Analyst','Process Improvement Analyst',
    -- HR
    'HR Manager','Talent Acquisition Specialist','Technical Recruiter','HR Business Partner',
    'Payroll Specialist','Learning & Development Manager','HR Generalist','HRBP',
    -- Design & Creative
    'UI/UX Designer','Graphic Designer','Product Designer','Visual Designer',
    'Motion Designer','Video Editor','Content Creator','Illustrator',
    -- Education
    'EdTech Content Developer','Instructional Designer','Training Manager',
    'Corporate Trainer','Academic Coordinator',
    -- Legal & Compliance
    'Corporate Lawyer','Legal Executive','Compliance Manager','Contract Manager',
    -- Startup / General
    'Co-founder (Technical)','Startup Intern','Research Analyst','Data Analyst',
    'Customer Success Manager','Technical Support Engineer','Help Desk Analyst'
  ];

  categories text[] := ARRAY[
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Technology',
    'Technology','Technology','Technology','Technology','Technology','Technology','Technology','Product','Product',
    'Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance',
    'Finance','Finance','Finance','Finance','Finance','Finance','Finance','Finance',
    'Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare','Healthcare',
    'Healthcare','Healthcare',
    'Marketing','Marketing','Marketing','Marketing','Marketing','Sales','Sales','Sales','Sales','Marketing',
    'Marketing','Marketing','Marketing','Marketing','Marketing',
    'Operations','Operations','Operations','Operations','Operations','Operations','Operations','Operations',
    'Operations','Operations',
    'Human Resources','Human Resources','Human Resources','Human Resources','Human Resources',
    'Human Resources','Human Resources','Human Resources',
    'Design','Design','Design','Design','Design','Design','Design','Design',
    'Education','Education','Education','Education','Education',
    'Legal','Legal','Legal','Legal',
    'Technology','Technology','Data & Analytics','Data & Analytics',
    'Customer Support','Customer Support','Customer Support'
  ];

  levels text[] := ARRAY['entry','mid','senior','executive'];
  statuses text[] := ARRAY['active','active','active','active','active','closed'];

  descriptions text[] := ARRAY[
    'Join our dynamic team in India and be part of a fast-growing organisation. You will collaborate with talented professionals, drive meaningful projects, and build a rewarding career. We offer competitive compensation, flexible work, and excellent growth opportunities.',
    'We are expanding our India operations and looking for dedicated professionals to join our team. This role offers direct exposure to senior leadership, fast-track career progression, and the opportunity to work on cutting-edge projects.',
    'Be part of India''s leading company in this space. You will work with a passionate team, contribute to innovative products, and grow professionally. We believe in work-life balance, employee wellness, and continuous learning.',
    'Our India office is hiring! This is a great opportunity to build your career at a company that values talent, rewards performance, and provides a collaborative culture. Excellent pay, benefits, and learning programs available.',
    'We are a rapidly growing company with offices across India. Join us to work on impactful projects that serve millions of users. We offer remote-friendly culture, competitive salaries in INR, and clear career paths.'
  ];

  requirements text[] := ARRAY[
    'Bachelor''s degree in a relevant field (B.Tech, BCA, BBA, B.Com, or equivalent). 1-3 years of experience preferred. Strong communication skills in English and Hindi. Ability to work in a team and meet deadlines.',
    'Relevant degree or diploma. 3-6 years of professional experience in India or globally. Strong analytical skills and problem-solving ability. Experience with modern tools and Indian regulatory frameworks where applicable.',
    '5+ years of experience. Proven leadership and execution track record. Experience working in Indian markets or with Indian enterprise clients. Strong stakeholder management and communication skills.',
    '8+ years of experience with a track record at a reputed company. MBA or advanced degree preferred. Experience managing teams of 10+. Knowledge of Indian market dynamics and regulatory environment.',
    'Fresher or up to 2 years of experience. B.Tech / BCA / BBA / B.Com from a recognised Indian university. Passion for learning and growth. Willingness to relocate within India if required.'
  ];

  i int; t_idx int; c_idx int; l_idx int; s_val text;
  sal_min int; sal_max int; emp_id uuid; created_ts timestamptz;
  city text;
BEGIN
  FOR i IN 1..5500 LOOP
    t_idx := ((i * 7) % array_length(titles, 1)) + 1;
    c_idx := ((i * 3) % 4) + 1;   -- experience level
    city  := india_cities[((i * 11) % array_length(india_cities, 1)) + 1];
    s_val := statuses[((i * 13) % array_length(statuses, 1)) + 1];
    emp_id := employer_ids[((i * 17) % array_length(employer_ids, 1)) + 1];
    created_ts := now() - (((i * 11) % 72) || ' hours')::interval - (((i * 5) % 60) || ' minutes')::interval;

    -- INR salary ranges (annual, in thousands → stored as actual INR)
    sal_min := CASE c_idx
      WHEN 1 THEN 300000  + (i * 137 % 200000)   -- entry: 3-5 LPA
      WHEN 2 THEN 600000  + (i * 113 % 400000)   -- mid: 6-10 LPA
      WHEN 3 THEN 1200000 + (i * 89  % 800000)   -- senior: 12-20 LPA
      ELSE        2500000 + (i * 61  % 1500000)  -- executive: 25-40 LPA
    END;
    sal_max := sal_min + CASE c_idx
      WHEN 1 THEN 200000  + (i * 71 % 200000)
      WHEN 2 THEN 400000  + (i * 59 % 300000)
      WHEN 3 THEN 600000  + (i * 47 % 500000)
      ELSE        1000000 + (i * 37 % 1000000)
    END;

    INSERT INTO jobs (
      id, employer_id, title, description, requirements,
      salary_min, salary_max, location, category,
      experience_level, status, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), emp_id,
      titles[t_idx]
        || CASE WHEN i % 6 = 0 THEN ' — Work From Home' WHEN i % 9 = 0 THEN ' (Fresher Welcome)' ELSE '' END,
      descriptions[((i * 3) % 5) + 1],
      requirements[((i * 7) % 5) + 1],
      sal_min, sal_max,
      city,
      categories[t_idx],
      levels[c_idx]::experience_level,
      s_val::job_status,
      created_ts, created_ts
    );
  END LOOP;
END $$;
