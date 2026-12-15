
-- Create 30 virtual company auth users for global job seed
INSERT INTO auth.users (
  id, instance_id, email, encrypted_password, email_confirmed_at,
  created_at, updated_at, raw_app_meta_data, raw_user_meta_data,
  is_super_admin, role, aud
)
SELECT
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'company' || n || '@globaljobs-seed.internal',
  '$2a$10$abcdefghijklmnopqrstuuVX6VrM7QKGi.Z9L9g7.wjE5aZGNW2lu',
  now(),
  now() - (n || ' days')::interval,
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  ('{"role":"employer"}')::jsonb,
  false,
  'authenticated',
  'authenticated'
FROM generate_series(1, 30) AS n
WHERE NOT EXISTS (
  SELECT 1 FROM auth.users WHERE email = 'company' || n || '@globaljobs-seed.internal'
);
