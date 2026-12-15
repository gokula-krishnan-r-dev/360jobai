
-- Step 1: Build template lookup table
CREATE TEMP TABLE fp_templates (
  idx        int PRIMARY KEY,
  title      text,
  descr      text,
  skills     text[],
  category   text,
  budget_min int,
  budget_max int
);

INSERT INTO fp_templates VALUES
(1,'Build a responsive e-commerce website','Looking for an experienced developer to build a fully responsive e-commerce platform with payment integration, product catalog, and admin dashboard.',ARRAY['React','TypeScript','Node.js','PostgreSQL','Stripe'],'Web Development',500,2000),
(2,'Develop a React Native mobile app','Need a skilled mobile developer to create a cross-platform app with user authentication, push notifications, and offline support.',ARRAY['React Native','iOS','Android','Firebase','Redux'],'Mobile Development',1000,5000),
(3,'Design a modern SaaS dashboard UI','Seeking a UI/UX designer to create a clean, modern dashboard for our SaaS product. Figma deliverables required.',ARRAY['Figma','UI/UX','Tailwind CSS','Prototyping'],'Design & Creative',300,1500),
(4,'Write SEO-optimized blog content','Require a content writer to produce 20 SEO-optimized blog posts on technology and business topics.',ARRAY['SEO','Content Writing','WordPress','Copywriting'],'Writing & Translation',200,800),
(5,'Create a machine learning prediction model','Looking for a data scientist to build a predictive model using historical sales data. Python preferred.',ARRAY['Python','Machine Learning','TensorFlow','pandas','scikit-learn'],'Data Science & AI',2000,8000),
(6,'Build a REST API with Node.js','Need a backend developer to create a scalable REST API with authentication, rate limiting, and documentation.',ARRAY['Node.js','Express','REST API','MongoDB','JWT'],'Web Development',800,3000),
(7,'Design a brand identity and logo','Seeking a brand designer to create a complete visual identity including logo, color palette, typography, and guidelines.',ARRAY['Logo Design','Illustrator','Photoshop','Branding'],'Design & Creative',500,2000),
(8,'Develop a WordPress plugin','Need a WordPress developer to build a custom plugin for subscription management and user roles.',ARRAY['WordPress','PHP','MySQL','Plugin Development'],'Web Development',300,1200),
(9,'Create explainer animation video','Looking for a motion designer to create a 2-minute explainer video for our product launch.',ARRAY['After Effects','Motion Design','Premiere Pro','Cinema 4D'],'Video & Animation',1000,4000),
(10,'Set up CI/CD pipeline on AWS','Seeking a DevOps engineer to set up automated CI/CD pipelines, monitoring, and infrastructure on AWS.',ARRAY['AWS','Docker','Kubernetes','CI/CD','Terraform'],'Engineering',2000,7000),
(11,'Build a real-time chat application','Need a full-stack developer to build a scalable real-time chat application with rooms, file sharing, and message history.',ARRAY['WebSockets','React','Node.js','Redis','Socket.io'],'Web Development',3000,10000),
(12,'Create a Python data scraping tool','Looking for a Python developer to build a data scraping tool that extracts product information from e-commerce sites.',ARRAY['Python','BeautifulSoup','Scrapy','Selenium','APIs'],'Data Science & AI',500,2500),
(13,'Design email marketing templates','Require an email marketing specialist to design responsive HTML email templates for our campaigns.',ARRAY['HTML Email','Mailchimp','Klaviyo','CSS','Responsive Design'],'Marketing & SEO',400,1500),
(14,'Build a booking and scheduling system','Need a developer to build a booking system with calendar integration, notifications, and payment processing.',ARRAY['React','Calendar API','Stripe','Node.js','PostgreSQL'],'Web Development',1500,6000),
(15,'Develop Shopify store with custom theme','Seeking a Shopify expert to customize an existing store theme and add advanced product filtering.',ARRAY['Shopify','Liquid','JavaScript','CSS','Shopify Apps'],'Web Development',800,3000),
(16,'Create a Flutter cross-platform app','Looking for a Flutter developer to build an iOS and Android app with GPS tracking and push notifications.',ARRAY['Flutter','Dart','Firebase','GPS','Push Notifications'],'Mobile Development',2000,8000),
(17,'Build an inventory management system','Need a developer to build an inventory system with barcode scanning, stock alerts, and reporting.',ARRAY['React','PostgreSQL','Barcode','Node.js','Excel Export'],'Web Development',1000,4000),
(18,'Write technical documentation','Seeking a technical writer to document a complex API and create developer onboarding guides.',ARRAY['Technical Writing','API Docs','Markdown','Confluence'],'Writing & Translation',200,1000),
(19,'Develop a blockchain smart contract','Need a Solidity developer to write and audit smart contracts for our DeFi protocol.',ARRAY['Solidity','Ethereum','Web3.js','Hardhat','DeFi'],'Other',3000,12000),
(20,'Create social media content strategy','Looking for a social media manager to develop and execute content strategy across multiple platforms.',ARRAY['Social Media','Content Strategy','Canva','Analytics'],'Marketing & SEO',500,2000),
(21,'Build a video streaming platform','Seeking a backend developer to build a scalable video platform with transcoding, CDN integration, and analytics.',ARRAY['Video Streaming','AWS S3','FFmpeg','React','Node.js'],'Web Development',5000,20000),
(22,'Develop a CRM system','Need a developer to build a CRM system with contact management, pipeline tracking, and email integration.',ARRAY['CRM','React','Node.js','Email Integration','Pipelines'],'Web Development',2000,8000),
(23,'Design an infographic series','Looking for an illustrator to create a series of data-driven infographics for our annual report.',ARRAY['Illustration','Infographics','Data Visualization','Figma'],'Design & Creative',300,1200),
(24,'Create a podcast editing workflow','Seeking an audio engineer to set up an automated podcast editing and publishing workflow.',ARRAY['Podcast Editing','Audacity','RSS','Audio Mastering'],'Video & Animation',500,2000),
(25,'Build a multi-tenant SaaS backend','Need a senior architect to design and build a multi-tenant backend supporting thousands of concurrent users.',ARRAY['Microservices','AWS','Multi-tenancy','Postgres','Redis'],'Web Development',10000,50000),
(26,'Develop a Chrome browser extension','Looking for a JavaScript developer to build a productivity Chrome extension with cloud sync.',ARRAY['JavaScript','Chrome Extension','React','IndexedDB','OAuth'],'Web Development',500,2000),
(27,'Create a data visualization dashboard','Need a data engineer to build interactive dashboards connecting to multiple data sources using D3.js.',ARRAY['D3.js','React','PostgreSQL','ETL','Charts'],'Data Science & AI',1500,5000),
(28,'Write a business plan document','Seeking a business consultant to write a comprehensive business plan for investor presentations.',ARRAY['Business Plan','Financial Modeling','Excel','PowerPoint'],'Finance & Accounting',1000,3000),
(29,'Build a food delivery app clone','Looking for a mobile developer to build a food delivery app with real-time tracking and restaurant portal.',ARRAY['React Native','Geolocation','Maps API','Node.js','Stripe'],'Mobile Development',3000,10000),
(30,'Develop a fintech payment gateway','Need a fintech developer to integrate multiple payment providers and handle currency conversion.',ARRAY['Payment Gateway','Stripe','Node.js','Currency','Security'],'Finance & Accounting',5000,15000),
(31,'Design a mobile app UI/UX','Seeking a designer to create a polished mobile app UI with animations and micro-interactions.',ARRAY['Figma','Animations','UI Design','Prototyping','User Testing'],'Design & Creative',800,3000),
(32,'Build a web scraper for leads','Need a developer to build an automated lead generation tool using web scraping and email enrichment.',ARRAY['Python','Web Scraping','Lead Generation','Email APIs'],'Data Science & AI',500,2500),
(33,'Create a custom Salesforce integration','Looking for a Salesforce developer to build a custom integration connecting our CRM with other tools.',ARRAY['Salesforce','Apex','REST API','Integration','SOQL'],'Web Development',2000,7000),
(34,'Develop an AI chatbot for customer support','Seeking an AI developer to build a conversational chatbot using LLMs for customer support automation.',ARRAY['LLM','OpenAI','Python','NLP','Chatbot'],'Data Science & AI',3000,10000),
(35,'Build a real estate listing website','Need a developer to build a real estate platform with MLS integration, map search, and mortgage calculator.',ARRAY['React','Maps API','MLS API','Node.js','PostgreSQL'],'Web Development',4000,15000),
(36,'Create a fitness tracking app','Looking for a mobile developer to create a fitness app with workout plans, progress tracking, and social features.',ARRAY['React Native','HealthKit','Charts','Firebase','Social Feed'],'Mobile Development',2000,8000),
(37,'Develop a travel booking platform','Seeking a full-stack developer to build a travel booking platform with hotel and flight search.',ARRAY['React','Flight API','Hotel API','Node.js','PostgreSQL'],'Web Development',5000,20000),
(38,'Build an online learning management system','Need a developer to build an LMS with course creation, progress tracking, quizzes, and certifications.',ARRAY['React','LMS','Video','Quizzes','Node.js'],'Web Development',3000,12000),
(39,'Create automated testing scripts','Looking for a QA engineer to write automated end-to-end tests using Playwright or Cypress.',ARRAY['Playwright','Cypress','QA','Automation','CI/CD'],'Engineering',800,3000),
(40,'Design a print-ready packaging template','Seeking a designer to create print-ready packaging templates for a new product line launch.',ARRAY['Illustrator','Packaging Design','Print','Dieline'],'Design & Creative',400,1500),
(41,'Build a job board platform','Need a developer to build a job board platform with applicant tracking and employer dashboards.',ARRAY['React','Job Board','ATS','Node.js','PostgreSQL'],'Web Development',4000,15000),
(42,'Develop a healthcare appointment app','Looking for a mobile developer to create a healthcare app for appointment booking and telemedicine.',ARRAY['React Native','Healthcare API','HIPAA','Telemedicine'],'Mobile Development',3000,10000),
(43,'Create a social networking site','Seeking a developer to build a social network with feeds, messaging, groups, and content moderation.',ARRAY['React','Social Feed','WebSockets','Node.js','Redis'],'Web Development',5000,20000),
(44,'Build a cryptocurrency trading bot','Need a developer to build a crypto trading bot with exchange API integration and backtesting.',ARRAY['Python','Crypto API','Trading Bot','Backtesting','Binance'],'Finance & Accounting',2000,8000),
(45,'Design a landing page for product launch','Looking for a designer to create a high-converting landing page for our software product launch.',ARRAY['Figma','Landing Page','Conversion Optimization','A/B Testing'],'Design & Creative',500,2000),
(46,'Develop a news aggregator app','Seeking a developer to build a news aggregator that curates articles using ML-based personalization.',ARRAY['Python','NLP','News API','Recommendation','React'],'Data Science & AI',2000,7000),
(47,'Create a customer onboarding flow','Need a UX designer to redesign the customer onboarding flow to improve activation rates.',ARRAY['UX Design','Figma','User Research','Wireframing'],'Design & Creative',800,3000),
(48,'Build an event management platform','Looking for a full-stack developer to build an event platform with ticketing and attendee management.',ARRAY['React','Ticketing','Stripe','Node.js','PostgreSQL'],'Web Development',3000,12000),
(49,'Develop a multi-language website','Seeking a developer to build a website with full multi-language support and RTL layouts.',ARRAY['i18n','React','RTL','Translation','Node.js'],'Web Development',1000,4000),
(50,'Create Google Ads campaign strategy','Need a Google Ads specialist to set up and manage campaigns with conversion tracking and optimization.',ARRAY['Google Ads','PPC','Analytics','Conversion Tracking','A/B Testing'],'Marketing & SEO',1000,4000);

-- Step 2: Seed 10,200 projects by joining generate_series with templates
INSERT INTO freelance_projects (
  client_id, title, description, required_skills,
  budget_min, budget_max, deadline, category, status, created_at, updated_at
)
SELECT
  -- Distribute among 5 employers
  (ARRAY[
    'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid,
    'e418e60e-08b0-47d2-9fdc-ce68c25a5d5c'::uuid,
    '2e953f2a-cb91-4d6a-8ac6-702ff87d10a2'::uuid,
    '8aa68a46-fd19-4774-b103-c4a5b57f1c46'::uuid,
    'c222acc8-cdb9-409a-9076-95f7e57c1abe'::uuid
  ])[(n % 5) + 1],
  t.title || CASE WHEN n < 50 THEN '' ELSE ' #' || (n / 50 + 1)::text END,
  t.descr,
  t.skills,
  t.budget_min + ((n % 5) * (t.budget_max - t.budget_min) / 10),
  t.budget_max + ((n % 3) * (t.budget_max - t.budget_min) / 8),
  -- Deadline only for open projects
  CASE WHEN (n % 20) != 0 AND (n % 10) != 0
    THEN (NOW() - ((n % 730 + 1) || ' days')::interval + ((14 + n % 76) || ' days')::interval)::date
    ELSE NULL
  END,
  t.category,
  CASE WHEN (n % 20) = 0 THEN 'closed' WHEN (n % 10) = 0 THEN 'awarded' ELSE 'open' END,
  NOW() - ((n % 730 + 1) || ' days')::interval,
  NOW() - ((n % 730 + 1) || ' days')::interval + interval '1 hour'
FROM generate_series(0, 10199) AS n
JOIN fp_templates t ON t.idx = (n % 50) + 1;

DROP TABLE fp_templates;
