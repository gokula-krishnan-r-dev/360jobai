ALTER TABLE jobs ADD COLUMN slug text UNIQUE;
-- Update existing jobs
UPDATE jobs SET slug = title || '-' || substr(id::text, 1, 8) WHERE slug IS NULL;
-- Make it not null? Wait, maybe just let it be unique.
