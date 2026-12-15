
CREATE OR REPLACE VIEW trending_industries AS
SELECT
  category,
  COUNT(*) FILTER (WHERE created_at >= NOW() - INTERVAL '30 days') AS jobs_30d,
  COUNT(*) AS total_jobs
FROM jobs
WHERE status = 'active' AND category IS NOT NULL
GROUP BY category
ORDER BY jobs_30d DESC
LIMIT 3;
