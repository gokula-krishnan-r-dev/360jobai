
-- Add banner_url column to profiles for company background images
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS banner_url text;

-- Storage bucket for company images (avatar + banner)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-images',
  'company-images',
  true,
  5242880,
  ARRAY['image/jpeg','image/png','image/webp','image/gif','image/avif']
)
ON CONFLICT (id) DO NOTHING;

-- Public read access
CREATE POLICY "company_images_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'company-images');

-- Authenticated users can upload/update/delete their own files
CREATE POLICY "company_images_auth_insert"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'company-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "company_images_auth_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'company-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "company_images_auth_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'company-images' AND (storage.foldername(name))[1] = auth.uid()::text);
