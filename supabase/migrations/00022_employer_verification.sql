
-- 1. Add verification columns to profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS is_verified boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  ADD COLUMN IF NOT EXISTS verification_rejected_reason text;

-- 2. Create employer_verifications table for tracking multi-step verification
CREATE TABLE IF NOT EXISTS employer_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Step 1: Email verification
  email_code text,
  email_verified boolean NOT NULL DEFAULT false,
  email_verified_at timestamptz,

  -- Step 2: Company domain verification  
  domain_email text,
  domain_code text,
  domain_verified boolean NOT NULL DEFAULT false,
  domain_verified_at timestamptz,

  -- Step 3: Business identity
  linkedin_url text,
  gst_number text,
  identity_submitted boolean NOT NULL DEFAULT false,
  identity_submitted_at timestamptz,

  -- Overall status
  status text NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'submitted', 'approved', 'rejected')),
  admin_notes text,
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES profiles(id),

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Only one active verification per employer
CREATE UNIQUE INDEX IF NOT EXISTS employer_verifications_active_unique
  ON employer_verifications(employer_id)
  WHERE status IN ('in_progress', 'submitted');

-- 3. RLS
ALTER TABLE employer_verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Employers view own verification"
  ON employer_verifications FOR SELECT
  USING (employer_id = auth.uid());

CREATE POLICY "Employers insert own verification"
  ON employer_verifications FOR INSERT
  WITH CHECK (employer_id = auth.uid());

CREATE POLICY "Employers update own in_progress verification"
  ON employer_verifications FOR UPDATE
  USING (employer_id = auth.uid() AND status = 'in_progress');

CREATE POLICY "Service role manages all verifications"
  ON employer_verifications FOR ALL
  USING (auth.role() = 'service_role');

-- 4. Trigger: keep profiles.verification_status in sync when verification changes
CREATE OR REPLACE FUNCTION sync_employer_verification_status()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  IF NEW.status = 'approved' THEN
    UPDATE profiles SET
      verification_status = 'verified',
      is_verified = true
    WHERE id = NEW.employer_id;
  ELSIF NEW.status = 'rejected' THEN
    UPDATE profiles SET
      verification_status = 'rejected',
      is_verified = false
    WHERE id = NEW.employer_id;
  ELSIF NEW.status = 'submitted' THEN
    UPDATE profiles SET
      verification_status = 'pending',
      is_verified = false
    WHERE id = NEW.employer_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_verification_status_change ON employer_verifications;
CREATE TRIGGER on_verification_status_change
  AFTER UPDATE OF status ON employer_verifications
  FOR EACH ROW
  WHEN (OLD.status IS DISTINCT FROM NEW.status)
  EXECUTE FUNCTION sync_employer_verification_status();

-- 5. Updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$;

DROP TRIGGER IF EXISTS employer_verifications_updated_at ON employer_verifications;
CREATE TRIGGER employer_verifications_updated_at
  BEFORE UPDATE ON employer_verifications
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
