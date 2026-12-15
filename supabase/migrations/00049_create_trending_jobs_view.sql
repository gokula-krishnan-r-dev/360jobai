
-- View: trending jobs = most applications in the last 7 days among active jobs
CREATE OR REPLACE VIEW trending_jobs AS
SELECT
  j.id,
  j.employer_id,
  j.title,
  j.location,
  j.category,
  j.experience_level,
  j.salary_min,
  j.salary_max,
  j.status,
  j.created_at,
  j.updated_at,
  COUNT(a.id)::integer AS apply_count_week,
  jsonb_build_object(
    'id',           p.id,
    'full_name',    p.full_name,
    'company_name', p.company_name,
    'avatar_url',   p.avatar_url,
    'location',     p.location
  ) AS profiles
FROM jobs j
LEFT JOIN applications a
  ON a.job_id = j.id
  AND a.created_at >= NOW() - INTERVAL '7 days'
LEFT JOIN profiles p ON p.id = j.employer_id
WHERE j.status = 'active'
GROUP BY j.id, p.id
ORDER BY apply_count_week DESC, j.created_at DESC;
