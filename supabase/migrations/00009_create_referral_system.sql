
-- Unique referral code per seeker
CREATE TABLE referral_codes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  code       text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE referral_codes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "owner_manage" ON referral_codes FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
-- Service role needs to read codes to track clicks (anon visits)
CREATE POLICY "service_read" ON referral_codes FOR SELECT USING (true);

-- Click tracking (one row per referral link visit)
CREATE TABLE referral_clicks (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code text NOT NULL,
  job_id        uuid REFERENCES jobs(id) ON DELETE SET NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE referral_clicks ENABLE ROW LEVEL SECURITY;
-- Anon/auth users can insert clicks; owner can read their own (via code join)
CREATE POLICY "anyone_insert_click" ON referral_clicks FOR INSERT WITH CHECK (true);
CREATE POLICY "owner_read_clicks" ON referral_clicks FOR SELECT
  USING (
    referral_code IN (
      SELECT code FROM referral_codes WHERE user_id = auth.uid()
    )
  );

-- Conversion tracking (referred user signed up + applied)
CREATE TABLE referral_conversions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referral_code    text NOT NULL,
  referred_user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  job_id           uuid REFERENCES jobs(id) ON DELETE SET NULL,
  created_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE referral_conversions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone_insert_conversion" ON referral_conversions FOR INSERT WITH CHECK (true);
CREATE POLICY "owner_read_conversions" ON referral_conversions FOR SELECT
  USING (
    referral_code IN (
      SELECT code FROM referral_codes WHERE user_id = auth.uid()
    )
  );

CREATE INDEX idx_referral_clicks_code    ON referral_clicks(referral_code);
CREATE INDEX idx_referral_conversions_code ON referral_conversions(referral_code);
