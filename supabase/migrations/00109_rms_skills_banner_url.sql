
-- Add banner_url to rms_skills for provider-uploaded hero images
ALTER TABLE rms_skills ADD COLUMN IF NOT EXISTS banner_url text;

-- Storage bucket for skill hero banners
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'rms-skill-banners',
  'rms-skill-banners',
  true,
  5242880,  -- 5 MB (we compress client-side to ≤1 MB)
  ARRAY['image/jpeg','image/png','image/webp','image/avif']
)
ON CONFLICT (id) DO NOTHING;

-- Public read
CREATE POLICY "rms_banner_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'rms-skill-banners');

-- Provider can upload their own banners
CREATE POLICY "rms_banner_provider_insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'rms-skill-banners'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Provider can update/delete their own banners
CREATE POLICY "rms_banner_provider_update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'rms-skill-banners'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "rms_banner_provider_delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'rms-skill-banners'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
