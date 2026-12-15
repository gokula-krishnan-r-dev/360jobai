
-- Use replace() to strip dashes from UUID before hex parsing
UPDATE rms_skills
SET
  avg_rating = ROUND(
    (
      3.1
      + (('x' || substr(replace(id::text, '-', ''),  1, 8))::bit(32)::int8 & 255)::numeric / 255 * 0.6
      + (('x' || substr(replace(id::text, '-', ''),  9, 8))::bit(32)::int8 & 255)::numeric / 255 * 0.6
      + (('x' || substr(replace(id::text, '-', ''), 17, 8))::bit(32)::int8 & 255)::numeric / 255 * 0.5
    )::numeric, 1
  ),
  total_reviews = GREATEST(3,
    total_reviews
    + (('x' || substr(replace(id::text, '-', ''), 25, 8))::bit(32)::int8 & 31)::int
    - 15
  ),
  updated_at = now()
WHERE avg_rating = 4.90
  AND total_reviews > 0;
