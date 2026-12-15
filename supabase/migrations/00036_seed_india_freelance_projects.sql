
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
    '591cb4e4-d45b-4e92-a543-9b70ae7c71a2','35cc574f-82bf-4aef-865d-9fb4a9e488f9'
  ];

  india_cities text[] := ARRAY[
    'Mumbai','Delhi','Bangalore','Hyderabad','Chennai','Pune','Kolkata','Ahmedabad',
    'Jaipur','Surat','Lucknow','Nagpur','Indore','Thane','Bhopal','Noida',
    'Gurugram','Visakhapatnam','Patna','Vadodara','Coimbatore','Kochi','Chandigarh',
    'Guwahati','Ranchi','Bhubaneswar','Mysuru','Thiruvananthapuram','Amritsar',
    'Ludhiana','Agra','Varanasi','Nashik','Aurangabad','Rajkot','Jodhpur',
    'Madurai','Raipur','Remote India','Pan India'
  ];

  categories text[] := ARRAY[
    'Web Development','Mobile Development','Design & Creative','Writing & Translation',
    'Marketing & SEO','Data Science & AI','Video & Animation','Finance & Accounting',
    'Legal','Customer Support','Engineering','Other'
  ];

  titles text[][] := ARRAY[
    -- Web Development (1-25)
    ARRAY[
      'Build Matrimonial Website with Kundali Matching','Develop GST-compliant Billing Software',
      'E-commerce Website for Sarees and Ethnic Wear','Railway Ticket Booking Clone (IRCTC-style)',
      'Real Estate Portal for Indian Properties','Online Tutoring Platform for JEE/NEET',
      'Food Delivery App Backend (Zomato-style)','Microfinance Loan Management System',
      'Hospital Management System for Indian Clinic','React Dashboard for CA Firm',
      'E-governance Portal for Municipality','Digital Library for Regional Language Books',
      'Voter Registration Portal Integration','Job Portal for Tier 2 City Companies',
      'WhatsApp Business API Integration','Chatbot for Indian Bank Customer Service',
      'UPI Payment Integration for E-commerce','Multi-language Website (Hindi + English)',
      'NGO Donation Portal with 80G Tax Receipt','Farmers Market Direct-to-Consumer Platform',
      'Coaching Institute Management System','Online Grocery Delivery Website',
      'Temple Trust Management Portal','B2B Wholesale Marketplace for India',
      'Legal Case Management System for Advocate'
    ],
    -- Mobile Development (26-50)
    ARRAY[
      'Android App for Auto Rickshaw Booking','UPI-based Expense Tracker App',
      'Vernacular Language Learning App (Hindi/Tamil/Telugu)','IPL Fantasy Cricket App',
      'Aadhaar-based KYC Verification App','Train PNR Status Tracking App',
      'Ayurveda and Home Remedies App','Street Food Finder App for Cities',
      'Women Safety App with SOS Feature','Gold Rate Tracker and Alert App',
      'MGNREGA Worker Attendance App','Kisan (Farmer) Advisory App',
      'Mutual Fund SIP Calculator App','School Fee Management App',
      'Horoscope and Astrology App','Bus Route Finder for Indian Cities',
      'Bike Taxi Booking App (Rapido-style)','Property Rental App for PG/Hostel',
      'E-rickshaw Fleet Management App','Corona Vaccination Certificate App',
      'Smart Meter Reading App for DISCOM','Micro-lending App for Rural India',
      'Jewellery Cataloguing App for Retailers','Government Scheme Eligibility App',
      'Religious Event Management App'
    ],
    -- Design & Creative (51-75)
    ARRAY[
      'Festival Poster Design (Diwali, Holi, Navratri)','Wedding Card Design in Indian Style',
      'Brand Identity for Indian Startup','Packaging Design for Organic Spices',
      'Temple Trust Annual Report Design','UI Design for Indian Fintech App',
      'Saree E-commerce Product Photography Edit','Political Campaign Poster Design',
      'Regional Language Magazine Layout','Rangoli Pattern Illustration Set',
      'Traditional Motif Icon Set (50 icons)','Bollywood-style Movie Poster Parody',
      'NGO Awareness Campaign Branding','School Annual Day Yearbook Design',
      'App Redesign for Indian Government Portal','Restaurant Menu Design (Vegetarian Focus)',
      'IPO Investor Presentation Design','Ayurvedic Brand Visual Identity',
      'Social Media Templates for Festival Season','3D Render for Real Estate Brochure',
      'Infographic on Indian Economy Trends','Children Book Illustration in Madhubani Style',
      'Company Profile Booklet Design','Startup Pitch Deck for Indian Investors',
      'Logo and Branding for Chai Startup'
    ],
    -- Writing & Translation (76-100)
    ARRAY[
      'Hindi to English Website Translation','English to Tamil App Localization',
      'English to Telugu Legal Document Translation','GST Compliance Guide Writing',
      'SEBI IPO Prospectus Editing','Startup Blog Content (Indian market focus)',
      'Ayurveda Product Description Writing','FSSAI Compliance Documentation',
      'School Curriculum Content Writing (CBSE)','Government Tender Document Writing',
      'Bollywood Review Blog Posts','Regional Language Subtitle Writing',
      'IT Services Company Brochure Copy','Fintech App UX Microcopy (Hindi)',
      'Annual Report Narrative for Indian Corp','LinkedIn Content for Startup Founders',
      'Travel Blog About Indian Heritage Sites','Farmer Advisory Newsletter Writing',
      'Healthcare Blog for Indian Audience','Matrimonial Profile Writing Service',
      'NGO Grant Proposal Writing','Real Estate Property Description Writing',
      'E-learning Content for Competitive Exams','Legal Disclaimer Translation (EN to HI)',
      'Product Manual Translation (EN to Marathi)'
    ],
    -- Marketing & SEO (101-125)
    ARRAY[
      'Google Ads for Indian E-commerce Store','Facebook Ads for Coaching Institute',
      'Instagram Marketing for Ethnic Wear Brand','SEO for Indian Real Estate Website',
      'YouTube Channel Growth for EdTech','WhatsApp Marketing Campaign Setup',
      'Influencer Outreach for Indian FMCG','Amazon India Listing Optimization',
      'Flipkart Seller Account Management','Meesho Dropship Store Setup',
      'Digital Marketing for Jewellery Brand','Local SEO for Restaurant Chain',
      'App Store Optimization for Indian Apps','Content Marketing for SaaS Startup',
      'LinkedIn B2B Lead Generation for IT','Email Campaign for Mutual Fund App',
      'Referral Program Setup for Fintech','Google My Business Optimization',
      'Social Media for Ayurvedic Brand','Festival Season Campaign Strategy',
      'OTT Platform Content Marketing','EdTech Performance Marketing',
      'PR Outreach for India Startup Launch','Podcast Marketing for Business Show',
      'Regional Language Social Media (Hindi/Tamil)'
    ],
    -- Data Science & AI (126-150)
    ARRAY[
      'Crop Yield Prediction Model for Farmers','Indian Stock Market Prediction Model',
      'Fraud Detection for UPI Transactions','NLP for Indian Regional Languages',
      'Sentiment Analysis of Bollywood Reviews','GST Data Analytics Dashboard',
      'Customer Churn for Indian Telecom','Air Quality Index Prediction (India)',
      'Road Accident Hotspot Analysis India','Aadhaar Deduplication Algorithm',
      'Electoral Data Analysis Tool','E-commerce Recommendation Engine',
      'Healthcare Diagnosis AI for Rural India','Credit Scoring for Microfinance',
      'Railway Delay Prediction System','IPL Match Outcome Prediction',
      'Agri Price Forecasting for Mandis','ML Pipeline for Bank Loan Approval',
      'Power Consumption Analytics for DISCOM','Generative AI Chatbot in Hindi',
      'Property Valuation Model for Indian Cities','Resume Parser for Indian Job Portal',
      'Tax Filing Assistant (ITR) AI Tool','NEET Rank Prediction Model',
      'Smart City Data Dashboard Build'
    ],
    -- Video & Animation (151-175)
    ARRAY[
      'Product Demo Video for Indian Startup','Explainer Video in Hindi (2 min)',
      'Wedding Highlight Reel Editing','YouTube Short Content Creation',
      'NGO Awareness Short Film Edit','Diwali Ad Video for E-commerce',
      'Political Campaign Video Editing','Real Estate Virtual Tour Video',
      'EdTech Animated Explainer Video','Bollywood-style Music Video Edit',
      'Corporate Training Video Production','Traditional Dance Performance Edit',
      'Instagram Reels Package for Brand','Festival Promotional Video (30 sec)',
      'Documentary Short on Indian Craft','2D Animation for School App',
      'Logo Animation in Bollywood Style','Temple Tour Virtual Video',
      'Startup Pitch Video Production','GovTech Explainer for Citizens',
      'Podcast Video Editing (Hindi)','Social Media Story Pack (15 videos)',
      'Motion Graphics for News Channel','Cricket Match Highlight Edit',
      '3D Render Video for Real Estate'
    ],
    -- Finance & Accounting (176-200)
    ARRAY[
      'GST Filing and Compliance Setup','ITR Filing for Startup (CA Services)',
      'QuickBooks Setup for Indian SME','Tally ERP Data Migration',
      'Company Incorporation (Pvt Ltd) Support','FSSAI License Application Help',
      'Startup India Registration Assistance','MCA ROC Filing Support',
      'Financial Model for Series A Fundraise','Unit Economics for Indian D2C Brand',
      'Bookkeeping for E-commerce Seller','Payroll Setup for Small Company',
      'CA-certified Balance Sheet Preparation','Tax Audit Support (44AB)',
      'ESOP Design for Indian Startup','Import Export IEC Registration',
      'TDS Return Filing Quarterly','Due Diligence for Indian Acquisition',
      'NRI Tax Advisory','Budget Preparation for NGO',
      'Cost Accounting for Manufacturing Unit','Crypto Tax Filing in India',
      'Cap Table for Indian Startup','Angel Investment Term Sheet Review',
      'Accounts Receivable Cleanup for SME'
    ],
    -- Legal (201-225)
    ARRAY[
      'Founder Agreement for Indian Startup','IP Assignment Under Indian Patent Act',
      'GDPR + IT Act Compliance Audit','Employment Contract (Indian Labour Law)',
      'Vendor Agreement for Indian SME','Privacy Policy for Indian App',
      'Trademark Filing with IPINDIA','FEMA Compliance for Foreign Investment',
      'Franchise Agreement Drafting','Lease Agreement for Commercial Property',
      'MoU Drafting for Indian Partnership','Consumer Complaint Legal Reply',
      'Software Licensing Agreement India','NDA for Indian IT Services Company',
      'Startup Shareholders Agreement','Online Gaming Legal Compliance India',
      'SEBI Compliance for Fintech','Food Safety FSSAI Legal Documentation',
      'E-commerce Returns Policy Drafting','GST Dispute Legal Assistance',
      'Court Petition Drafting','Company Law Compliance Checklist',
      'Arbitration Clause Drafting','Employment Dispute Advisory',
      'Real Estate Sale Agreement Drafting'
    ],
    -- Customer Support (226-250)
    ARRAY[
      'Hindi-English Bilingual Support Setup','Zendesk for Indian E-commerce',
      'WhatsApp Support Bot for SME','Customer Support SOP Writing',
      'IVR Script Writing for Call Centre','Amazon Seller Support Management',
      'Flipkart Returns Resolution Support','Customer Journey Map for Fintech App',
      'Help Centre Articles (Hindi + English)','CSAT Survey Setup for Indian Brand',
      'CRM Setup for Indian SME (Zoho CRM)','Escalation Workflow for BPO',
      'Training Manual for Support Team','Chat Support for EdTech Platform',
      'Grievance Redressal SOP Writing','Customer Onboarding Flow Design',
      'Support Ticket Classification AI','Knowledge Base for Indian Bank App',
      'Regional Language FAQ Writing','Community Forum Moderation India',
      'Loyalty Program Support Setup','Returns Policy Communication',
      'Voice Support Quality Audit','Social Media Customer Care Setup',
      'NPS Survey and Analysis India'
    ],
    -- Engineering (251-275)
    ARRAY[
      'Solar Panel System Design for Rooftop','EV Charging Station Circuit Design',
      'Structural Design for Residential Building','Water Treatment Plant Design',
      'PCB Design for Smart Meter','Industrial Automation for MSME',
      'HVAC Design for Commercial Building','Sewage Treatment Plant Drawing',
      'Electrical Layout for Factory','IoT Device for Agriculture (Soil Sensor)',
      'CAD Drawing for Mechanical Parts','Drone Design for Agriculture Spraying',
      'Rainwater Harvesting System Design','Traffic Signal Controller Programming',
      'Cold Storage Refrigeration Design','BMS for Smart Building India',
      'PLC Programming for Assembly Line','Fire Safety System Design',
      'Wind Energy Feasibility Study','Biogas Plant Design for Village',
      'GPS Tracker Hardware for Fleet','Smart Irrigation System IoT',
      'Railway Signaling System Audit','Lift Installation Drawing India',
      'Pressure Vessel Engineering Calculation'
    ],
    -- Other (276-300)
    ARRAY[
      'Virtual Assistant for Indian CA Firm','Data Entry for Indian E-commerce',
      'Excel MIS Report Automation','Competitive Analysis of Indian EdTech',
      'Business Plan for Indian Startup','Market Research on Indian FMCG',
      'HR Policy for Indian Company','Online Teaching Content Creation',
      'Event Management for Corporate India','Podcast Editing in Hindi',
      'Grant Proposal for Indian NGO','Government Tender Research',
      'LinkedIn Profile Optimisation','Pan India Market Survey Design',
      'Industry Report on Indian Healthcare','Startup Pitch Coaching India',
      'Community Manager for Startup India','Workflow Automation with Zapier',
      'Transcription of Hindi Interviews','Diversity Audit for Indian Corp',
      'Personal Branding for Indian CEO','Investor Research for Indian Startup',
      'Operations Manual for Restaurant Chain','Supply Chain Audit for Manufacturer',
      'Business Expansion Strategy for Tier 2 India'
    ]
  ];

  skill_pool text[][] := ARRAY[
    ARRAY['React','Node.js','PHP','MySQL','Laravel','Django','TypeScript','REST API','AWS','Docker'],
    ARRAY['Android','Java','Kotlin','Flutter','Firebase','React Native','iOS','Swift','SQLite','Dart'],
    ARRAY['Figma','Illustrator','Photoshop','CorelDRAW','Canva','After Effects','Sketch','Branding','Typography','InDesign'],
    ARRAY['Hindi Writing','Tamil Translation','Telugu Translation','English Writing','Content Writing','SEO Writing','Technical Writing','Proofreading','Editing','Copywriting'],
    ARRAY['SEO','Google Ads','Facebook Ads','Instagram Marketing','WhatsApp Marketing','Amazon SEO','Content Marketing','Email Marketing','Influencer Marketing','Analytics'],
    ARRAY['Python','Machine Learning','TensorFlow','NLP','Data Analysis','SQL','Pandas','Scikit-learn','OpenAI API','R'],
    ARRAY['Premiere Pro','After Effects','Final Cut Pro','DaVinci Resolve','Motion Graphics','Blender','3D Animation','YouTube Editing','Reels','Storyboarding'],
    ARRAY['Tally','QuickBooks','GST','Tax Accounting','Financial Modeling','Excel','Bookkeeping','SEBI Compliance','Payroll','Audit'],
    ARRAY['Indian Contract Law','GDPR','IP Law','Company Law','Labour Law','FEMA','GST Law','Compliance','Contract Drafting','Legal Research'],
    ARRAY['Zendesk','Hindi Support','CRM','Zoho','WhatsApp Bot','Customer Success','IVR','CSAT','Documentation','Call Centre'],
    ARRAY['AutoCAD','SolidWorks','Electrical Design','HVAC','PCB Design','IoT','Embedded Systems','PLC','Civil Engineering','Structural Design'],
    ARRAY['Excel','Research','Data Entry','Virtual Assistant','PowerPoint','Zapier','Hindi','Communication','Project Management','Organization']
  ];

  descriptions text[] := ARRAY[
    'Looking for a skilled Indian freelancer for this project. Preference for someone familiar with Indian market requirements, local regulations, and who can communicate in English and/or Hindi. Timely delivery and quality output are essential.',
    'We are an Indian startup/SME looking for a talented freelancer to help us grow. This project is ideal for someone with hands-on experience working with Indian businesses, payment systems (UPI, Razorpay), and local compliance requirements.',
    'This project requires a specialist with deep understanding of the Indian digital landscape. Knowledge of local regulations (GST, IT Act, FSSAI, etc.), regional languages, and Indian consumer behaviour will be a strong advantage.',
    'We need a professional who can deliver high-quality work tailored for the Indian audience. Budget is in INR and flexible for the right candidate. Knowledge of Indian holidays, festivals, and business culture appreciated.',
    'Fast-growing Indian company seeking a freelancer for this project. We value speed, communication, and quality. Experience working with Indian clients or on India-focused projects is a big plus. Payments via bank transfer/UPI.'
  ];

  i int; t_idx int; cat_idx int; sk_idx int;
  cat_nm text; proj_title text; sel_skills text[];
  skill1 text; skill2 text; skill3 text;
  bmin int; bmax int; status_val text;
  created_ts timestamptz; deadline_ts timestamptz;
  city text;
BEGIN
  FOR i IN 1..3200 LOOP
    cat_idx   := ((i * 7) % 12) + 1;
    t_idx     := ((i * 3) % 25) + 1;
    cat_nm    := categories[cat_idx];
    city      := india_cities[((i * 11) % array_length(india_cities, 1)) + 1];

    proj_title := titles[cat_idx][t_idx]
      || ' (' || city || ')'
      || CASE WHEN i % 9 = 0 THEN ' — URGENT' WHEN i % 15 = 0 THEN ' — High Budget' ELSE '' END;

    sk_idx := cat_idx;
    skill1 := skill_pool[sk_idx][(i % 10) + 1];
    skill2 := skill_pool[sk_idx][((i * 3) % 10) + 1];
    skill3 := skill_pool[sk_idx][((i * 7) % 10) + 1];
    IF skill2 = skill1 THEN skill2 := skill_pool[sk_idx][(i % 10 + 1) % 10 + 1]; END IF;
    IF skill3 = skill1 OR skill3 = skill2 THEN skill3 := skill_pool[sk_idx][(i % 10 + 2) % 10 + 1]; END IF;
    sel_skills := ARRAY[skill1, skill2, skill3];

    -- INR budget ranges
    bmin := CASE cat_idx
      WHEN 1  THEN 5000  + (i * 97  % 20000)
      WHEN 2  THEN 8000  + (i * 89  % 30000)
      WHEN 3  THEN 3000  + (i * 71  % 15000)
      WHEN 4  THEN 2000  + (i * 61  % 12000)
      WHEN 5  THEN 5000  + (i * 83  % 20000)
      WHEN 6  THEN 15000 + (i * 113 % 50000)
      WHEN 7  THEN 5000  + (i * 79  % 20000)
      WHEN 8  THEN 3000  + (i * 67  % 15000)
      WHEN 9  THEN 2500  + (i * 53  % 12000)
      WHEN 10 THEN 2000  + (i * 47  % 10000)
      WHEN 11 THEN 8000  + (i * 103 % 35000)
      ELSE         1500  + (i * 43  % 10000)
    END;
    bmax := bmin + CASE cat_idx
      WHEN 1  THEN 15000 + (i * 41 % 20000)
      WHEN 2  THEN 20000 + (i * 37 % 30000)
      WHEN 3  THEN 8000  + (i * 31 % 15000)
      WHEN 4  THEN 6000  + (i * 29 % 10000)
      WHEN 5  THEN 10000 + (i * 43 % 20000)
      WHEN 6  THEN 30000 + (i * 59 % 50000)
      WHEN 7  THEN 10000 + (i * 53 % 20000)
      WHEN 8  THEN 8000  + (i * 37 % 15000)
      WHEN 9  THEN 7000  + (i * 31 % 12000)
      WHEN 10 THEN 5000  + (i * 23 % 10000)
      WHEN 11 THEN 15000 + (i * 47 % 35000)
      ELSE         5000  + (i * 23 % 10000)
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
