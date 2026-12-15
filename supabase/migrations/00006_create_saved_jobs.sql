
CREATE TABLE saved_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, job_id)
);

ALTER TABLE saved_jobs ENABLE ROW LEVEL SECURITY;

-- Authenticated: full CRUD on own rows only
CREATE POLICY "saved_jobs_select_own" ON saved_jobs
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "saved_jobs_insert_own" ON saved_jobs
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "saved_jobs_delete_own" ON saved_jobs
  FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Anon: no access
CREATE POLICY "saved_jobs_anon_none" ON saved_jobs
  FOR ALL TO anon USING (false);
