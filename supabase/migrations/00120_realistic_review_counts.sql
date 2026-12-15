
-- Redistribute total_reviews across a realistic long-tail curve.
-- Most profiles: 1–20 reviews. A tail of established profiles: 21–75.
-- Uses each row's UUID as entropy (stable, reproducible).
-- Only touches seeded rows (total_reviews > 0 AND no real reviews in rms_reviews).

WITH hex AS (
  SELECT
    id,
    ('x' || substr(replace(id::text,'-',''),  1, 8))::bit(32)::int8 & 255 AS h1,
    ('x' || substr(replace(id::text,'-',''),  9, 8))::bit(32)::int8 & 255 AS h2,
    ('x' || substr(replace(id::text,'-',''), 17, 8))::bit(32)::int8 & 255 AS h3
  FROM rms_skills
  WHERE total_reviews > 0
    AND id NOT IN (SELECT DISTINCT skill_id FROM rms_reviews)
),
computed AS (
  SELECT
    id,
    -- Combined 0-255 noise → 0.0–1.0
    ((h1 * 65536 + h2 * 256 + h3)::numeric / 16777215.0) AS rnd
  FROM hex
),
bucketed AS (
  SELECT
    id,
    rnd,
    CASE
      -- 55% of profiles: 1–8 reviews  (new/quiet)
      WHEN rnd < 0.55  THEN GREATEST(1, ROUND(rnd / 0.55 * 7 + 1)::int)
      -- 30% of profiles: 9–20 reviews (active)
      WHEN rnd < 0.85  THEN ROUND(9 + (rnd - 0.55) / 0.30 * 11)::int
      -- 12% of profiles: 21–45 reviews (popular)
      WHEN rnd < 0.97  THEN ROUND(21 + (rnd - 0.85) / 0.12 * 24)::int
      -- 3% of profiles: 46–75 reviews  (top-rated veterans)
      ELSE              ROUND(46 + (rnd - 0.97) / 0.03 * 29)::int
    END AS new_reviews
  FROM computed
)
UPDATE rms_skills sk
SET
  total_reviews = b.new_reviews,
  updated_at    = now()
FROM bucketed b
WHERE sk.id = b.id;
