
-- ──────────────────────────────────────────────
-- WALLETS
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wallets (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
  balance          numeric(12,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  total_earned     numeric(12,2) NOT NULL DEFAULT 0 CHECK (total_earned >= 0),
  total_withdrawn  numeric(12,2) NOT NULL DEFAULT 0 CHECK (total_withdrawn >= 0),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wallet"
  ON wallets FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own wallet"
  ON wallets FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ──────────────────────────────────────────────
-- WITHDRAWAL REQUESTS
-- ──────────────────────────────────────────────
CREATE TYPE withdrawal_method AS ENUM ('upi', 'bank_transfer');
CREATE TYPE withdrawal_status AS ENUM ('pending', 'processing', 'approved', 'rejected');

CREATE TABLE IF NOT EXISTS withdrawal_requests (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount            numeric(12,2) NOT NULL CHECK (amount > 0),
  method            withdrawal_method NOT NULL,
  -- UPI
  upi_id            text,
  -- Bank
  account_name      text,
  account_number    text,
  ifsc_code         text,
  bank_name         text,
  -- Status
  status            withdrawal_status NOT NULL DEFAULT 'pending',
  rejection_reason  text,
  admin_notes       text,
  processed_at      timestamptz,
  processed_by      uuid REFERENCES profiles(id),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE withdrawal_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own withdrawal requests"
  ON withdrawal_requests FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own withdrawal requests"
  ON withdrawal_requests FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER wallets_updated_at
  BEFORE UPDATE ON wallets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER withdrawal_requests_updated_at
  BEFORE UPDATE ON withdrawal_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
