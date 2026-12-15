
-- Company follows table
CREATE TABLE company_follows (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  employer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(follower_id, employer_id)
);

ALTER TABLE company_follows ENABLE ROW LEVEL SECURITY;

-- Followers can manage their own follows
CREATE POLICY "followers_select_own" ON company_follows
  FOR SELECT TO authenticated USING (follower_id = auth.uid());

CREATE POLICY "followers_insert_own" ON company_follows
  FOR INSERT TO authenticated WITH CHECK (follower_id = auth.uid());

CREATE POLICY "followers_delete_own" ON company_follows
  FOR DELETE TO authenticated USING (follower_id = auth.uid());

-- Employers can see who follows them
CREATE POLICY "employer_see_followers" ON company_follows
  FOR SELECT TO authenticated USING (employer_id = auth.uid());

-- Index for efficient lookups
CREATE INDEX idx_company_follows_follower ON company_follows(follower_id);
CREATE INDEX idx_company_follows_employer ON company_follows(employer_id);
