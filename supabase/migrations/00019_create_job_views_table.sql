
-- Job views tracking table
CREATE TABLE IF NOT EXISTS job_views (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id      uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  viewer_id   uuid REFERENCES profiles(id) ON DELETE SET NULL,
  viewed_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS job_views_job_id_idx      ON job_views(job_id);
CREATE INDEX IF NOT EXISTS job_views_viewer_id_idx   ON job_views(viewer_id);
CREATE INDEX IF NOT EXISTS job_views_viewed_at_idx   ON job_views(viewed_at);

-- Unique constraint: one view per viewer per job (for registered users)
CREATE UNIQUE INDEX IF NOT EXISTS job_views_unique_user_job
  ON job_views(job_id, viewer_id)
  WHERE viewer_id IS NOT NULL;

-- RLS
ALTER TABLE job_views ENABLE ROW LEVEL SECURITY;

-- Anyone can insert a view (upsert from JobDetail)
CREATE POLICY "job_views_insert"
  ON job_views FOR INSERT
  WITH CHECK (true);

-- Employers can read views for their own jobs
CREATE POLICY "job_views_employer_read"
  ON job_views FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM jobs
      WHERE jobs.id = job_views.job_id
        AND jobs.employer_id = auth.uid()
    )
  );
