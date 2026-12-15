
CREATE TABLE job_alerts (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  keywords     text[] NOT NULL DEFAULT '{}',
  category     text,
  frequency    text NOT NULL DEFAULT 'instant' CHECK (frequency IN ('instant', 'daily')),
  active       boolean NOT NULL DEFAULT true,
  last_sent_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE job_alerts ENABLE ROW LEVEL SECURITY;

-- Seekers fully manage their own alerts
CREATE POLICY "seeker_manage_own_alerts"
  ON job_alerts FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Anon: no access
CREATE POLICY "anon_no_alerts"
  ON job_alerts FOR ALL
  TO anon
  USING (false);

CREATE INDEX idx_job_alerts_user_id ON job_alerts(user_id);
CREATE INDEX idx_job_alerts_active  ON job_alerts(active) WHERE active = true;
