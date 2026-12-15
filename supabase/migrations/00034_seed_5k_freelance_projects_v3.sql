
DO $$
DECLARE
  client_ids uuid[] := ARRAY[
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
    '591cb4e4-d45b-4e92-a543-9b70ae7c71a2','9abecfa2-8ecc-4cea-9cd8-40ed1502be32',
    '35cc574f-82bf-4aef-865d-9fb4a9e488f9','d36fd4d9-a389-4203-b0bf-9fb6b5597f80'
  ];

  all_titles text[] := ARRAY[
    'Build a React E-commerce Website','Develop a Next.js SaaS Dashboard','WordPress Site Redesign',
    'Full Stack Web App Development','RESTful API Development','GraphQL API Integration',
    'Landing Page Optimization','Progressive Web App Build','Custom CMS Development',
    'Web Scraping and Data Extraction Tool','Build an Online Booking System','Real-time Chat Application',
    'Multi-tenant SaaS Platform','Headless CMS Integration','Shopify Store Customization',
    'Payment Gateway Integration','OAuth and SSO Implementation','Build a Job Board Website',
    'Portfolio Website Development','Membership and Subscription Portal','Web Performance Audit and Fix',
    'Browser Extension Development','Chatbot Integration on Website','Admin Dashboard with Charts',
    'API Security Hardening',
    'iOS App for Food Delivery','Android Fitness Tracking App','React Native Cross-Platform App',
    'Flutter E-commerce Mobile App','Push Notification Integration','Mobile App UI Redesign',
    'App Store Optimization and Submission','Offline-First Mobile App','Bluetooth and IoT Mobile App',
    'Mobile Payment Integration','AR Feature for Retail App','GPS Tracking App',
    'Social Media Mobile App','Health and Wellness App','On-Demand Service App',
    'Mobile App Performance Optimization','Deep Linking Setup','In-App Purchase Implementation',
    'React Native Animation Library','Mobile QA and Testing','Wearable App Development',
    'Video Streaming Mobile App','Travel Booking App','Educational App for Kids',
    'Real-estate Listing Mobile App',
    'Brand Identity and Logo Design','UI UX Design for SaaS Product','Mobile App Wireframes',
    'Pitch Deck Design 20 Slides','Social Media Graphics Package','Email Template Design',
    'Infographic Design Series','Product Packaging Design','Icon Set Design 50 icons',
    'Website Redesign Mockups','Annual Report Design','Brochure and Print Collateral',
    'Illustration for Children Book','Motion Graphics for Product Demo','Design System Creation',
    'Dashboard UI Design','Typography and Font Pairing','3D Product Visualization',
    'Character Design and Brand Mascot','Animated Logo','Magazine Layout Design',
    'Environmental Signage Design','Merchandise Design','NFT Artwork Collection',
    'Usability Testing Report',
    'Technical Documentation Writing','Blog Content Strategy 12 Articles','White Paper Writing',
    'UX Copywriting for Mobile App','Website Copy Rewrite','Case Study Writing',
    'Product Description Writing 100 SKUs','Email Drip Campaign Copy','SEO Article Writing',
    'Translate Website EN to Spanish','Translate App Strings EN to French','Legal Document Translation',
    'Grant Writing for Non-Profit','Annual Report Narrative Writing','Press Release Writing',
    'Video Script Writing','Social Media Caption Writing','E-book Writing and Editing',
    'Resume and LinkedIn Profile Writing','Proofreading and Copy Editing','Technical Blog Posts',
    'SaaS Onboarding Email Sequences','Localization QA Review','Creative Story Writing',
    'Knowledge Base Article Writing',
    'Full SEO Audit and Action Plan','Google Ads Campaign Setup','Facebook and Instagram Ads Management',
    'Content Marketing Strategy','Link Building Campaign','Local SEO Optimization',
    'Technical SEO Fixes','Email Marketing Campaign','Influencer Marketing Research',
    'Marketing Funnel Design and Setup','Competitor Analysis Report','Brand Awareness Campaign',
    'Conversion Rate Optimization','PPC Campaign Audit','YouTube SEO and Channel Growth',
    'LinkedIn Outreach Campaign','Marketing Automation Setup','App Install Campaign',
    'Podcast Marketing Strategy','Affiliate Program Setup','TikTok Marketing Strategy',
    'E-commerce Marketing Plan','Product Launch Campaign','PR and Media Outreach',
    'Customer Retention Campaign Design',
    'Customer Churn Prediction Model','Sentiment Analysis Pipeline','Recommendation Engine Build',
    'NLP Text Classification','Object Detection Model YOLO','Time Series Forecasting',
    'Fraud Detection System','LLM Fine-tuning on Custom Data','RAG Chatbot Development',
    'Data Pipeline with Airflow','ETL Pipeline Development','Real-time Analytics Dashboard',
    'AB Test Statistical Analysis','Demand Forecasting for Retail','Computer Vision QA System',
    'Predictive Lead Scoring Model','Generative AI Content Tool','Vector Database Setup',
    'Data Cleaning and Feature Engineering','ML Model Deployment FastAPI','Power BI Dashboard Build',
    'Tableau Dashboard Development','Sales Forecasting Model','Customer Segmentation',
    'Speech to Text Integration',
    'Explainer Video 2 min','Product Demo Animated Video','Corporate Intro Video',
    'Social Media Video Ads 5 videos','Whiteboard Animation','Motion Graphics Package',
    'Video Editing for YouTube Channel','Podcast Video Production','Event Highlight Reel',
    'Training and Tutorial Video','Real Estate Virtual Tour Video','Animated Infographic',
    'App Demo Screen Recording','Documentary Short Film Edit','Lyric Video Production',
    'Instagram Reels Package 10 videos','TikTok Video Content Creation','3D Animation for Product',
    '2D Character Animation','Logo Animation 3 versions','Video Ad for Google Display',
    'Testimonial Video Editing','Trade Show Booth Video Loop','E-learning Video Production',
    'Green Screen Video Compositing',
    'Financial Model for Startup','Investor Pitch Deck Financials','Bookkeeping Cleanup 6 months',
    'QuickBooks Setup and Training','Tax Return Preparation Business','Cash Flow Forecasting Model',
    'Payroll Setup and Administration','Financial Audit Support','Unit Economics Analysis',
    'SaaS Metrics Dashboard','Budget vs Actuals Template','Cap Table Management',
    'Due Diligence Financial Review','Grant Reporting and Compliance','Cost Reduction Analysis',
    'Pricing Strategy Analysis','Revenue Recognition Audit','Accounts Receivable Cleanup',
    'KPI Dashboard for CFO','Monthly Close Process Automation','Tax Credit Analysis',
    'Crypto Tax Accounting','GAAP Compliance Review','Franchise Financial Planning',
    'Real Estate Investment Analysis',
    'Draft SaaS Subscription Agreement','Privacy Policy and Terms of Service',
    'Employment Contract Template','NDA Review and Drafting','Trademark Registration Filing',
    'IP Assignment Agreement','GDPR Compliance Audit','Software License Agreement',
    'Contractor Agreement Drafting','Company Incorporation Documents','Shareholder Agreement',
    'Partnership Agreement Drafting','Freelance Contract Template','Cease and Desist Letter',
    'Vendor Contract Review','DMCA Takedown Notice','Terms of Use for Mobile App',
    'Data Processing Agreement','Commercial Lease Review','Non-Compete Agreement',
    'Content Licensing Agreement','API Terms and Conditions','Cookie Policy Update',
    'Crowdfunding Legal Documents','Stock Option Plan Documentation',
    'Set Up Zendesk Help Desk','Write 50 FAQ Help Articles','Live Chat Bot Configuration',
    'Customer Success Playbook','Onboarding Email Sequence','Support Ticket Triage and Tagging',
    'CSAT and NPS Survey Setup','Customer Journey Mapping','Create Support Video Tutorials',
    'Help Center Information Architecture','Voice of Customer Analysis','Churn Interview Scripting',
    'CRM Data Cleanup Salesforce','Support SLA Definition and Setup','Escalation Workflow Design',
    'Intercom Chatbot Flow Build','Knowledge Base Migration','Customer Feedback Analysis',
    'Support Training Materials','Community Forum Moderation Setup','Response Template Library',
    'Multi-language Support Translation','Support Analytics Dashboard','Customer Health Score Model',
    'VIP Customer Support Protocol',
    'PCB Design for IoT Device','Embedded Firmware Development','CAD Model for Mechanical Part',
    'PLC Programming for Factory','3D Printing Prototype Design','Drone Control System',
    'SCADA System Integration','Industrial Automation Script','Structural FEA Analysis',
    'Circuit Schematic Review','Thermal Analysis and Simulation','Robotics Path Planning',
    'Hydraulic System Design','HVAC System Load Calculation','Electrical Panel Design',
    'Signal Processing Algorithm','RF Circuit Design and Testing','Battery Management System',
    'Motor Control Firmware','CNC G-code Generation','Solar System Sizing and Design',
    'Predictive Maintenance System','Equipment Failure Root Cause Analysis',
    'Smart Home Hardware Prototype','Custom Sensor Calibration',
    'Virtual Assistant 40 hrs per week','Research Report on Industry Trends','Data Entry and Cleaning',
    'Excel Macro and Automation','PowerPoint Presentation Design','Event Planning and Coordination',
    'HR Policy Manual Writing','Podcast Editing and Publishing','Online Course Creation',
    'Community Management','Market Research Survey Design','Competitive Intelligence Report',
    'Transcription 10 hours audio','Social Media Account Management','Personal Branding Strategy',
    'Grant Application Writing','Business Plan Writing','Startup Pitch Coaching',
    'Mentorship Program Design','Workflow Automation Zapier Make','Project Management Support',
    'Investor Relations Deck','Supply Chain Risk Analysis','Leadership Training Curriculum',
    'Diversity and Inclusion Audit'
  ];

  cat_for_title text[] := ARRAY[
    'Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development','Web Development',
    'Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development','Mobile Development',
    'Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative','Design & Creative',
    'Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation','Writing & Translation',
    'Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO','Marketing & SEO',
    'Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI','Data Science & AI',
    'Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation','Video & Animation',
    'Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting','Finance & Accounting',
    'Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal','Legal',
    'Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support','Customer Support',
    'Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering','Engineering',
    'Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other','Other'
  ];

  skill_pool text[][] := ARRAY[
    ARRAY['React','TypeScript','Node.js','Next.js','CSS','REST API','PostgreSQL','Docker','AWS','GraphQL'],
    ARRAY['Swift','Kotlin','React Native','Flutter','Firebase','iOS','Android','Xcode','SQLite','Dart'],
    ARRAY['Figma','Adobe XD','Illustrator','Photoshop','Sketch','After Effects','Branding','Typography','Prototyping','InVision'],
    ARRAY['Content Writing','SEO Writing','Technical Writing','Copywriting','Editing','Translation','Proofreading','Blog Writing','UX Writing','Storytelling'],
    ARRAY['SEO','Google Ads','Facebook Ads','HubSpot','Mailchimp','Analytics','CRO','Link Building','Keyword Research','Social Media'],
    ARRAY['Python','TensorFlow','PyTorch','Scikit-learn','LangChain','OpenAI API','SQL','Spark','Pandas','MLflow'],
    ARRAY['Premiere Pro','After Effects','Final Cut Pro','Motion Graphics','3D Animation','DaVinci Resolve','Blender','Cinema 4D','Storyboarding','Color Grading'],
    ARRAY['QuickBooks','Excel','Financial Modeling','GAAP','Tax Accounting','Bookkeeping','FP&A','Xero','Payroll','Audit'],
    ARRAY['Contract Drafting','Legal Research','Compliance','IP Law','Corporate Law','GDPR','Privacy Law','Employment Law','Contract Review','Legal Writing'],
    ARRAY['Zendesk','Intercom','Customer Success','CRM','Documentation','Chat Support','CSAT','Salesforce','Helpdesk','Communication'],
    ARRAY['CAD','SolidWorks','PCB Design','Embedded Systems','MATLAB','Firmware','IoT','Automation','Circuit Design','FEA'],
    ARRAY['Project Management','Excel','Research','Virtual Assistant','PowerPoint','Zapier','Data Entry','Communication','Problem Solving','Organization']
  ];

  descriptions text[] := ARRAY[
    'We are looking for an experienced freelancer to help us deliver this project on time and within budget. You will work closely with our internal team and provide regular progress updates. Quality, communication, and attention to detail are essential.',
    'This is an exciting opportunity to work on a real product used by thousands of users. We need someone who can hit the ground running, understand requirements quickly, and deliver clean, maintainable work.',
    'Our team needs a specialist to take this project from concept to completion. You should have a portfolio of similar work and be available for daily check-ins. The project has a fixed scope with clear deliverables.',
    'We are a fast-growing startup looking for a talented freelancer to join us for this project. We value speed, quality, and proactivity. If you have done similar work before, we would love to see examples in your proposal.',
    'Looking for a reliable professional who can handle this independently with minimal hand-holding. Clear communication, meeting deadlines, and producing high-quality output are our top requirements. Budget is flexible for the right person.'
  ];

  i int; t_idx int; cat_nm text; proj_title text;
  sk_idx int; sel_skills text[]; skill1 text; skill2 text; skill3 text;
  bmin int; bmax int;
  deadline_ts timestamptz; created_ts timestamptz; status_val text;

BEGIN
  FOR i IN 1..5100 LOOP
    t_idx     := ((i * 7) % 300) + 1;
    cat_nm    := cat_for_title[t_idx];
    proj_title := all_titles[t_idx]
      || CASE WHEN i % 9 = 0  THEN ' — URGENT'
              WHEN i % 15 = 0 THEN ' (Long-term)'
              WHEN i % 19 = 0 THEN ' — High Budget'
              ELSE '' END;

    sk_idx := CASE cat_nm
      WHEN 'Web Development'       THEN 1 WHEN 'Mobile Development'    THEN 2
      WHEN 'Design & Creative'     THEN 3 WHEN 'Writing & Translation' THEN 4
      WHEN 'Marketing & SEO'       THEN 5 WHEN 'Data Science & AI'     THEN 6
      WHEN 'Video & Animation'     THEN 7 WHEN 'Finance & Accounting'  THEN 8
      WHEN 'Legal'                 THEN 9 WHEN 'Customer Support'      THEN 10
      WHEN 'Engineering'           THEN 11 ELSE 12
    END;

    skill1 := skill_pool[sk_idx][(i % 10) + 1];
    skill2 := skill_pool[sk_idx][((i * 3) % 10) + 1];
    skill3 := skill_pool[sk_idx][((i * 7) % 10) + 1];
    IF skill2 = skill1 THEN skill2 := skill_pool[sk_idx][(i % 10 + 1) % 10 + 1]; END IF;
    IF skill3 = skill1 OR skill3 = skill2 THEN skill3 := skill_pool[sk_idx][(i % 10 + 2) % 10 + 1]; END IF;
    sel_skills := ARRAY[skill1, skill2, skill3];

    -- Deterministic budget using only modulo on i (no 2D array slicing)
    bmin := CASE sk_idx
      WHEN 1  THEN 500  + (i * 97  % 2500)  WHEN 2  THEN 1000 + (i * 89  % 4000)
      WHEN 3  THEN 300  + (i * 71  % 1700)  WHEN 4  THEN 200  + (i * 61  % 1300)
      WHEN 5  THEN 500  + (i * 83  % 2500)  WHEN 6  THEN 2000 + (i * 113 % 6000)
      WHEN 7  THEN 500  + (i * 79  % 2500)  WHEN 8  THEN 500  + (i * 67  % 2000)
      WHEN 9  THEN 300  + (i * 53  % 1700)  WHEN 10 THEN 200  + (i * 47  % 1300)
      WHEN 11 THEN 1000 + (i * 103 % 4000)  ELSE 200 + (i * 43 % 1300)
    END;
    bmax := bmin + CASE sk_idx
      WHEN 1  THEN 2000 + (i * 41 % 3000)  WHEN 2  THEN 3000 + (i * 37 % 5000)
      WHEN 3  THEN 1000 + (i * 31 % 2000)  WHEN 4  THEN 800  + (i * 29 % 1500)
      WHEN 5  THEN 1500 + (i * 43 % 3000)  WHEN 6  THEN 4000 + (i * 59 % 6000)
      WHEN 7  THEN 1500 + (i * 53 % 3000)  WHEN 8  THEN 1500 + (i * 37 % 2500)
      WHEN 9  THEN 1000 + (i * 31 % 2000)  WHEN 10 THEN 800  + (i * 23 % 1500)
      WHEN 11 THEN 2000 + (i * 47 % 5000)  ELSE 800 + (i * 23 % 1500)
    END;

    status_val := CASE WHEN i % 10 < 8 THEN 'open' WHEN i % 10 = 8 THEN 'awarded' ELSE 'closed' END;
    created_ts := now() - (((i * 11) % 47) || ' hours')::interval - (((i * 7) % 59) || ' minutes')::interval;
    deadline_ts := CASE WHEN status_val = 'open' AND i % 5 <> 0
      THEN now() + ((((i * 13) % 27) + 3) || ' days')::interval ELSE NULL END;

    INSERT INTO freelance_projects (
      id, client_id, title, description, required_skills,
      budget_min, budget_max, deadline, category, status,
      awarded_bid_id, created_at, updated_at
    ) VALUES (
      gen_random_uuid(),
      client_ids[((i * 19) % array_length(client_ids, 1)) + 1],
      proj_title, descriptions[((i * 3) % 5) + 1], sel_skills,
      bmin, bmax, deadline_ts, cat_nm, status_val,
      NULL, created_ts, created_ts
    );
  END LOOP;
END $$;
