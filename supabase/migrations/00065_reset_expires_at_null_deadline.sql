-- Reset all open projects: expires_at = NOW()+60min, deadline = NULL
-- This ensures countdown shows ≤60min, never a far-future date
UPDATE freelance_projects
SET
  expires_at = now() + interval '60 minutes',
  deadline   = NULL,
  updated_at = now()
WHERE status = 'open';