-- Seed realistic bids on the 12 most-recently-created open projects
-- Uses real job_seeker IDs already in the profiles table
-- Each project gets 4–15 bids from different freelancers, creating Hot Bids data

DO $$
DECLARE
  -- Real job_seeker profile IDs
  js1  uuid := 'd36fd4d9-a389-4203-b0bf-9fb6b5597f80';
  js2  uuid := '23282324-e0c3-44db-8345-ea717d09588e';
  js3  uuid := 'b02e1775-c022-4075-828d-d26de813f08c';
  js4  uuid := '67eaddd2-49b2-4cb1-b13a-9997d24d5c0e';
  js5  uuid := '71144e2d-a26a-4035-8505-96d0381b66ec';
  js6  uuid := '7b6265ea-8592-44e9-8d85-c422de27ec38';
  js7  uuid := '69391f3d-058d-4964-97d1-10bff186d317';
  js8  uuid := '3c207bc0-e4b2-421a-807c-4383590890d6';
  js9  uuid := '41af7357-d6b1-48de-8b3c-49a68c677319';
  js10 uuid := '1cca22c3-6617-4c92-b6c2-13b83482e196';

  -- Top 12 most-recent open project IDs
  p1  uuid := 'c1345ec9-61b7-45f0-ad53-c22a1887f629';  -- Industry Report on Indian Healthcare
  p2  uuid := '70a6c51b-bf9c-48bb-9041-2c6b5b99bf8e';  -- Live Chat Bot Configuration
  p3  uuid := '233ea478-b911-47d7-9900-6658d42d660a';  -- Escalation Workflow for BPO
  p4  uuid := 'ef2a67b5-bb8b-4d28-8bc4-50a12d8522c0';  -- E-book Writing and Editing
  p5  uuid := 'ca8d9484-57e2-450f-86e9-f47dbd8c3858';  -- CRM Setup for Indian SME
  p6  uuid := '4a1df38e-3a4d-4bc2-9c06-162f65ae09df';  -- Support SLA Definition
  p7  uuid := '3df091f4-d395-404c-b759-f70fd14221e7';  -- Instagram Marketing
  p8  uuid := '5e7887af-a6bb-444b-bbc3-f4dd6f282316';  -- Develop multi-language website
  p9  uuid := '80b90671-300e-413b-b321-832fa949b9d6';  -- Insurance Quote Comparison Engine
  p10 uuid := 'f4b6ccdd-2fb3-4962-9e5e-dab9b3364a8a';  -- Wearable App Development
  p11 uuid := '0267fe8b-154f-4f8e-8f9e-259601d9aa72';  -- NGO Awareness Campaign Branding
  p12 uuid := '9fad8403-86e1-45c4-b789-a7c87ab78765';  -- Travel Booking App

BEGIN
  -- p1: 12 bids (ON FIRE) — Industry Report on Indian Healthcare (budget 9559–22358)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p1, js1,  18500, 14, 'I have 5 years of healthcare industry research experience. Can deliver a comprehensive 40-page report with data visualizations.', 'pending', now() - interval '2 hours'),
    (p1, js2,  20000, 10, 'Healthcare domain expert here. I have worked with Apollo Hospitals and Fortis on market reports.', 'pending', now() - interval '1 hour 45 minutes'),
    (p1, js3,  17000, 18, 'Experienced researcher with published work in Indian healthcare sector. Deliverable includes executive summary and regional breakdown.', 'pending', now() - interval '1 hour 30 minutes'),
    (p1, js4,  19500, 12, 'MBA in Healthcare Management + 3 years consulting. Will include competitive landscape analysis.', 'pending', now() - interval '1 hour 10 minutes'),
    (p1, js5,  16800, 20, 'Senior research analyst. Past clients include KPMG India and Deloitte healthcare division.', 'pending', now() - interval '55 minutes'),
    (p1, js6,  21000, 8,  'Premium report with primary data collection via interviews with 20 healthcare professionals included.', 'pending', now() - interval '40 minutes'),
    (p1, js7,  15500, 25, 'Cost-effective option. I deliver structured reports with 50+ data sources and peer-reviewed citations.', 'pending', now() - interval '30 minutes'),
    (p1, js8,  22000, 7,  'Fastest turnaround. Team of 3 researchers ready to start immediately. Includes infographic summary.', 'pending', now() - interval '20 minutes'),
    (p1, js9,  18000, 15, 'Healthcare analyst with PharmaCon and Max Healthcare experience. Can include policy implications section.', 'pending', now() - interval '15 minutes'),
    (p1, js10, 19200, 11, 'Bilingual (English/Hindi) report with Hyderabad-specific market sizing and forecast model.', 'pending', now() - interval '8 minutes'),
    (p1, js1,  17500, 16, 'Updated bid: reducing price after reviewing scope. Will include 3 revision rounds.', 'pending', now() - interval '4 minutes'),
    (p1, js3,  16500, 17, 'Revised bid with additional primary research component. Full methodology appendix included.', 'pending', now() - interval '1 minute')
  ON CONFLICT DO NOTHING;

  -- p2: 8 bids (HOT) — Live Chat Bot Configuration (budget 467–2570)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p2, js2,  2200, 5,  'Certified Intercom and Drift expert. Will configure triggers, automated flows, and hand-off rules.', 'pending', now() - interval '3 hours'),
    (p2, js3,  1800, 7,  'I have set up chatbots for 30+ SaaS companies. Fast delivery, full testing included.', 'pending', now() - interval '2 hours 30 minutes'),
    (p2, js4,  2400, 4,  'Premium setup with NLP intent training and analytics dashboard configuration.', 'pending', now() - interval '2 hours'),
    (p2, js5,  1500, 10, 'Budget-friendly option. Covers basic flows, FAQ bot, and lead capture sequences.', 'pending', now() - interval '1 hour 30 minutes'),
    (p2, js6,  2100, 6,  'Zendesk/Freshchat specialist. Will also set up escalation to human agents.', 'pending', now() - interval '1 hour'),
    (p2, js7,  1950, 8,  'Chatbot flow architect with 4 years experience. Includes A/B testing setup.', 'pending', now() - interval '45 minutes'),
    (p2, js8,  2300, 5,  'Full Tidio/LiveChat/Intercom configuration with CRM integration and Slack notifications.', 'pending', now() - interval '20 minutes'),
    (p2, js9,  2000, 7,  'Experienced in configuring bots that reduce support tickets by 40%. Portfolio available.', 'pending', now() - interval '5 minutes')
  ON CONFLICT DO NOTHING;

  -- p3: 10 bids (ON FIRE) — Escalation Workflow for BPO (budget 4289–15090)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p3, js1,  12000, 10, 'BPO process consultant with 7 years designing escalation matrices for Tier-1 call centres.', 'pending', now() - interval '4 hours'),
    (p3, js2,  13500, 8,  'Worked with Concentrix and WNS on similar escalation frameworks. Deliverable includes SOP documents.', 'pending', now() - interval '3 hours 30 minutes'),
    (p3, js3,  11000, 14, 'COPC-certified process designer. Will map current state, design future state, and provide training deck.', 'pending', now() - interval '3 hours'),
    (p3, js4,  14000, 7,  'Express delivery. Includes escalation workflow diagram, RACI matrix, and threshold definitions.', 'pending', now() - interval '2 hours 30 minutes'),
    (p3, js5,  10500, 16, 'Cost-optimized solution. Covers L1/L2/L3 escalation with SLA breach alerts.', 'pending', now() - interval '2 hours'),
    (p3, js6,  13000, 9,  'Six Sigma Black Belt. Will document escalation flows in Visio/Lucidchart with process metrics.', 'pending', now() - interval '1 hour 30 minutes'),
    (p3, js7,   9800, 18, 'Junior consultant rate with senior review. Full documentation package included.', 'pending', now() - interval '1 hour'),
    (p3, js8,  14500, 6,  'Fastest option. Team of 2 BPO experts. Will conduct stakeholder interviews as part of discovery.', 'pending', now() - interval '45 minutes'),
    (p3, js9,  11500, 13, 'Operations lead at Raipur BPO for 3 years. Knows local context well.', 'pending', now() - interval '20 minutes'),
    (p3, js10, 12800, 10, 'Includes change management guide and a 30-day post-implementation review session.', 'pending', now() - interval '5 minutes')
  ON CONFLICT DO NOTHING;

  -- p4: 6 bids (HOT) — E-book Writing and Editing (budget 1316–2840)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p4, js3,  2500, 12, 'Published author with 5 e-books on Amazon. Specialise in business and self-help genres.', 'pending', now() - interval '5 hours'),
    (p4, js4,  2200, 15, 'Content writer + editor with 400+ clients. Includes 3 revision rounds and SEO-optimised formatting.', 'pending', now() - interval '4 hours'),
    (p4, js5,  1800, 20, 'Affordable professional writing. Strong research skills and clean, engaging prose.', 'pending', now() - interval '3 hours'),
    (p4, js6,  2700, 10, 'Premium package: writing + editing + cover design + PDF/EPUB formatting.', 'pending', now() - interval '2 hours'),
    (p4, js7,  2000, 17, 'Ghostwriter with NDA compliance. 3 published e-books delivered to Udemy instructors.', 'pending', now() - interval '1 hour'),
    (p4, js8,  2400, 13, 'English literature graduate + 6 years technical writing. Specialise in long-form digital content.', 'pending', now() - interval '15 minutes')
  ON CONFLICT DO NOTHING;

  -- p5: 9 bids (ON FIRE) — CRM Setup for Indian SME (budget 11165–20650)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p5, js1,  17500, 14, 'Zoho CRM Gold Partner. Have configured CRM for 80+ Indian SMEs including FMCG, retail, and services.', 'pending', now() - interval '6 hours'),
    (p5, js2,  19000, 10, 'Certified Zoho consultant with CRMPlus certification. Includes data migration, user training, and 30-day support.', 'pending', now() - interval '5 hours'),
    (p5, js3,  15000, 18, 'Implemented Zoho for SMEs in Odisha and Bengal. Can travel to Bhubaneswar for on-site setup if needed.', 'pending', now() - interval '4 hours'),
    (p5, js4,  18000, 12, 'Full implementation: workflows, pipelines, email sequences, integration with WhatsApp Business.', 'pending', now() - interval '3 hours'),
    (p5, js5,  14000, 20, 'Budget option. Core CRM setup with sales pipeline, contact management, and basic automation.', 'pending', now() - interval '2 hours 30 minutes'),
    (p5, js6,  20000, 8,  'Enterprise-grade setup. Includes BI dashboards, forecasting module, and API integration with Tally.', 'pending', now() - interval '2 hours'),
    (p5, js7,  13500, 22, 'Junior Zoho admin with senior oversight. Cost-effective for startups and micro-SMEs.', 'pending', now() - interval '1 hour 30 minutes'),
    (p5, js9,  16500, 14, 'Built custom Zoho CRM modules for 15+ Indian clients. Includes blueprint automation setup.', 'pending', now() - interval '40 minutes'),
    (p5, js10, 17000, 13, 'ZOHO ONE implementation specialist. Will also set up Zoho Books integration for seamless invoicing.', 'pending', now() - interval '10 minutes')
  ON CONFLICT DO NOTHING;

  -- p6: 5 bids (HOT) — Support SLA Definition (budget 698–2580)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p6, js2,  2200, 7,  'ITIL-certified service delivery expert. Will define SLAs, OLAs, and escalation thresholds aligned to business objectives.', 'pending', now() - interval '3 hours'),
    (p6, js4,  1900, 10, 'Designed SLA frameworks for Flipkart support ops. Deliverable includes SLA document, metrics dashboard setup.', 'pending', now() - interval '2 hours'),
    (p6, js6,  2400, 5,  'Fast delivery. Includes SLA policy doc, breach alert configuration in Freshdesk/Zendesk, and training session.', 'pending', now() - interval '1 hour 30 minutes'),
    (p6, js8,  1700, 12, 'Affordable SLA design with ticketing system configuration. Works with Zoho Desk, Freshdesk, Jira.', 'pending', now() - interval '45 minutes'),
    (p6, js10, 2100, 8,  'Customer success manager background. Will benchmark SLAs against industry standards before finalising.', 'pending', now() - interval '15 minutes')
  ON CONFLICT DO NOTHING;

  -- p7: 11 bids (ON FIRE) — Instagram Marketing for Ethnic Wear Brand (budget 9672–24984)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p7, js1,  20000, 30, 'Fashion-focused digital marketer. Managed Instagram for 5 ethnic wear brands including Manyavar affiliate pages.', 'pending', now() - interval '8 hours'),
    (p7, js2,  22000, 25, 'Social media strategist with 200K+ combined follower growth for fashion clients in the last 12 months.', 'pending', now() - interval '7 hours'),
    (p7, js3,  18000, 30, 'Content + ads specialist for Indian D2C fashion brands. Includes Reels production (6 per month).', 'pending', now() - interval '6 hours'),
    (p7, js4,  24000, 20, 'Premium end-to-end management: content calendar, Reels, carousel posts, story sequences, influencer outreach.', 'pending', now() - interval '5 hours'),
    (p7, js5,  15000, 30, 'Budget option: 3-month growth plan with organic + paid strategy for Ranchi market targeting.', 'pending', now() - interval '4 hours'),
    (p7, js6,  21500, 28, 'Former Myntra social team. Ethnic wear content specialist with deep understanding of festive campaign timing.', 'pending', now() - interval '3 hours'),
    (p7, js7,  17000, 30, 'Small agency team: photographer + copywriter + ads manager. End-to-end content production in Ranchi.', 'pending', now() - interval '2 hours'),
    (p7, js8,  23500, 22, 'ROI-focused: previous campaign achieved 3.2x ROAS for ethnic kurta brand on Instagram Shopping.', 'pending', now() - interval '1 hour 30 minutes'),
    (p7, js9,  19000, 30, 'Influencer marketing add-on: will pitch to 10 micro-influencers in Jharkhand/Bihar region.', 'pending', now() - interval '1 hour'),
    (p7, js10, 20500, 28, 'Certified Meta Business Partner. Instagram Ads + organic content + monthly analytics report.', 'pending', now() - interval '30 minutes'),
    (p7, js2,  21000, 27, 'Revised bid: added WhatsApp broadcast integration for flash sale campaigns.', 'pending', now() - interval '5 minutes')
  ON CONFLICT DO NOTHING;

  -- p8: 7 bids (HOT) — Develop multi-language website #74 (budget 1900–4750)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p8, js3,  4000, 14, 'Full-stack developer. React + i18n with support for 5 languages. SEO-friendly URL structure per locale.', 'pending', now() - interval '4 hours'),
    (p8, js4,  4500, 10, 'WordPress WPML specialist. Fast delivery with RTL language support if needed.', 'pending', now() - interval '3 hours'),
    (p8, js5,  3200, 20, 'Budget option: Next.js with next-i18next. Clean, maintainable code with documentation.', 'pending', now() - interval '2 hours 30 minutes'),
    (p8, js6,  4700, 8,  'Premium build: React + Contentful CMS with translation management dashboard for the client.', 'pending', now() - interval '2 hours'),
    (p8, js7,  3600, 16, 'Vue.js developer with i18n experience. Includes language switcher UI and auto-detect via browser locale.', 'pending', now() - interval '1 hour 30 minutes'),
    (p8, js9,  4200, 12, 'Laravel + Vue with translation strings in DB. Easy for non-technical editors to update translations.', 'pending', now() - interval '45 minutes'),
    (p8, js10, 3900, 15, 'Nuxt.js SSR with SEO-optimised hreflang tags. Performance score >90 on Lighthouse.', 'pending', now() - interval '10 minutes')
  ON CONFLICT DO NOTHING;

  -- p9: 13 bids (ON FIRE) — Insurance Quote Comparison Engine (budget 10000–25000)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p9, js1,  22000, 21, 'Fintech developer with IRDAI-compliant insurance portal experience. REST API aggregation for 10+ insurers.', 'pending', now() - interval '10 hours'),
    (p9, js2,  24000, 18, 'Built PolicyBazaar-style comparison UIs. React frontend + Node.js backend + PDF quote generation.', 'pending', now() - interval '9 hours'),
    (p9, js3,  19000, 28, 'Full-stack developer with insurance domain knowledge. Includes admin panel for managing insurer APIs.', 'pending', now() - interval '8 hours'),
    (p9, js4,  23500, 20, 'Experienced with ACKO and Digit APIs. Real-time quote fetching with caching for performance.', 'pending', now() - interval '7 hours'),
    (p9, js5,  17000, 35, 'Cost-effective build using a robust scraping + API hybrid approach for small insurers.', 'pending', now() - interval '6 hours'),
    (p9, js6,  24500, 15, 'Premium delivery: includes mobile app + web portal. React Native for iOS/Android.', 'pending', now() - interval '5 hours'),
    (p9, js7,  18500, 30, 'Django + React developer. Modular design: easy to add new insurer connectors.', 'pending', now() - interval '4 hours'),
    (p9, js8,  23000, 19, 'Worked with Coverfox engineering team. Understands quote normalization challenges well.', 'pending', now() - interval '3 hours'),
    (p9, js9,  20000, 25, 'Includes analytics dashboard showing quote conversion rates and popular plan choices.', 'pending', now() - interval '2 hours'),
    (p9, js10, 21500, 22, 'GDPR + data protection compliant build. Encrypted quote storage and audit logging included.', 'pending', now() - interval '1 hour 30 minutes'),
    (p9, js1,  22500, 20, 'Revised: added OAuth login and Aadhaar e-KYC integration for faster policy issuance.', 'pending', now() - interval '1 hour'),
    (p9, js3,  18000, 27, 'Revised bid: reduced timeline with additional resource allocation.', 'pending', now() - interval '30 minutes'),
    (p9, js5,  16500, 33, 'Final bid: includes free 60-day bug warranty period post-launch.', 'pending', now() - interval '5 minutes')
  ON CONFLICT DO NOTHING;

  -- p10: 6 bids (HOT) — Wearable App Development (budget 2615–9410)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p10, js4,  8500, 30, 'Developed apps for Fitbit, Garmin, and Apple Watch. Experienced with Health APIs and BLE communication.', 'pending', now() - interval '5 hours'),
    (p10, js5,  7000, 40, 'Flutter + Wear OS specialist. Clean UI for small screens with offline-first architecture.', 'pending', now() - interval '4 hours'),
    (p10, js6,  9000, 25, 'Premium: supports Wear OS + watchOS. Includes companion phone app and cloud sync backend.', 'pending', now() - interval '3 hours'),
    (p10, js7,  6500, 45, 'Native Android Wear developer. Includes health metric syncing, notification management, and quick tiles.', 'pending', now() - interval '2 hours'),
    (p10, js8,  8000, 32, 'IoT + mobile developer. Experience with Samsung Galaxy Watch SDK and Tizen OS.', 'pending', now() - interval '1 hour'),
    (p10, js9,  7500, 35, 'Long-term engagement expert: committed to post-launch support for 6 months.', 'pending', now() - interval '20 minutes')
  ON CONFLICT DO NOTHING;

  -- p11: 8 bids (HOT) — NGO Awareness Campaign Branding (budget 17734–27308)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p11, js1,  24000, 21, 'Brand designer with 10+ NGO clients including CRY India and HelpAge. Full visual identity package.', 'pending', now() - interval '6 hours'),
    (p11, js2,  26000, 18, 'Social impact branding specialist. Includes brand strategy, logo, colour palette, and campaign collateral.', 'pending', now() - interval '5 hours'),
    (p11, js3,  22000, 25, 'Affordable branding with strong NGO storytelling expertise. Includes annual report layout design.', 'pending', now() - interval '4 hours'),
    (p11, js5,  20000, 30, 'Budget option with full deliverable set: logo + brand guidelines + social templates + print materials.', 'pending', now() - interval '3 hours'),
    (p11, js6,  27000, 15, 'Express: 15-day full campaign brand kit. Includes motion graphics for social media launch.', 'pending', now() - interval '2 hours'),
    (p11, js7,  23000, 22, 'Grassroots NGO experience in Madhya Pradesh. Will conduct community consultation for authentic visual identity.', 'pending', now() - interval '1 hour 30 minutes'),
    (p11, js8,  25000, 20, 'Award-winning NGO campaign designer. Previous work recognised by PETA India and WWF.', 'pending', now() - interval '45 minutes'),
    (p11, js10, 24500, 21, 'Includes donor-facing fundraising kit: pitch deck, brochure, and digital donation page assets.', 'pending', now() - interval '10 minutes')
  ON CONFLICT DO NOTHING;

  -- p12: 7 bids (HOT) — Travel Booking App (budget 2069–5446)
  INSERT INTO freelance_bids (project_id, freelancer_id, proposed_price, delivery_days, cover_message, status, created_at)
  VALUES
    (p12, js2,  5000, 25, 'Built travel aggregator apps with Amadeus and Skyscanner APIs. React Native + Node.js backend.', 'pending', now() - interval '4 hours'),
    (p12, js3,  4500, 30, 'Flutter developer with experience in flight, hotel, and bus booking integrations.', 'pending', now() - interval '3 hours'),
    (p12, js4,  5200, 20, 'Full-stack mobile dev. Includes booking flow, payment gateway (Razorpay), and confirmation emails.', 'pending', now() - interval '2 hours 30 minutes'),
    (p12, js6,  5400, 18, 'Premium: includes loyalty points system, booking history, and push notifications for deal alerts.', 'pending', now() - interval '2 hours'),
    (p12, js7,  4000, 35, 'Budget option with core booking features: search, filter, book, pay, receive e-ticket.', 'pending', now() - interval '1 hour 30 minutes'),
    (p12, js9,  4800, 28, 'Worked on OYO Rooms API integration. Can integrate multiple accommodation providers.', 'pending', now() - interval '45 minutes'),
    (p12, js10, 5100, 22, 'Includes admin panel for managing listings, pricing rules, and promo codes.', 'pending', now() - interval '10 minutes')
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Seed bids inserted successfully across 12 projects';
END;
$$;