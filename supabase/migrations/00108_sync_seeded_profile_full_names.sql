-- Strategy 1: sync from auth.users metadata (covers original 100 named seeds)
UPDATE profiles p
SET full_name = u.raw_user_meta_data->>'full_name'
FROM auth.users u
WHERE p.id = u.id
  AND p.email LIKE '%@rms-seed.example.com'
  AND (u.raw_user_meta_data->>'full_name') IS NOT NULL
  AND (u.raw_user_meta_data->>'full_name') != '';

-- Strategy 2: derive from email for any remaining null full_name seeded profiles
-- Pattern: firstname.lastname<digits>@rms-seed.example.com
UPDATE profiles
SET full_name = initcap(split_part(split_part(email, '@', 1), '.', 1))
              || ' '
              || initcap(regexp_replace(split_part(split_part(email, '@', 1), '.', 2), '[0-9]+$', ''))
WHERE email LIKE '%@rms-seed.example.com'
  AND (full_name IS NULL OR full_name = '');