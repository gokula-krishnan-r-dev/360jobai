
-- Add boost fields to rms_skills
ALTER TABLE rms_skills
  ADD COLUMN IF NOT EXISTS is_boosted      BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS boost_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS boost_plan      TEXT CHECK (boost_plan IN ('basic','premium','spotlight'));

-- Create rms_boosts history table
CREATE TABLE IF NOT EXISTS rms_boosts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_id      UUID NOT NULL REFERENCES rms_skills(id) ON DELETE CASCADE,
  provider_id   UUID NOT NULL REFERENCES profiles(id)  ON DELETE CASCADE,
  plan          TEXT NOT NULL CHECK (plan IN ('basic','premium','spotlight')),
  duration_days INT  NOT NULL,
  starts_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at    TIMESTAMPTZ NOT NULL,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-expire: function that marks expired boosts inactive + clears skill boost flags
CREATE OR REPLACE FUNCTION expire_rms_boosts() RETURNS void
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Mark expired boost records inactive
  UPDATE rms_boosts
  SET    is_active = FALSE
  WHERE  is_active = TRUE AND expires_at < NOW();

  -- Clear boost flags on skills whose active boost has expired
  UPDATE rms_skills s
  SET    is_boosted = FALSE,
         boost_expires_at = NULL,
         boost_plan = NULL
  WHERE  s.is_boosted = TRUE
    AND  s.boost_expires_at < NOW();
END;
$$;

-- Index for fast featured-first queries
CREATE INDEX IF NOT EXISTS idx_rms_skills_boost ON rms_skills (is_boosted DESC, boost_expires_at) WHERE is_boosted = TRUE;
CREATE INDEX IF NOT EXISTS idx_rms_boosts_skill  ON rms_boosts (skill_id, is_active);

-- RLS
ALTER TABLE rms_boosts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "providers_read_own_boosts" ON rms_boosts
  FOR SELECT USING (provider_id = auth.uid());

CREATE POLICY "providers_insert_boost" ON rms_boosts
  FOR INSERT WITH CHECK (provider_id = auth.uid());

CREATE POLICY "admin_all_boosts" ON rms_boosts
  FOR ALL USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
