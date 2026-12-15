
ALTER TABLE freelance_projects
  ADD COLUMN IF NOT EXISTS expires_at timestamptz;

-- Back-fill open projects that have no expires_at with a window of 30min from now
UPDATE freelance_projects
SET expires_at = NOW() + INTERVAL '30 minutes'
WHERE status = 'open' AND expires_at IS NULL;
