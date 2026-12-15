
-- Atomically credit (add) an amount to a user's wallet, creating it if needed
CREATE OR REPLACE FUNCTION credit_wallet(
  p_user_id uuid,
  p_amount  numeric,
  p_note    text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO wallets (user_id, balance, total_earned)
    VALUES (p_user_id, p_amount, p_amount)
  ON CONFLICT (user_id) DO UPDATE
    SET balance      = wallets.balance      + EXCLUDED.balance,
        total_earned = wallets.total_earned + EXCLUDED.total_earned,
        updated_at   = now();
END;
$$;

-- Deduct balance when withdrawal is approved
CREATE OR REPLACE FUNCTION deduct_wallet_balance(
  p_user_id uuid,
  p_amount  numeric
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE wallets
  SET balance         = GREATEST(balance - p_amount, 0),
      total_withdrawn = total_withdrawn + p_amount,
      updated_at      = now()
  WHERE user_id = p_user_id;
END;
$$;
