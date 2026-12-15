
-- Add employee_count and founded_year to employer profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS employee_count integer,
  ADD COLUMN IF NOT EXISTS founded_year   integer;

-- Seed realistic values for the 30 global seed companies
UPDATE profiles SET
  employee_count = CASE company_name
    WHEN 'Google'          THEN 182000
    WHEN 'Microsoft'       THEN 221000
    WHEN 'Amazon'          THEN 1541000
    WHEN 'Apple'           THEN 164000
    WHEN 'Meta'            THEN 67317
    WHEN 'Netflix'         THEN 13000
    WHEN 'Spotify'         THEN 9800
    WHEN 'Stripe'          THEN 8000
    WHEN 'Airbnb'          THEN 6907
    WHEN 'Uber'            THEN 32800
    WHEN 'Salesforce'      THEN 79390
    WHEN 'SAP'             THEN 105150
    WHEN 'Oracle'          THEN 164000
    WHEN 'IBM'             THEN 288300
    WHEN 'Accenture'       THEN 733000
    WHEN 'Deloitte'        THEN 457000
    WHEN 'Goldman Sachs'   THEN 44300
    WHEN 'JPMorgan Chase'  THEN 309926
    WHEN 'Tesla'           THEN 127855
    WHEN 'SpaceX'          THEN 13000
    WHEN 'Twitter / X'     THEN 1500
    WHEN 'LinkedIn'        THEN 20000
    WHEN 'Shopify'         THEN 11600
    WHEN 'Zoom'            THEN 7400
    WHEN 'Atlassian'       THEN 12000
    WHEN 'Twilio'          THEN 5000
    WHEN 'Palantir'        THEN 3800
    WHEN 'Bytedance'       THEN 150000
    WHEN 'Grab'            THEN 8000
    WHEN 'Mercado Libre'   THEN 45000
    ELSE NULL
  END,
  founded_year = CASE company_name
    WHEN 'Google'          THEN 1998
    WHEN 'Microsoft'       THEN 1975
    WHEN 'Amazon'          THEN 1994
    WHEN 'Apple'           THEN 1976
    WHEN 'Meta'            THEN 2004
    WHEN 'Netflix'         THEN 1997
    WHEN 'Spotify'         THEN 2006
    WHEN 'Stripe'          THEN 2010
    WHEN 'Airbnb'          THEN 2008
    WHEN 'Uber'            THEN 2009
    WHEN 'Salesforce'      THEN 1999
    WHEN 'SAP'             THEN 1972
    WHEN 'Oracle'          THEN 1977
    WHEN 'IBM'             THEN 1911
    WHEN 'Accenture'       THEN 1989
    WHEN 'Deloitte'        THEN 1845
    WHEN 'Goldman Sachs'   THEN 1869
    WHEN 'JPMorgan Chase'  THEN 1799
    WHEN 'Tesla'           THEN 2003
    WHEN 'SpaceX'          THEN 2002
    WHEN 'Twitter / X'     THEN 2006
    WHEN 'LinkedIn'        THEN 2003
    WHEN 'Shopify'         THEN 2006
    WHEN 'Zoom'            THEN 2011
    WHEN 'Atlassian'       THEN 2002
    WHEN 'Twilio'          THEN 2008
    WHEN 'Palantir'        THEN 2003
    WHEN 'Bytedance'       THEN 2012
    WHEN 'Grab'            THEN 2012
    WHEN 'Mercado Libre'   THEN 1999
    ELSE NULL
  END
WHERE email LIKE '%@globaljobs-seed.internal';
