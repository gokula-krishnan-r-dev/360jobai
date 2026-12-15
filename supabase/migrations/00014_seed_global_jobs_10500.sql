
DO $$
DECLARE
  titles TEXT[] := ARRAY[
    'Software Engineer','Senior Software Engineer','Staff Engineer','Principal Engineer','Engineering Manager',
    'Frontend Developer','Backend Developer','Full Stack Developer','Mobile Developer','iOS Developer',
    'Android Developer','DevOps Engineer','Site Reliability Engineer','Platform Engineer','Cloud Engineer',
    'Data Scientist','Data Engineer','ML Engineer','AI Research Scientist','Data Analyst',
    'Product Manager','Senior Product Manager','Product Director','UX Designer','UI Designer',
    'UX Researcher','Design Systems Lead','Brand Designer','Motion Designer','Creative Director',
    'Marketing Manager','Growth Marketer','Content Strategist','SEO Specialist','Demand Generation Manager',
    'Sales Engineer','Account Executive','Enterprise Sales Manager','Business Development Manager','Partnership Manager',
    'Customer Success Manager','Support Engineer','Technical Writer','Solutions Architect','Security Engineer',
    'Penetration Tester','Compliance Analyst','Risk Manager','Finance Analyst','FP&A Manager',
    'Recruiter','HR Business Partner','People Operations Manager','Legal Counsel','Operations Manager',
    'Supply Chain Manager','Logistics Coordinator','Project Manager','Scrum Master','Agile Coach',
    'QA Engineer','Test Automation Engineer','Database Administrator','Network Engineer','Systems Administrator',
    'Blockchain Developer','Web3 Engineer','Smart Contract Developer','Quantitative Analyst','Actuary',
    'Research Scientist','Policy Analyst','Data Governance Lead','MLOps Engineer','AI Product Manager',
    'Head of Engineering','VP of Product','Chief of Staff','Talent Acquisition Lead','Compensation Analyst'
  ];
  locations TEXT[] := ARRAY[
    'San Francisco, CA','New York, NY','Seattle, WA','Austin, TX','Boston, MA',
    'Chicago, IL','Los Angeles, CA','Denver, CO','Atlanta, GA','Miami, FL',
    'London, UK','Berlin, Germany','Amsterdam, Netherlands','Paris, France','Stockholm, Sweden',
    'Dublin, Ireland','Zurich, Switzerland','Barcelona, Spain','Munich, Germany','Helsinki, Finland',
    'Toronto, Canada','Vancouver, Canada','Montreal, Canada','Sydney, Australia','Melbourne, Australia',
    'Singapore','Tokyo, Japan','Seoul, South Korea','Beijing, China','Shanghai, China',
    'Bangalore, India','Mumbai, India','Hyderabad, India','Dubai, UAE','Tel Aviv, Israel',
    'São Paulo, Brazil','Buenos Aires, Argentina','Mexico City, Mexico','Nairobi, Kenya','Lagos, Nigeria',
    'Remote','Remote – US','Remote – Europe','Remote – Asia Pacific','Remote – Worldwide',
    'Oslo, Norway','Copenhagen, Denmark','Warsaw, Poland','Prague, Czech Republic','Vienna, Austria'
  ];
  categories TEXT[] := ARRAY[
    'Technology','Design','Marketing','Sales','Finance',
    'Operations','Human Resources','Legal','Data & Analytics','Product'
  ];
  levels experience_level[] := ARRAY['entry','mid','senior','executive']::experience_level[];
  salary_bases INT[] := ARRAY[45000,55000,65000,75000,85000,95000,110000,130000,150000,180000,210000,250000];
  descriptions TEXT[] := ARRAY[
    'Join our world-class team to build products used by millions globally. You will collaborate with talented engineers, designers, and PMs to ship impactful features at scale.',
    'We are looking for a passionate professional to drive innovation and excellence. You will work in a fast-paced, collaborative environment with high ownership and impact.',
    'Be part of a mission-driven team transforming an industry. We offer competitive compensation, equity, and the chance to work on challenging problems with global impact.',
    'An exciting opportunity to shape the future of our platform. You will own critical systems, mentor peers, and influence technical direction across the organization.',
    'Join us to build next-generation solutions that serve enterprise clients worldwide. Strong technical depth and cross-functional collaboration are key to success in this role.',
    'We are growing fast and looking for exceptional talent to join our team. Expect high autonomy, a strong feedback culture, and opportunities to grow your career rapidly.',
    'Help us scale our systems to handle billions of requests. You will work closely with product and data teams to deliver reliable, performant solutions.',
    'Drive growth and business outcomes through data-driven strategies. This role requires analytical thinking, strong communication, and a bias for execution.',
    'Shape the experience of users worldwide by crafting intuitive, delightful products. Work alongside cross-functional partners in an inclusive, creative environment.',
    'Lead initiatives that unlock new revenue streams and deepen customer relationships. You will collaborate with leadership to define and execute strategic priorities.',
    'Build and maintain robust infrastructure that powers our global services. Bring your expertise in distributed systems, automation, and reliability engineering.',
    'Transform raw data into actionable insights that inform product and business decisions. Collaborate with engineering and leadership to build a data-driven culture.'
  ];
  requirements_arr TEXT[] := ARRAY[
    'Bachelor''s degree in Computer Science or related field. 3+ years of relevant experience. Strong communication skills.',
    '5+ years of professional experience. Proficiency in relevant technologies. Experience with Agile methodologies.',
    'Proven track record of delivering high-quality work at scale. Experience mentoring junior team members.',
    'Deep domain expertise and demonstrated leadership. Ability to drive strategy in ambiguous environments.',
    '2+ years of experience. Familiarity with modern tooling. Eagerness to learn in a fast-moving team.',
    'Strong analytical and quantitative skills. Experience with data-driven decision making.',
    'Portfolio demonstrating impact. Experience collaborating with diverse distributed teams.',
    'Experience at a high-growth startup or large-scale company. Strong execution and organizational skills.',
    'Excellent written and verbal communication. Cross-functional collaboration experience required.',
    'Hands-on experience with cloud platforms (AWS, GCP, or Azure). Strong system design fundamentals.'
  ];
  employer_ids UUID[];
  i INT;
BEGIN
  SELECT ARRAY_AGG(id ORDER BY email)
  INTO employer_ids
  FROM profiles
  WHERE email LIKE '%@globaljobs-seed.internal' AND role = 'employer';

  IF array_length(employer_ids, 1) IS NULL THEN
    RAISE EXCEPTION 'Seed employer profiles not found';
  END IF;

  INSERT INTO jobs (
    employer_id, title, description, requirements,
    salary_min, salary_max, location, category,
    experience_level, status, created_at, updated_at
  )
  SELECT
    employer_ids[(s * 7 % array_length(employer_ids,1)) + 1],
    titles[(s * 11 % array_length(titles,1)) + 1],
    descriptions[(s * 9 % array_length(descriptions,1)) + 1],
    requirements_arr[(s * 17 % array_length(requirements_arr,1)) + 1],
    salary_bases[(s * 13 % array_length(salary_bases,1)) + 1],
    salary_bases[(s * 13 % array_length(salary_bases,1)) + 1] +
      (salary_bases[(s * 13 % array_length(salary_bases,1)) + 1] * 0.3)::int,
    locations[(s * 3 % array_length(locations,1)) + 1],
    categories[(s * 5 % array_length(categories,1)) + 1],
    levels[(s * 7 % array_length(levels,1)) + 1],
    'active'::job_status,
    now() - ((s % 365) || ' days')::interval,
    now() - ((s % 365) || ' days')::interval
  FROM generate_series(0, 10499) AS s;

END $$;
