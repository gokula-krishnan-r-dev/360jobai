
-- SECURITY DEFINER function: safely returns monthly leaderboard aggregates
-- without exposing raw referral tables to public reads
CREATE OR REPLACE FUNCTION get_monthly_referral_leaderboard(limit_rows int DEFAULT 20)
RETURNS TABLE (
  rank          bigint,
  user_id       uuid,
  display_name  text,
  avatar_url    text,
  total_clicks  bigint,
  total_apps    bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    ROW_NUMBER() OVER (ORDER BY COUNT(rc.id) DESC, MIN(rc.created_at)) AS rank,
    p.id                                          AS user_id,
    -- First name + last initial for privacy
    CASE
      WHEN p.full_name IS NOT NULL AND p.full_name <> ''
        THEN SPLIT_PART(p.full_name, ' ', 1) ||
             CASE WHEN SPLIT_PART(p.full_name, ' ', 2) <> ''
               THEN ' ' || LEFT(SPLIT_PART(p.full_name, ' ', 2), 1) || '.'
               ELSE '' END
      ELSE 'Anonymous'
    END                                           AS display_name,
    p.avatar_url                                  AS avatar_url,
    COALESCE(clicks.cnt, 0)                       AS total_clicks,
    COUNT(rc.id)                                  AS total_apps
  FROM referral_codes rcode
  JOIN profiles p ON p.id = rcode.user_id
  -- Only conversions this calendar month
  LEFT JOIN referral_conversions rc
    ON rc.referral_code = rcode.code
    AND DATE_TRUNC('month', rc.created_at) = DATE_TRUNC('month', NOW())
  -- Click counts this month
  LEFT JOIN (
    SELECT referral_code, COUNT(*) AS cnt
    FROM referral_clicks
    WHERE DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())
    GROUP BY referral_code
  ) clicks ON clicks.referral_code = rcode.code
  GROUP BY p.id, p.full_name, p.avatar_url, clicks.cnt
  HAVING COUNT(rc.id) > 0
  ORDER BY COUNT(rc.id) DESC, MIN(rc.created_at)
  LIMIT limit_rows;
$$;

-- Allow anon + authenticated to call this function
GRANT EXECUTE ON FUNCTION get_monthly_referral_leaderboard(int) TO anon, authenticated;
