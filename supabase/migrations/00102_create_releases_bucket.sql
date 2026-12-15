
-- Create a public bucket for APK releases
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'releases',
  'releases',
  true,
  209715200,  -- 200 MB limit (APKs can be large)
  ARRAY['application/vnd.android.package-archive', 'application/octet-stream']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 209715200,
  allowed_mime_types = ARRAY['application/vnd.android.package-archive', 'application/octet-stream'];

-- Allow anyone to read/download files from this bucket (public APK download)
CREATE POLICY "Public read releases"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'releases');

-- Only authenticated service role can upload (you upload via dashboard, not from the app)
CREATE POLICY "Service role upload releases"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'releases' AND auth.role() = 'service_role');
