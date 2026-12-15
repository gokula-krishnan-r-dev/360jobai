-- ── Auto-renew expired freelance projects ─────────────────────────────────
-- Projects expire 60 min after posting. We reset expires_at to NOW()+60min
-- whenever the bid window closes so projects stay permanently live.

-- Step 1: Replace function — drop deadline condition (deadline is always NULL now)
CREATE OR REPLACE FUNCTION auto_refresh_bid_windows()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE freelance_projects
  SET
    expires_at = now() + interval '60 minutes',
    updated_at = now()
  WHERE
    status     = 'open'
    AND expires_at < now();

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$;

GRANT EXECUTE ON FUNCTION auto_refresh_bid_windows() TO anon, authenticated;

-- Step 2: pg_cron — every minute, renew any expired open projects
SELECT cron.schedule(
  'auto-renew-freelance-projects',
  '* * * * *',
  $$
    UPDATE freelance_projects
    SET
      expires_at = now() + interval '60 minutes',
      updated_at = now()
    WHERE
      status     = 'open'
      AND expires_at < now();
  $$
);