
-- Insert employer profiles directly from the seeded auth users
WITH company_names (n, name, website, description) AS (
  VALUES
  (1,  'Google',            'https://google.com',           'A global technology leader in search, cloud, and AI.'),
  (2,  'Microsoft',         'https://microsoft.com',        'Empowering every person and organization on the planet.'),
  (3,  'Amazon',            'https://amazon.com',           'Earth''s most customer-centric company.'),
  (4,  'Apple',             'https://apple.com',            'Designing the best products and experiences in the world.'),
  (5,  'Meta',              'https://meta.com',             'Building technology to connect the world.'),
  (6,  'Netflix',           'https://netflix.com',          'Entertainment reimagined for the streaming era.'),
  (7,  'Spotify',           'https://spotify.com',          'Connecting artists and fans through music.'),
  (8,  'Stripe',            'https://stripe.com',           'Payments infrastructure for the internet.'),
  (9,  'Airbnb',            'https://airbnb.com',           'Belong anywhere — home sharing platform.'),
  (10, 'Uber',              'https://uber.com',             'Moving people and things wherever they need to go.'),
  (11, 'Salesforce',        'https://salesforce.com',       'The world''s #1 CRM platform.'),
  (12, 'SAP',               'https://sap.com',              'Enterprise software solutions worldwide.'),
  (13, 'Oracle',            'https://oracle.com',           'Integrated cloud applications and platform services.'),
  (14, 'IBM',               'https://ibm.com',              'Pioneering AI and hybrid cloud solutions.'),
  (15, 'Accenture',         'https://accenture.com',        'Global professional services and consulting.'),
  (16, 'Deloitte',          'https://deloitte.com',         'Audit, consulting, tax, and advisory services.'),
  (17, 'Goldman Sachs',     'https://goldmansachs.com',     'Leading global investment banking and securities firm.'),
  (18, 'JPMorgan Chase',    'https://jpmorgan.com',         'Global leader in financial services.'),
  (19, 'Tesla',             'https://tesla.com',            'Accelerating the world''s transition to sustainable energy.'),
  (20, 'SpaceX',            'https://spacex.com',           'Revolutionizing space transportation.'),
  (21, 'Twitter / X',       'https://x.com',                'The global public conversation platform.'),
  (22, 'LinkedIn',          'https://linkedin.com',         'Connecting professionals worldwide.'),
  (23, 'Shopify',           'https://shopify.com',          'Commerce platform for businesses of all sizes.'),
  (24, 'Zoom',              'https://zoom.us',              'Video communications for the modern workforce.'),
  (25, 'Atlassian',         'https://atlassian.com',        'Collaboration tools for high-performing teams.'),
  (26, 'Twilio',            'https://twilio.com',           'Cloud communications platform as a service.'),
  (27, 'Palantir',          'https://palantir.com',         'Data analytics for government and enterprise.'),
  (28, 'Bytedance',         'https://bytedance.com',        'Global internet technology company.'),
  (29, 'Grab',              'https://grab.com',             'Southeast Asia''s leading superapp.'),
  (30, 'Mercado Libre',     'https://mercadolibre.com',     'Latin America''s largest e-commerce platform.')
)
INSERT INTO profiles (id, email, full_name, role, company_name, company_website, company_description, created_at, updated_at)
SELECT
  u.id,
  u.email,
  cn.name,
  'employer',
  cn.name,
  cn.website,
  cn.description,
  now(),
  now()
FROM auth.users u
JOIN company_names cn
  ON u.email = 'company' || cn.n || '@globaljobs-seed.internal'
ON CONFLICT (id) DO UPDATE
  SET company_name = EXCLUDED.company_name,
      company_website = EXCLUDED.company_website,
      role = 'employer';
