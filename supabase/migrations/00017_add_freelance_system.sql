
-- ── Freelance Projects ────────────────────────────────────────────────────────
CREATE TABLE freelance_projects (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id     uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  title         text NOT NULL,
  description   text NOT NULL,
  required_skills text[] NOT NULL DEFAULT '{}',
  budget_min    integer NOT NULL,
  budget_max    integer NOT NULL,
  deadline      date,
  category      text NOT NULL,
  status        text NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open','awarded','closed')),
  awarded_bid_id uuid,          -- filled after award (FK added below)
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE freelance_projects ENABLE ROW LEVEL SECURITY;

-- Anyone can read open projects
CREATE POLICY "fp_select_public" ON freelance_projects
  FOR SELECT USING (true);

-- Authenticated users can post projects
CREATE POLICY "fp_insert_auth" ON freelance_projects
  FOR INSERT TO authenticated WITH CHECK (client_id = auth.uid());

-- Only owner can update/delete
CREATE POLICY "fp_update_own" ON freelance_projects
  FOR UPDATE TO authenticated USING (client_id = auth.uid());

CREATE POLICY "fp_delete_own" ON freelance_projects
  FOR DELETE TO authenticated USING (client_id = auth.uid());

-- ── Freelance Bids ────────────────────────────────────────────────────────────
CREATE TABLE freelance_bids (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id      uuid NOT NULL REFERENCES freelance_projects(id) ON DELETE CASCADE,
  freelancer_id   uuid NOT NULL DEFAULT auth.uid() REFERENCES profiles(id) ON DELETE CASCADE,
  proposed_price  integer NOT NULL,
  delivery_days   integer NOT NULL,
  cover_message   text NOT NULL,
  portfolio_url   text,
  status          text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','awarded','rejected')),
  created_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE(project_id, freelancer_id)   -- one bid per freelancer per project
);

ALTER TABLE freelance_bids ENABLE ROW LEVEL SECURITY;

-- Project owner can see all bids on their projects
CREATE POLICY "fb_select_owner" ON freelance_bids
  FOR SELECT TO authenticated
  USING (
    freelancer_id = auth.uid()
    OR project_id IN (
      SELECT id FROM freelance_projects WHERE client_id = auth.uid()
    )
  );

-- Anyone can count bids (for marketplace display)
CREATE POLICY "fb_select_count_public" ON freelance_bids
  FOR SELECT USING (true);

-- Freelancer inserts own bid
CREATE POLICY "fb_insert_own" ON freelance_bids
  FOR INSERT TO authenticated WITH CHECK (freelancer_id = auth.uid());

-- Project owner can update bid status (award/reject)
CREATE POLICY "fb_update_owner" ON freelance_bids
  FOR UPDATE TO authenticated
  USING (
    project_id IN (
      SELECT id FROM freelance_projects WHERE client_id = auth.uid()
    )
  );

-- Freelancer can delete own pending bid
CREATE POLICY "fb_delete_own" ON freelance_bids
  FOR DELETE TO authenticated
  USING (freelancer_id = auth.uid() AND status = 'pending');

-- ── Back-reference FK ────────────────────────────────────────────────────────
ALTER TABLE freelance_projects
  ADD CONSTRAINT fk_awarded_bid
  FOREIGN KEY (awarded_bid_id)
  REFERENCES freelance_bids(id)
  ON DELETE SET NULL
  DEFERRABLE INITIALLY DEFERRED;

-- ── Indexes ───────────────────────────────────────────────────────────────────
CREATE INDEX idx_fp_client   ON freelance_projects(client_id);
CREATE INDEX idx_fp_status   ON freelance_projects(status);
CREATE INDEX idx_fp_category ON freelance_projects(category);
CREATE INDEX idx_fb_project  ON freelance_bids(project_id);
CREATE INDEX idx_fb_freelancer ON freelance_bids(freelancer_id);

-- ── updated_at trigger ───────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

CREATE TRIGGER trg_fp_updated_at
  BEFORE UPDATE ON freelance_projects
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
