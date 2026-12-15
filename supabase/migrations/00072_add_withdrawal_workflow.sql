-- 1. Ensure is_admin helper exists
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = uid AND role = 'admin'
  );
$$;

-- 2. Create Enums for Transactions if they don't exist
DO $$ BEGIN
  CREATE TYPE transaction_type AS ENUM ('credit', 'debit', 'hold', 'release');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE transaction_source_type AS ENUM ('bid_payment', 'project_milestone', 'refund', 'admin_adjustment', 'withdrawal', 'deposit', 'referral');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. Create wallet_transactions audit table
CREATE TABLE IF NOT EXISTS wallet_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type transaction_type NOT NULL,
  amount numeric(12,2) NOT NULL,
  balance_after numeric(12,2) NOT NULL,
  source_type transaction_source_type NOT NULL,
  source_id uuid,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE wallet_transactions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can view own transactions"
    ON wallet_transactions FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Admins can view all transactions"
    ON wallet_transactions FOR SELECT
    TO authenticated
    USING (is_admin(auth.uid()));
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 4. Recreate credit_wallet to log transactions
DROP FUNCTION IF EXISTS credit_wallet(uuid, numeric, text);

CREATE OR REPLACE FUNCTION credit_wallet(
  p_user_id uuid,
  p_amount  numeric,
  p_note    text DEFAULT NULL,
  p_source_type transaction_source_type DEFAULT 'admin_adjustment',
  p_source_id uuid DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_balance numeric;
BEGIN
  INSERT INTO wallets (user_id, balance, total_earned)
    VALUES (p_user_id, p_amount, p_amount)
  ON CONFLICT (user_id) DO UPDATE
    SET balance      = wallets.balance      + EXCLUDED.balance,
        total_earned = wallets.total_earned + EXCLUDED.total_earned,
        updated_at   = now()
  RETURNING balance INTO v_balance;

  INSERT INTO wallet_transactions (user_id, type, amount, balance_after, source_type, source_id, description)
  VALUES (p_user_id, 'credit', p_amount, v_balance, p_source_type, p_source_id, p_note);
END;
$$;

-- 5. Recreate deduct_wallet_balance to log transactions and prevent overdraft
DROP FUNCTION IF EXISTS deduct_wallet_balance(uuid, numeric);

CREATE OR REPLACE FUNCTION deduct_wallet_balance(
  p_user_id uuid,
  p_amount  numeric,
  p_note    text DEFAULT NULL,
  p_source_type transaction_source_type DEFAULT 'withdrawal',
  p_source_id uuid DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_balance numeric;
BEGIN
  UPDATE wallets
  SET balance         = balance - p_amount,
      total_withdrawn = total_withdrawn + p_amount,
      updated_at      = now()
  WHERE user_id = p_user_id
  RETURNING balance INTO v_balance;

  IF v_balance < 0 OR v_balance IS NULL THEN
     RAISE EXCEPTION 'Insufficient funds.';
  END IF;

  INSERT INTO wallet_transactions (user_id, type, amount, balance_after, source_type, source_id, description)
  VALUES (p_user_id, 'debit', p_amount, v_balance, p_source_type, p_source_id, p_note);
END;
$$;

-- 6. RPC for Admin to Approve Withdrawal
CREATE OR REPLACE FUNCTION approve_withdrawal(
  p_withdrawal_id uuid,
  p_admin_notes text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_withdrawal RECORD;
  v_admin_id uuid;
BEGIN
  v_admin_id := auth.uid();

  IF NOT is_admin(v_admin_id) THEN
    RAISE EXCEPTION 'Not authorized. Admin access required.';
  END IF;

  SELECT * INTO v_withdrawal FROM withdrawal_requests WHERE id = p_withdrawal_id AND status = 'pending' FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request not found or not in pending status.';
  END IF;

  -- Attempt to deduct balance; will throw if insufficient funds
  PERFORM deduct_wallet_balance(
    v_withdrawal.user_id,
    v_withdrawal.amount,
    'Withdrawal Approved',
    'withdrawal',
    p_withdrawal_id
  );

  UPDATE withdrawal_requests
  SET status = 'approved',
      admin_notes = p_admin_notes,
      processed_at = now(),
      processed_by = v_admin_id,
      updated_at = now()
  WHERE id = p_withdrawal_id;

  RETURN true;
END;
$$;

-- 7. RPC for Admin to Reject Withdrawal
CREATE OR REPLACE FUNCTION reject_withdrawal(
  p_withdrawal_id uuid,
  p_reason text,
  p_admin_notes text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_withdrawal RECORD;
  v_admin_id uuid;
BEGIN
  v_admin_id := auth.uid();

  IF NOT is_admin(v_admin_id) THEN
    RAISE EXCEPTION 'Not authorized. Admin access required.';
  END IF;

  SELECT * INTO v_withdrawal FROM withdrawal_requests WHERE id = p_withdrawal_id AND status = 'pending' FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Withdrawal request not found or not in pending status.';
  END IF;

  UPDATE withdrawal_requests
  SET status = 'rejected',
      rejection_reason = p_reason,
      admin_notes = p_admin_notes,
      processed_at = now(),
      processed_by = v_admin_id,
      updated_at = now()
  WHERE id = p_withdrawal_id;

  RETURN true;
END;
$$;