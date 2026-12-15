-- 1. Update the cron function to give a much higher seed_bid_count when refreshing
CREATE OR REPLACE FUNCTION auto_refresh_bid_windows()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE freelance_projects
  SET
    expires_at = now() + (floor(random() * 2) + 4) * interval '1 minute',
    seed_bid_count = floor(random() * 35) + 15, -- 15 to 49 simulated joined users
    updated_at = now()
  WHERE status = 'open'
    AND expires_at IS NOT NULL
    AND expires_at < now();
END;
$$;

-- 2. Immediately bump the numbers for all currently open projects that have a low simulated count
UPDATE freelance_projects
SET seed_bid_count = floor(random() * 35) + 15
WHERE status = 'open' AND seed_bid_count < 15;