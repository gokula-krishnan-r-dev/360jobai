
-- RPC: admin-only function to check if a user has a push subscription
-- Returns user details + subscription status in one query
CREATE OR REPLACE FUNCTION get_user_push_status(lookup_email TEXT)
RETURNS TABLE (
  user_id       UUID,
  email         TEXT,
  full_name     TEXT,
  has_sub       BOOLEAN,
  sub_count     BIGINT,
  sub_created   TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    u.id                      AS user_id,
    u.email                   AS email,
    p.full_name               AS full_name,
    COUNT(ps.id) > 0          AS has_sub,
    COUNT(ps.id)              AS sub_count,
    MAX(ps.created_at)        AS sub_created
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.id = u.id
  LEFT JOIN public.push_subscriptions ps ON ps.user_id = u.id
  WHERE LOWER(u.email) = LOWER(lookup_email)
  GROUP BY u.id, u.email, p.full_name;
END;
$$;

-- Allow authenticated users to call it (admin check is in the UI)
GRANT EXECUTE ON FUNCTION get_user_push_status(TEXT) TO authenticated;
