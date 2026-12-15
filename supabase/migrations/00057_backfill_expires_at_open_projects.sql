
-- Reset expires_at for ALL open projects to a fresh staggered window
-- Spreads expiry over the next 1–8 hours from now so landing page stays populated
UPDATE freelance_projects
SET expires_at = now() + (random() * interval '7 hours') + interval '1 hour'
WHERE status = 'open';
