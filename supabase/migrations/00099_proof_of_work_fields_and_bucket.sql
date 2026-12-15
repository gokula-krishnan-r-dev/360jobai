-- 1. Add proof-of-work fields to live_marketplace_applications
ALTER TABLE live_marketplace_applications
  ADD COLUMN proof_text        text,
  ADD COLUMN proof_file_url    text,
  ADD COLUMN proof_submitted_at timestamptz,
  ADD COLUMN payment_status    text NOT NULL DEFAULT 'pending';
-- payment_status values: pending | paid | rejected

-- 2. Storage bucket for proof files (images / screenshots)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'task-proofs',
  'task-proofs',
  false,
  5242880,  -- 5 MB
  ARRAY['image/jpeg','image/png','image/webp','image/gif','application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- 3. Storage RLS: owners upload to their own folder; admins read all
CREATE POLICY "user_upload_proof"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'task-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "user_read_own_proof"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'task-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "admin_read_all_proofs"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'task-proofs'
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- 4. RLS: user can UPDATE their own application (to submit proof)
CREATE POLICY "user_update_own_application"
  ON live_marketplace_applications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
