
-- Create company-logos storage bucket (public)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-logos',
  'company-logos',
  true,
  1048576,
  ARRAY['image/jpeg','image/png','image/gif','image/webp','image/avif']
)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload their own logo (path: {user_id}/*)
CREATE POLICY "Employers can upload their logo"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'company-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow public read
CREATE POLICY "Company logos are publicly readable"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'company-logos');

-- Allow owners to update/replace
CREATE POLICY "Employers can update their logo"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'company-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow owners to delete
CREATE POLICY "Employers can delete their logo"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'company-logos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);
