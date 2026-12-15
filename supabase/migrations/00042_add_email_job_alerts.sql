
-- Public email-based job alert subscriptions (no auth required)
CREATE TABLE IF NOT EXISTS public.email_job_alerts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email       text NOT NULL,
  keywords    text[] NOT NULL DEFAULT '{}',
  frequency   text NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly')),
  active      boolean NOT NULL DEFAULT true,
  confirmed   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(email)
);

CREATE INDEX IF NOT EXISTS idx_email_job_alerts_email  ON public.email_job_alerts(email);
CREATE INDEX IF NOT EXISTS idx_email_job_alerts_active ON public.email_job_alerts(active) WHERE active = true;

ALTER TABLE public.email_job_alerts ENABLE ROW LEVEL SECURITY;

-- Allow anyone to subscribe (INSERT)
CREATE POLICY "anyone_can_subscribe"
  ON public.email_job_alerts FOR INSERT
  WITH CHECK (true);

-- Only allow SELECT/UPDATE by the row owner (via email match via service role in cron)
-- Users cannot read others' rows
CREATE POLICY "no_public_select"
  ON public.email_job_alerts FOR SELECT
  USING (false);
