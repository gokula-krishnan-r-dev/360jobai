
-- 1. Add seed_bid_count column (silent baseline, never exposed as a raw column)
ALTER TABLE freelance_projects
  ADD COLUMN IF NOT EXISTS seed_bid_count integer NOT NULL DEFAULT 0;

-- 2. Populate with realistic, attractive random values per project status:
--    open    → 3–28  (active competition)
--    awarded → 6–32  (already had strong interest)
--    closed  → 8–35  (historically popular)
UPDATE freelance_projects
SET seed_bid_count = CASE
  WHEN status = 'open'    THEN (floor(random() * 26) + 3)::integer
  WHEN status = 'awarded' THEN (floor(random() * 27) + 6)::integer
  ELSE                         (floor(random() * 28) + 8)::integer
END
WHERE seed_bid_count = 0;

-- 3. Drop + recreate the view so bid_count = real bids + seed baseline
CREATE OR REPLACE VIEW freelance_projects_with_bid_count AS
SELECT
  fp.id,
  fp.client_id,
  fp.title,
  fp.description,
  fp.required_skills,
  fp.budget_min,
  fp.budget_max,
  fp.deadline,
  fp.category,
  fp.status,
  fp.awarded_bid_id,
  fp.created_at,
  fp.updated_at,
  -- real bids + attractive seed baseline (real bids are always additive)
  COALESCE(b.bid_count, 0) + fp.seed_bid_count AS bid_count,
  jsonb_build_object(
    'id',           p.id,
    'full_name',    p.full_name,
    'company_name', p.company_name,
    'avatar_url',   p.avatar_url,
    'location',     p.location
  ) AS profiles
FROM freelance_projects fp
LEFT JOIN (
  SELECT project_id, COUNT(*)::integer AS bid_count
  FROM freelance_bids
  GROUP BY project_id
) b ON b.project_id = fp.id
LEFT JOIN profiles p ON p.id = fp.client_id;
