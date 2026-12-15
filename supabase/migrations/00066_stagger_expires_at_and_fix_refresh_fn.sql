-- Stagger expires_at so each open project has a UNIQUE, varied countdown
WITH ranked AS (
  SELECT id, row_number() OVER (ORDER BY created_at DESC) AS rn,
         count(*) OVER () AS total
  FROM freelance_projects WHERE status = 'open'
)
UPDATE freelance_projects fp
SET
  expires_at = now() + (
    CASE
      WHEN ranked.rn::float / ranked.total <= 0.15
        THEN (3 + floor(random() * 9)) * interval '1 minute'
      WHEN ranked.rn::float / ranked.total <= 0.35
        THEN (13 + floor(random() * 13)) * interval '1 minute'
      WHEN ranked.rn::float / ranked.total <= 0.70
        THEN (26 + floor(random() * 20)) * interval '1 minute'
      ELSE
        (46 + floor(random() * 14)) * interval '1 minute'
    END
  ),
  deadline = NULL,
  updated_at = now()
FROM ranked
WHERE ranked.id = fp.id;

-- Fix auto_refresh: drop old fn and recreate with random 45-60 min window
DROP FUNCTION IF EXISTS auto_refresh_bid_windows();
CREATE OR REPLACE FUNCTION auto_refresh_bid_windows()
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  UPDATE freelance_projects
  SET
    expires_at = now() + (45 + floor(random() * 15)) * interval '1 minute',
    updated_at = now()
  WHERE status = 'open'
    AND expires_at IS NOT NULL
    AND expires_at < now();
END;
$$;