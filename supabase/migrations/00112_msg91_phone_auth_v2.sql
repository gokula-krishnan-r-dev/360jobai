
-- 1. Ensure columns exist
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_phone_verified  boolean     NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS phone_verified_at  timestamptz;

-- 2. Nullify blank phone strings so the unique index works correctly
UPDATE public.profiles SET phone = NULL WHERE phone = '';

-- 3. Unique partial index: only index non-null phones
CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_unique_idx
  ON public.profiles (phone)
  WHERE phone IS NOT NULL;

-- 4. MSG91 webhook events table
CREATE TABLE IF NOT EXISTS public.msg91_webhook_events (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id    text        NOT NULL,
  event_type  text        NOT NULL,
  mobile      text,
  payload     jsonb       NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS msg91_webhook_events_event_id_idx
  ON public.msg91_webhook_events (event_id);

ALTER TABLE public.msg91_webhook_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service_role_all" ON public.msg91_webhook_events
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');
