
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS phone_country_code  text,
  ADD COLUMN IF NOT EXISTS country_code        text,
  ADD COLUMN IF NOT EXISTS country_name        text,
  ADD COLUMN IF NOT EXISTS state               text,
  ADD COLUMN IF NOT EXISTS city                text;
