
-- Drop and recreate view with expires_at included
DROP VIEW IF EXISTS freelance_projects_with_bid_count;

CREATE VIEW freelance_projects_with_bid_count AS
SELECT
  fp.id,
  fp.client_id,
  fp.title,
  fp.description,
  fp.required_skills,
  fp.budget_min,
  fp.budget_max,
  fp.deadline,
  fp.expires_at,
  fp.category,
  fp.status,
  fp.awarded_bid_id,
  fp.created_at,
  fp.updated_at,
  fp.seed_bid_count,
  (COALESCE(b.bid_count, 0) + fp.seed_bid_count) AS bid_count,
  jsonb_build_object(
    'id', p.id,
    'full_name', p.full_name,
    'company_name', p.company_name,
    'avatar_url', p.avatar_url,
    'location', p.location
  ) AS profiles
FROM freelance_projects fp
LEFT JOIN (
  SELECT project_id, COUNT(*)::integer AS bid_count
  FROM freelance_bids
  GROUP BY project_id
) b ON b.project_id = fp.id
LEFT JOIN profiles p ON p.id = fp.client_id;
