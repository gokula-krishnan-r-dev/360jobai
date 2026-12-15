
-- ── site_reviews table ───────────────────────────────────────────────────
create table site_reviews (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  role        text not null,
  location    text not null,
  avatar_url  text,
  rating      smallint not null check (rating between 1 and 5),
  review_text text not null,
  created_at  timestamptz not null default now()
);

alter table site_reviews enable row level security;

create policy "anyone can read site reviews"
  on site_reviews for select using (true);

create policy "service role full access site_reviews"
  on site_reviews for all using (auth.role() = 'service_role');

-- ── Seed 30 global reviews ───────────────────────────────────────────────
insert into site_reviews (name, role, location, rating, review_text) values
('Priya Sharma',      'Software Engineer',       'Bangalore, India',     5, 'Found my dream job at a top MNC within 2 weeks! The AI match score was spot on — saved me hours of searching.'),
('James Okafor',      'UI/UX Designer',          'Lagos, Nigeria',       5, 'The freelance bidding board is incredible. I landed 3 clients in my first month. Best job platform by far!'),
('Mei Lin',           'Data Analyst',            'Shanghai, China',      5, 'The AI career coach gave me interview prep advice that helped me crack Google. Absolutely worth it.'),
('Carlos Mendes',     'Full Stack Developer',    'São Paulo, Brazil',    5, 'The currency conversion feature is a lifesaver. I can compare salaries across countries instantly.'),
('Fatima Al-Rashid',  'Project Manager',         'Dubai, UAE',           5, 'Got matched with a perfect PM role. The employer contacted me within 24 hours. Amazing platform!'),
('Arjun Patel',       'DevOps Engineer',         'Mumbai, India',        5, 'The resume builder with AI suggestions completely transformed my profile. 5x more interviews!'),
('Sophie Dupont',     'Marketing Manager',       'Paris, France',        4, 'Great selection of global companies. The translation support makes it easy to navigate in French too.'),
('Ravi Kumar',        'Backend Developer',       'Hyderabad, India',     5, 'Applied to 5 jobs and got 4 callbacks in the first week. The AI matching is genuinely smart.'),
('Chen Wei',          'Product Manager',         'Beijing, China',       5, 'The live bidding feature for freelance projects is revolutionary. Transparent and fair for everyone.'),
('Aisha Mohammed',    'HR Specialist',           'Cairo, Egypt',         4, 'Found several opportunities from top companies in the Gulf. Easy application process too.'),
('David Kim',         'iOS Developer',           'Seoul, South Korea',   5, 'Best job portal I have used in 10 years of my career. The AI match percentage is eerily accurate.'),
('Lucia Fernandez',   'Content Writer',          'Madrid, Spain',        4, 'Freelance section helped me build a steady income stream. Love the instant bid notifications.'),
('Takeshi Yamamoto',  'ML Engineer',             'Tokyo, Japan',         5, 'The AI-powered job matching is next level. Found a role matching 94% of my skills in days.'),
('Amara Diallo',      'Graphic Designer',        'Accra, Ghana',         5, 'As a freelancer from Africa, this platform truly gives global access. The bid competition bar is motivating!'),
('Natasha Ivanova',   'Cybersecurity Analyst',   'Moscow, Russia',       4, 'Very impressed with the quality of job listings. The company profile pages are detailed and trustworthy.'),
('Omar Shaikh',       'Cloud Architect',         'Karachi, Pakistan',    5, 'The INR salary display feature for Indian jobs is really helpful for comparison. Smart design!'),
('Giulia Romano',     'Data Scientist',          'Milan, Italy',         5, 'The real-time live bid feed sidebar is so exciting. Feels like a trading floor for freelance work!'),
('Samuel Asante',     'Android Developer',       'Nairobi, Kenya',       5, 'Got my first international client through 360JobAI. The messaging system made negotiations seamless.'),
('Ananya Singh',      'Business Analyst',        'Delhi, India',         5, 'The resume AI analysis gave me feedback I had never received from any career counsellor. Game changing!'),
('Lucas Müller',      'Software Architect',      'Berlin, Germany',      4, 'Very professional platform. The company verification adds real trust. Found a €120k role here!'),
('Yemi Adeyemi',      'Digital Marketer',        'Abuja, Nigeria',       5, 'The subscription plan is very affordable and the ROI is incredible. Got 2 freelance projects first day!'),
('Pooja Nair',        'React Developer',         'Kochi, India',         5, 'The AI cover letter generator saved me so much time. Every application feels personalised now.'),
('Miguel Torres',     'QA Engineer',             'Mexico City, Mexico',  4, 'Found remote work with a US company through 360JobAI. The currency feature showed me the dollar salary!'),
('Hana Park',         'UX Researcher',           'Busan, South Korea',   5, 'The bookmark feature for freelance projects is super helpful. I can track good opportunities easily.'),
('Kwame Asare',       'DevOps Lead',             'Kumasi, Ghana',        5, 'The AI job match score is incredibly accurate. Every job it rated 85%+ turned into an interview!'),
('Zainab Hassan',     'Frontend Developer',      'Lahore, Pakistan',     5, 'Received 6 job offers in 3 weeks! The AI application assistance is like having a personal recruiter.'),
('Elena Popescu',     'Finance Manager',         'Bucharest, Romania',   4, 'Excellent platform. The Stripe payment integration for subscriptions is smooth and secure.'),
('Raj Venkatesh',     'SAP Consultant',          'Chennai, India',       5, 'SAP jobs are hard to find — 360JobAI had dozens of great opportunities. Landed a ₹45L package!'),
('Isabella Costa',    'Product Designer',        'Lisbon, Portugal',     5, 'The freelance marketplace feels like a premium Upwork alternative. The design is so clean and fast.'),
('Abebe Girma',       'Python Developer',        'Addis Ababa, Ethiopia',5, 'As someone from Ethiopia, finding global remote work was near impossible until I found 360JobAI. Life changing!');

-- ── top_bidding_earners view ─────────────────────────────────────────────
-- Aggregates awarded bids for each freelancer, for daily and weekly periods.
-- The view computes total_earned and bid_count per user for easy leaderboard queries.
create or replace view top_bidding_earners_weekly as
select
  fb.freelancer_id,
  p.full_name,
  p.avatar_url,
  p.skills,
  count(*)                          as bid_count,
  coalesce(sum(fb.proposed_price), 0) as total_earned,
  max(fb.created_at)                as last_bid_at
from freelance_bids fb
join profiles p on p.id = fb.freelancer_id
where fb.status = 'awarded'
  and fb.created_at >= now() - interval '7 days'
group by fb.freelancer_id, p.full_name, p.avatar_url, p.skills
order by total_earned desc;

create or replace view top_bidding_earners_daily as
select
  fb.freelancer_id,
  p.full_name,
  p.avatar_url,
  p.skills,
  count(*)                          as bid_count,
  coalesce(sum(fb.proposed_price), 0) as total_earned,
  max(fb.created_at)                as last_bid_at
from freelance_bids fb
join profiles p on p.id = fb.freelancer_id
where fb.status = 'awarded'
  and fb.created_at >= now() - interval '24 hours'
group by fb.freelancer_id, p.full_name, p.avatar_url, p.skills
order by total_earned desc;
