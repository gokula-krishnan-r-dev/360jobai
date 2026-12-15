
-- Function: roll forward bid windows for projects whose expires_at has passed
-- but deadline is still in the future. Called from the frontend on page load.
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
    expires_at = now() + interval '8 hours',
    updated_at = now()
  WHERE
    status    = 'open'
    AND deadline >= now()::date          -- deadline still future
    AND expires_at < now();              -- bid window already closed

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$;

-- Grant execute to anon + authenticated so frontend RPC calls work
GRANT EXECUTE ON FUNCTION auto_refresh_bid_windows() TO anon, authenticated;
