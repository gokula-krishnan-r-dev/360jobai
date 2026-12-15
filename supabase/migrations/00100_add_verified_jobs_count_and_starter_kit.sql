
-- Add verified_jobs_count to profiles (number of awarded freelance jobs, confirmed by employer)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS verified_jobs_count integer NOT NULL DEFAULT 0;

-- Create a secure RPC that returns the caller's own verified job count
-- Uses SECURITY DEFINER so frontend cannot spoof the count
CREATE OR REPLACE FUNCTION get_my_verified_jobs_count()
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT verified_jobs_count
  FROM profiles
  WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION get_my_verified_jobs_count() TO authenticated;

-- Helper: recalculate verified_jobs_count for a user from awarded bids
-- Called server-side when a project is completed/payment released
CREATE OR REPLACE FUNCTION recalculate_verified_jobs_count(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  SELECT COUNT(*)::integer
  INTO v_count
  FROM freelance_bids fb
  JOIN freelance_projects fp ON fp.id = fb.project_id
  WHERE fb.freelancer_id = p_user_id
    AND fb.status = 'awarded'
    AND fp.status = 'awarded'
    AND fp.escrow_status = 'released';

  UPDATE profiles SET verified_jobs_count = v_count WHERE id = p_user_id;
END;
$$;

GRANT EXECUTE ON FUNCTION recalculate_verified_jobs_count(uuid) TO service_role;

-- RLS: freelancers can read their own count via profiles
-- (profiles table already has RLS; this just ensures the column is readable)
