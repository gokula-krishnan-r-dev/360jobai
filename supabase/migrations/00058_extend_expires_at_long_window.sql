
-- Extend expires_at for all open projects: stagger over next 12–48 hours
-- so they stay live for a long time and don't all expire at once.
UPDATE freelance_projects
SET expires_at = now() + (random() * interval '36 hours') + interval '12 hours'
WHERE status = 'open';
