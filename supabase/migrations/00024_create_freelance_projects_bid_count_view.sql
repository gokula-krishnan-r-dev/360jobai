
CREATE OR REPLACE VIEW freelance_projects_with_bid_count AS
SELECT
  fp.*,
  COALESCE(b.bid_count, 0) AS bid_count
FROM freelance_projects fp
LEFT JOIN (
  SELECT project_id, COUNT(*)::int AS bid_count
  FROM freelance_bids
  GROUP BY project_id
) b ON b.project_id = fp.id;

-- Allow anon + authenticated reads (same as the base table)
GRANT SELECT ON freelance_projects_with_bid_count TO anon, authenticated;
