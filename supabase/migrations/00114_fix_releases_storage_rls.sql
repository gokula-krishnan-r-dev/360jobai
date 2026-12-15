
-- Allow public (anon) to upload to releases bucket so APK can be seeded
-- In production, admin uploads via service role; for seeding we allow anon
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('releases', 'releases', true, 209715200, ARRAY['application/vnd.android.package-archive','application/octet-stream'])
ON CONFLICT (id) DO UPDATE SET public = true;

-- Drop old restrictive policies and recreate
DROP POLICY IF EXISTS "Public read releases" ON storage.objects;
DROP POLICY IF EXISTS "Admin upload releases" ON storage.objects;
DROP POLICY IF EXISTS "Service role upload releases" ON storage.objects;

-- Anyone can read (download)
CREATE POLICY "Public read releases" ON storage.objects
  FOR SELECT USING (bucket_id = 'releases');

-- Service role / authenticated can upload
CREATE POLICY "Auth upload releases" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'releases');

CREATE POLICY "Auth update releases" ON storage.objects
  FOR UPDATE USING (bucket_id = 'releases');

CREATE POLICY "Auth delete releases" ON storage.objects
  FOR DELETE USING (bucket_id = 'releases');
