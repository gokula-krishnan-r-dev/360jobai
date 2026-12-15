ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS trust_score smallint DEFAULT 50 CHECK (trust_score >= 0 AND trust_score <= 100),
  ADD COLUMN IF NOT EXISTS account_status text DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'banned', 'under_review')),
  ADD COLUMN IF NOT EXISTS is_email_verified boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_phone_verified boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_identity_verified boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS verification_status text DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'pending', 'verified', 'rejected')),
  ADD COLUMN IF NOT EXISTS risk_flags jsonb DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS last_login_at timestamptz,
  ADD COLUMN IF NOT EXISTS last_login_ip inet,
  ADD COLUMN IF NOT EXISTS failed_login_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS created_by_admin boolean DEFAULT false;

-- user_reports table
CREATE TABLE IF NOT EXISTS public.user_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid REFERENCES public.profiles(id),
  reported_id uuid NOT NULL REFERENCES public.profiles(id),
  reason text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed', 'dismissed', 'actioned')),
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can report others"
  ON public.user_reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view their own reports"
  ON public.user_reports FOR SELECT
  USING (auth.uid() = reporter_id);

CREATE POLICY "Admins can manage all reports"
  ON public.user_reports FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Function to recalculate trust score
CREATE OR REPLACE FUNCTION public.recalculate_trust_score(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_score smallint := 50;
  v_profile profiles%ROWTYPE;
BEGIN
  SELECT * INTO v_profile FROM profiles WHERE id = p_user_id;
  IF NOT FOUND THEN RETURN; END IF;

  -- Email verification
  IF v_profile.is_email_verified THEN v_score := v_score + 10; ELSE v_score := v_score - 10; END IF;
  -- Phone verification
  IF v_profile.is_phone_verified THEN v_score := v_score + 10; ELSE v_score := v_score - 5; END IF;
  -- Identity verification
  IF v_profile.is_identity_verified THEN v_score := v_score + 20; ELSE v_score := v_score - 10; END IF;
  
  -- Penalize for bad account status
  IF v_profile.account_status = 'suspended' THEN v_score := v_score - 40; END IF;
  IF v_profile.account_status = 'under_review' THEN v_score := v_score - 20; END IF;

  UPDATE profiles SET trust_score = GREATEST(0, LEAST(100, v_score)) WHERE id = p_user_id;
END;
$$;