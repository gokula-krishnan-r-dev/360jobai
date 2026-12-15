
-- ── Fix: Storage upload/update/delete must require authenticated user ──────
-- Previously these policies had no auth check — any anonymous user could
-- upload or delete files in the releases bucket.

DROP POLICY IF EXISTS "Auth upload releases"  ON storage.objects;
DROP POLICY IF EXISTS "Auth update releases"  ON storage.objects;
DROP POLICY IF EXISTS "Auth delete releases"  ON storage.objects;

-- Only authenticated users (service role uploads in production via Edge Function)
CREATE POLICY "Auth upload releases" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'releases'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Auth update releases" ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'releases'
    AND auth.role() = 'authenticated'
  );

CREATE POLICY "Auth delete releases" ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'releases'
    AND auth.role() = 'authenticated'
  );

-- Public read stays open (downloads must work without login)
-- "Public read releases" policy already exists — no change needed.
