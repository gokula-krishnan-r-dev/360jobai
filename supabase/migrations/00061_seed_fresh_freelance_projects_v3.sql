
DO $$
DECLARE
  client_ids uuid[] := ARRAY[
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid,
    'e418e60e-08b0-47d2-9fdc-ce68c25a5d5c'::uuid,
    '2e953f2a-cb91-4d6a-8ac6-702ff87d10a2'::uuid,
    '8aa68a46-fd19-4774-b103-c4a5b57f1c46'::uuid,
    'c222acc8-cdb9-409a-9076-95f7e57c1abe'::uuid,
    '899b28cf-14b7-441b-bb5c-71eb5c2c5936'::uuid,
    '7bfe6841-a53e-4dce-9766-7d66ca659071'::uuid,
    'd713b34e-b412-4fb3-a3f8-5a64c44237cb'::uuid,
    '3670308b-60a0-4500-9d70-2299f4e4f496'::uuid,
    '1e81f5ff-ace0-4d10-91f6-d0da0dfca7f4'::uuid,
    '7cc4d375-a959-4358-b93b-2b48a5041f8e'::uuid,
    '2a74b1f8-5b5d-424c-a576-953f98f53d4c'::uuid,
    'f9fa313a-e704-4af8-8a22-35d1e667f238'::uuid,
    '1513425e-f363-4d9a-b17d-b896a58e166e'::uuid,
    'efb05981-1fbe-4766-b9d9-f2099b6c0eb3'::uuid,
    '9effb2aa-f2a4-449f-a7ca-2845e2b37657'::uuid,
    '07c53c58-0c3a-4532-9934-9ef3c870fe21'::uuid,
    '332d7d19-e8d6-42a1-80ce-8d36d1e3f273'::uuid,
    '13069281-53dc-4c51-88aa-08dcde7aa8c4'::uuid,
    '5339e9a5-857f-42cf-81a9-b1ed3f6a16ad'::uuid
  ];

  titles text[] := ARRAY[
    'Build a SaaS Dashboard with React & Supabase',
    'AI Chatbot Integration for E-commerce Platform',
    'Mobile App for Fitness Tracking React Native',
    'Full-Stack Marketplace with Payment Gateway',
    'Data Analytics Dashboard for Retail Chain',
    'Machine Learning Model for Demand Forecasting',
    'DevOps Pipeline Setup AWS Docker CI/CD',
    'REST API Development for Healthcare App',
    'UI/UX Redesign for B2B SaaS Product',
    'Blockchain Smart Contract for Token Staking',
    'Real-time Chat App with WebSockets',
    'SEO Audit and Technical Optimization',
    'WordPress to Headless CMS Migration',
    'Automated Testing Suite Cypress and Jest',
    'Video Streaming Platform MVP Build',
    'ERP Integration for Manufacturing Firm',
    'Python Scraper for Lead Generation',
    'Cloud Cost Optimization AWS Audit',
    'Custom CRM Development Next.js',
    'iOS App for Expense Tracking',
    'Content Writing for SaaS Blog 20 Articles',
    'Graphic Design for Brand Identity Kit',
    'Logo and Brand Guidelines for EdTech Startup',
    'Social Media Content Calendar 3 Months',
    'Explainer Video Script and Animation',
    'Email Marketing Funnel Setup Klaviyo',
    'Google Ads Campaign Management',
    'Shopify Store Build and Theme Customization',
    'Technical Documentation for API Platform',
    'Kubernetes Cluster Setup and Management',
    'NLP Model for Sentiment Analysis',
    'React Native Food Delivery App',
    'Python Automation for Invoice Processing',
    'Data Pipeline Airflow and BigQuery',
    'Microservices Architecture Design',
    'Progressive Web App for Retail POS',
    'Unity Mobile Game Development',
    'AR Feature Integration for Shopping App',
    'Voice Assistant Alexa Skill Build',
    'Backend for IoT Device Management Platform',
    'Cybersecurity Audit for FinTech Platform',
    'Power BI Dashboard for Sales Analytics',
    'Figma Prototype for Healthcare App',
    'Copywriting for SaaS Landing Page',
    'Podcast Production 10 Episodes',
    'Video Editing for YouTube Channel',
    '3D Product Visualization for E-commerce',
    'English to Hindi Translation Services',
    'Online Course Creation for Udemy',
    'Business Plan for Series A Fundraise',
    'Financial Modelling and Valuation Report',
    'Pitch Deck Design for Investor Meeting',
    'Market Research Report EV Industry India',
    'HR Policy Documentation 200-person Firm',
    'Performance Marketing Meta Ads Expert',
    'LinkedIn Growth Strategy for B2B',
    'Community Management Discord and Slack',
    'Build Flutter App for EdTech Platform',
    'Stripe Subscription Billing Integration',
    'GraphQL API Design and Implementation',
    'Next.js 14 App Router Migration',
    'Tailwind CSS Component Library Build',
    'WCAG 2.1 AA Accessibility Audit',
    'React App Performance Optimization',
    'Redis Caching Layer for High-Traffic API',
    'PostgreSQL Query Optimization Expert',
    'MongoDB to PostgreSQL Migration',
    'Elasticsearch Product Search Integration',
    'Multi-tenant SaaS Architecture Design',
    'OAuth2 and SSO Integration',
    'GDPR Compliance Audit and Implementation',
    'Penetration Testing for Web Application',
    'Code Review and Legacy PHP Refactoring',
    'NFT Smart Contract ERC-721 Development',
    'DeFi Yield Aggregator Development',
    'Solidity Audit for Smart Contracts',
    'Chrome Extension for Productivity Tool',
    'Electron Desktop App for Internal Tool',
    'Automated PDF Report Generation Python',
    'Educational App for Kids URGENT',
    'Job Portal Clone with AI Matching',
    'Telemedicine App Video Consultation',
    'Real Estate Listing Platform Build',
    'Hotel Booking Engine Integration',
    'Travel Itinerary App with Maps API',
    'Ride-sharing App Backend in Go',
    'Event Management Platform Build',
    'Restaurant POS System Development',
    'Inventory Management with Barcode Scan',
    'Fleet Tracking Dashboard GPS API',
    'Supply Chain Visibility Tool',
    'Fashion E-commerce with AR Try-On',
    'Grocery Delivery App Last Mile',
    'Healthcare Claims Processing Automation',
    'Insurance Quote Comparison Engine',
    'Legal Document Review AI Tool',
    'EdTech Quiz Platform with Gamification',
    'Language Learning App MVP Build'
  ];

  categories text[] := ARRAY[
    'Web Development','Mobile Development','Data Science & AI',
    'Design & Creative','Writing & Content','Marketing',
    'Finance & Accounting','DevOps & Cloud','Blockchain',
    'Video & Animation'
  ];

  -- skills as comma-separated strings, split at insert time
  skills_csv text[] := ARRAY[
    'React,TypeScript,Supabase,Node.js',
    'Python,TensorFlow,REST API,Machine Learning',
    'React Native,iOS,Android,Firebase',
    'Figma,UI/UX,Prototyping,User Research',
    'Copywriting,SEO,Content Strategy,Blogging',
    'Google Ads,Meta Ads,Performance Marketing,Analytics',
    'Python,Django,PostgreSQL,REST API',
    'AWS,Docker,Kubernetes,Terraform',
    'Solidity,Web3.js,Ethereum,Smart Contracts',
    'After Effects,Premiere Pro,Motion Graphics,2D Animation'
  ];

  budget_mins int[] := ARRAY[5000,10000,15000,25000,40000,60000,2000,3000,80000,1500];
  budget_maxs int[] := ARRAY[15000,25000,40000,60000,80000,120000,8000,12000,200000,5000];

  i int;
  idx int;
  deadline_days int;
  expires_hours int;
  title_idx int;
  t_len int;
BEGIN
  t_len := array_length(titles, 1);

  FOR i IN 1..300 LOOP
    idx           := (i % 10) + 1;
    deadline_days := 11 + (i % 88);
    expires_hours := 3  + (i % 45);
    title_idx     := ((i - 1) % t_len) + 1;

    INSERT INTO freelance_projects (
      client_id, title, description,
      required_skills, budget_min, budget_max,
      deadline, category, status,
      seed_bid_count, expires_at, created_at, updated_at
    ) VALUES (
      client_ids[((i - 1) % 20) + 1],
      titles[title_idx] || CASE WHEN i > t_len THEN ' #' || ((i - 1) / t_len + 1)::text ELSE '' END,
      'Looking for an experienced professional to handle: ' || titles[title_idx] ||
        '. Clear milestones, on-time payments, strong communication required. ' ||
        'Please include relevant portfolio samples in your proposal.',
      string_to_array(skills_csv[idx], ','),   -- cast csv → text[]
      budget_mins[idx],
      budget_maxs[idx],
      (now() + (deadline_days || ' days')::interval)::date,
      categories[idx],
      'open',
      floor(random() * 18)::int,
      now() + (expires_hours || ' hours')::interval,
      now() - (random() * interval '5 hours'),
      now() - (random() * interval '30 minutes')
    );
  END LOOP;
END $$;
