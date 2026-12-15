
-- ── 1. Create auth.users + profiles ──────────────────────────────────────────
DO $$
DECLARE
  first_names TEXT[] := ARRAY['Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Rohan','Rahul','Karan','Dev','Priya','Ananya','Sneha','Pooja','Divya','Kavya','Meera','Nisha','Ritika','Swati','Aryan','Ishaan','Kabir','Nikhil','Ravi','Suresh','Amit','Deepak','Ankur','Vinay','Shreya','Pallavi','Neha','Riya','Aisha','Simran','Tanvi','Kritika','Mansi','Juhi','Mohammed','Farhan','Zaid','Imran','Altaf','Bilal','Hassan','Omar','Yusuf','Tariq','Lakshmi','Padma','Sridevi','Kamala','Geetha','Suma','Usha','Vimala','Rani','Saroja','Rajesh','Venkat','Mohan','Sunil','Prakash','Ganesh','Rajan','Srinivas','Murali','Balu','Aparna','Shobha','Latha','Hema','Rekha','Sudha','Vijaya','Nalini','Bhavana','Chaitra','Shyam','Gopal','Hari','Kishore','Naveen','Praveen','Satish','Ramesh','Dinesh','Girish','Tanmay','Harsh','Yash','Parth','Kunal','Mihir','Darshan','Omkar','Pranav','Atharv'];
  last_names TEXT[] := ARRAY['Sharma','Verma','Singh','Gupta','Kumar','Joshi','Patel','Mehta','Shah','Reddy','Nair','Pillai','Menon','Iyer','Rao','Naidu','Murthy','Choudhury','Das','Bose','Mishra','Pandey','Tripathi','Tiwari','Shukla','Srivastava','Dubey','Pathak','Yadav','Maurya','Kaur','Gill','Bajwa','Grewal','Sandhu','Sidhu','Dhillon','Bhatia','Kapoor','Malhotra','Khan','Ansari','Qureshi','Sheikh','Siddiqui','Mirza','Shaikh','Hussain','Ali','Malik','Chatterjee','Mukherjee','Banerjee','Dutta','Ghosh','Sen','Roy','Paul','Sarkar','Chakraborty','Rajan','Subramanian','Krishnan','Venkatesh','Balaji','Subramaniam','Thirumalai','Natarajan','Sundaram','Raghavan'];
  cities TEXT[] := ARRAY['Mumbai','Delhi','Bengaluru','Hyderabad','Chennai','Kolkata','Pune','Ahmedabad','Jaipur','Surat','Lucknow','Nagpur','Indore','Bhopal','Visakhapatnam','Vadodara','Coimbatore','Kochi','Patna','Chandigarh','Amritsar','Agra','Varanasi','Mysuru','Remote','Noida','Gurugram','Navi Mumbai','Thane','Guwahati'];
  headlines TEXT[] := ARRAY['Full-Stack Developer | React & Node.js Expert','UI/UX Designer with 5+ Years Experience','Digital Marketing Specialist | SEO & PPC','Mobile App Developer | Flutter & React Native','Content Writer | SEO Blogs & Copywriting','Data Analyst | Python & Tableau','Graphic Designer | Brand Identity & Logos','Video Editor | YouTube & Social Media','English & Hindi Tutor | 8+ Years','Accountant | GST Filing & Bookkeeping','Photographer | Events & Product Shoots','Translator | Hindi, Tamil, Telugu & Kannada','HR Consultant | Talent Acquisition','Legal Advisor | Contracts & Compliance','Music Producer | Beats & Mixing','WordPress Developer | E-commerce & Blogs','Social Media Manager | Instagram & LinkedIn','Python Developer | ML & AI','Android Developer | Kotlin & Java','iOS Developer | Swift & SwiftUI'];
  bios TEXT[] := ARRAY['Passionate developer with expertise in building scalable web applications. I love clean code and great user experiences.','Creative designer who transforms ideas into beautiful digital products. Available for freelance projects globally.','Results-driven marketer with a proven track record of increasing organic traffic and conversions.','Experienced mobile developer who has shipped 20+ apps on Play Store and App Store.','SEO-focused content writer who crafts engaging blogs, articles and website copy that rank.','Data-driven analyst helping businesses make smarter decisions with Python, SQL and visualization tools.','Brand identity designer specializing in logos, packaging and visual communication for startups.','Professional video editor with expertise in color grading, motion graphics and storytelling.','Patient and experienced tutor helping students excel in academics and competitive exams.','Certified accountant providing accurate bookkeeping, GST filing and financial planning services.'];
  i INT; fname TEXT; lname TEXT; fullname TEXT; email TEXT; city TEXT; uid UUID;
BEGIN
  FOR i IN 1..1000 LOOP
    uid   := gen_random_uuid();
    fname := first_names[1 + ((i * 7 + 3) % array_length(first_names,1))];
    lname := last_names[1 + ((i * 13 + 5) % array_length(last_names,1))];
    fullname := fname || ' ' || lname;
    email    := lower(fname) || '.' || lower(lname) || i || '@rms-seed.example.com';
    city     := cities[1 + ((i * 11) % array_length(cities,1))];
    INSERT INTO auth.users (id,instance_id,email,encrypted_password,email_confirmed_at,role,aud,created_at,updated_at,raw_app_meta_data,raw_user_meta_data,is_super_admin,confirmation_token,recovery_token,email_change_token_new,email_change)
    VALUES (uid,'00000000-0000-0000-0000-000000000000',email,crypt('Seed@1234!',gen_salt('bf')),now(),'authenticated','authenticated',now()-(interval '1 day'*(i%365)),now(),'{"provider":"email","providers":["email"]}'::jsonb,jsonb_build_object('full_name',fullname),false,'','','','')
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO profiles (id,email,full_name,role,bio,location,headline,experience_years,hourly_rate,is_verified,trust_score,created_at,updated_at)
    VALUES (uid,email,fullname,'job_seeker',bios[1+((i*3)%array_length(bios,1))],city,headlines[1+((i*17)%array_length(headlines,1))],1+(i%15),300+(i%47)*50,true,65+(i%35),now()-(interval '1 day'*(i%365)),now()-(interval '1 hour'*(i%48)))
    ON CONFLICT (id) DO NOTHING;
  END LOOP;
END $$;

-- ── 2. Seed 2–3 skills per provider ──────────────────────────────────────────
DO $$
DECLARE
  all_cats UUID[] := ARRAY[
    'd6017181-da3b-4a79-84e7-6e01759716e7'::uuid,
    'fc536955-8129-42de-b98e-f87352cd0798'::uuid,
    'be1a2201-79cf-4ac0-840f-78ac13c415e2'::uuid,
    'cd7e62a9-ae39-44d3-9857-7107d16f0654'::uuid,
    'b44b5866-daa5-4613-89a7-f16cb3f5258d'::uuid,
    '687aeabf-72c2-4e3d-a91d-ff75f12a54fa'::uuid,
    'df6ce295-39ac-407b-9c49-af08fccf9b43'::uuid,
    '2f499b10-6f9c-4372-b24b-87806173f86a'::uuid,
    'cfb593e3-5bc2-4df1-a01c-84b02b327ee2'::uuid,
    '81fa7ea0-90ce-406f-a0c0-5b46a178a45b'::uuid,
    '28ed979b-b0c1-447f-9017-fc34e4ab52ef'::uuid,
    'de840a0d-74e1-4708-a9a1-35f579e2ab0b'::uuid,
    '9ea1170d-6b82-4085-9c7f-5bf8374f4f88'::uuid,
    '3e4e651f-6058-466a-a472-21f9903c78db'::uuid,
    'dcbc6168-83fe-4e55-8d01-9b171ef1310b'::uuid
  ];
  titles TEXT[] := ARRAY['Full-Stack Web Development','React & Next.js Website','Node.js API Development','WordPress Custom Site','E-commerce Store Development','Flutter Mobile App','React Native App','Android App Development','iOS App Development','Cross-Platform Mobile App','Logo & Brand Identity','UI/UX Design','Social Media Graphics','Poster & Flyer Design','Pitch Deck Design','SEO Blog Writing','Website Copywriting','Product Descriptions','Email Newsletter Writing','Technical Writing','Google Ads Campaign','Facebook & Instagram Ads','SEO Optimization','LinkedIn Marketing','Email Marketing Campaigns','YouTube Video Editing','Reels & Shorts Editing','Corporate Video Production','Motion Graphics','Podcast Editing','Excel Data Analysis','Python Data Science','Power BI Dashboard','SQL Database Work','Research Report','Maths & Science Tutoring','English Speaking Classes','Competitive Exam Coaching','Music Lessons Online','Coding for Kids','Event Photography','Product Photography','Portrait Photography','Real Estate Photography','Photo Editing & Retouching','Hindi-English Translation','Regional Language Translation','Document Translation','Subtitle Translation','Localization Services','GST Filing & Returns','Bookkeeping Service','Tax Planning','Payroll Management','Financial Statements','Contract Drafting','Legal Consultation','Company Registration','Trademark Filing','Compliance Advisory','Music Production & Beats','Mixing & Mastering','Voiceover Recording','Jingle Creation','Podcast Production','Resume Screening & Hiring','HR Policy Drafting','Payroll Processing','Employee Onboarding','Virtual Admin Support'];
  -- tags as parallel arrays of text[]
  tags0 text[] := ARRAY['React','Node.js','TypeScript','MongoDB','PostgreSQL'];
  tags1 text[] := ARRAY['Flutter','Dart','Firebase','Android','iOS'];
  tags2 text[] := ARRAY['Figma','Illustrator','Branding','UI','UX'];
  tags3 text[] := ARRAY['SEO','Copywriting','Blog','WordPress','Content'];
  tags4 text[] := ARRAY['Google Ads','Facebook Ads','PPC','Instagram','Analytics'];
  tags5 text[] := ARRAY['Premiere Pro','After Effects','Motion','Reels','YouTube'];
  tags6 text[] := ARRAY['Python','Excel','Power BI','SQL','Tableau'];
  tags7 text[] := ARRAY['Maths','Physics','English','IELTS','JEE'];
  tags8 text[] := ARRAY['Photography','Lightroom','Events','Products','Portraits'];
  tags9 text[] := ARRAY['Translation','Hindi','Tamil','Telugu','Kannada'];
  tags10 text[] := ARRAY['GST','Tally','Bookkeeping','Tax','Payroll'];
  tags11 text[] := ARRAY['Legal','Contract','Trademark','Compliance','Startup'];
  tags12 text[] := ARRAY['Music','Mixing','FL Studio','Voiceover','Podcast'];
  tags13 text[] := ARRAY['HR','Recruitment','Onboarding','Policy','Payroll'];
  tags14 text[] := ARRAY['Admin','Research','Data Entry','Support','Excel'];
  descs TEXT[] := ARRAY['I deliver high-quality work with attention to detail and fast turnaround. Available for short and long-term projects.','With years of hands-on experience, I help clients achieve their goals efficiently and professionally.','Passionate about my craft and committed to delivering work that exceeds client expectations every time.','Reliable, skilled and dedicated professional available for remote and on-site work across India.','I bring creativity, technical expertise and a collaborative approach to every project I take on.','Fast turnaround, clear communication and top-notch quality — that is my promise to every client.','Helping businesses grow with specialized skills. Let us discuss your project requirements today.','From concept to completion, I ensure every deliverable meets the highest standards of quality.','My goal is to make your vision a reality. I am flexible, responsive and easy to work with.','Years of industry experience combined with a passion for excellence. Let me help you succeed.'];
  locs TEXT[] := ARRAY['Mumbai','Delhi','Bengaluru','Hyderabad','Chennai','Kolkata','Pune','Ahmedabad','Jaipur','Remote','Noida','Gurugram','Kochi','Coimbatore','Chandigarh'];
  statuses TEXT[] := ARRAY['active','active','active','active','active','active','active','pending','paused','active'];
  boost_plans TEXT[] := ARRAY[NULL,NULL,NULL,NULL,NULL,NULL,'basic','basic','premium','spotlight'];
  rec RECORD; cat_idx INT; title_idx INT; tag_idx INT; skill_count INT; k INT;
  hp NUMERIC; dp NUMERIC; pp NUMERIC;
  chosen_tags text[];
  i INT := 0;
BEGIN
  FOR rec IN
    SELECT id FROM profiles WHERE email LIKE '%@rms-seed.example.com' ORDER BY created_at DESC LIMIT 1000
  LOOP
    i := i + 1;
    skill_count := 2 + (i % 2);
    FOR k IN 1..skill_count LOOP
      cat_idx   := 1 + ((i * 31 + k * 17) % 15);
      title_idx := 1 + ((i * 7 + k * 13) % array_length(titles,1));
      tag_idx   := (i * 5 + k * 11) % 15;
      -- pick tag array by index
      chosen_tags := CASE tag_idx
        WHEN 0 THEN tags0 WHEN 1 THEN tags1 WHEN 2 THEN tags2
        WHEN 3 THEN tags3 WHEN 4 THEN tags4 WHEN 5 THEN tags5
        WHEN 6 THEN tags6 WHEN 7 THEN tags7 WHEN 8 THEN tags8
        WHEN 9 THEN tags9 WHEN 10 THEN tags10 WHEN 11 THEN tags11
        WHEN 12 THEN tags12 WHEN 13 THEN tags13 ELSE tags14
      END;
      hp := CASE WHEN (i+k)%3!=0 THEN (200+((i*13+k*7)%40)*50)::NUMERIC ELSE NULL END;
      dp := CASE WHEN (i+k)%4=0  THEN (1200+((i*11+k)%30)*100)::NUMERIC ELSE NULL END;
      pp := CASE WHEN (i+k)%5=0  THEN (3000+((i*9+k*3)%50)*200)::NUMERIC ELSE NULL END;
      INSERT INTO rms_skills (provider_id,category_id,title,description,experience_years,hourly_price,daily_price,project_price,location,is_online,is_offline,is_available_now,status,avg_rating,total_reviews,total_bookings,total_earnings,tags,is_boosted,boost_plan,created_at,updated_at)
      VALUES (
        rec.id, all_cats[cat_idx], titles[title_idx],
        descs[1+((i*3+k)%array_length(descs,1))],
        1+((i*3+k)%14), hp, dp, pp,
        locs[1+((i*7+k)%array_length(locs,1))],
        (i+k)%3!=0, (i+k)%5=0, (i+k*2)%4=0,
        statuses[1+((i+k)%array_length(statuses,1))],
        (3.0+((i*7+k*3)%20)*0.1)::NUMERIC,
        (i*3+k*7)%120, (i*2+k*5)%80,
        ((i*2+k*5)%80)*COALESCE(hp,500),
        chosen_tags,
        boost_plans[1+((i+k)%array_length(boost_plans,1))] IS NOT NULL,
        boost_plans[1+((i+k)%array_length(boost_plans,1))],
        now()-(interval '1 day'*((i+k*3)%300)),
        now()-(interval '1 hour'*((i+k)%72))
      );
    END LOOP;
  END LOOP;
END $$;
