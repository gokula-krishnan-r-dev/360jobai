-- Trigger function to handle withdrawal requests (deduct balance on insert)
CREATE OR REPLACE FUNCTION public.handle_withdrawal_request()
RETURNS TRIGGER AS $$
DECLARE
  v_balance NUMERIC(10,2);
BEGIN
  -- Handle INSERT: Deduct balance
  IF TG_OP = 'INSERT' THEN
    -- Ensure wallet exists and has enough balance
    SELECT balance INTO v_balance FROM public.wallets WHERE user_id = NEW.user_id FOR UPDATE;
    
    IF v_balance IS NULL THEN
      RAISE EXCEPTION 'Wallet not found for user';
    END IF;

    IF v_balance < NEW.amount THEN
      RAISE EXCEPTION 'Insufficient wallet balance for withdrawal';
    END IF;

    -- Deduct balance
    UPDATE public.wallets 
    SET balance = balance - NEW.amount,
        updated_at = NOW()
    WHERE user_id = NEW.user_id
    RETURNING balance INTO v_balance;

    -- Record transaction
    INSERT INTO public.wallet_transactions (
      user_id, 
      type, 
      amount, 
      balance_after, 
      source_type, 
      source_id, 
      description
    ) VALUES (
      NEW.user_id,
      'debit',
      NEW.amount,
      v_balance,
      'withdrawal',
      NEW.id,
      'Withdrawal request initiated'
    );
  END IF;

  -- Handle UPDATE (Approval / Rejection)
  IF TG_OP = 'UPDATE' AND OLD.status != NEW.status THEN
    -- If approved, update total_withdrawn
    IF NEW.status = 'approved' THEN
      UPDATE public.wallets 
      SET total_withdrawn = total_withdrawn + NEW.amount,
          updated_at = NOW()
      WHERE user_id = NEW.user_id;
      
      NEW.processed_at := NOW();
      -- transaction history remains the same, money is already deducted
    END IF;

    -- If rejected, refund the balance
    IF NEW.status = 'rejected' THEN
      UPDATE public.wallets 
      SET balance = balance + NEW.amount,
          updated_at = NOW()
      WHERE user_id = NEW.user_id
      RETURNING balance INTO v_balance;

      -- Record refund transaction
      INSERT INTO public.wallet_transactions (
        user_id, 
        type, 
        amount, 
        balance_after, 
        source_type, 
        source_id, 
        description
      ) VALUES (
        NEW.user_id,
        'credit',
        NEW.amount,
        v_balance,
        'refund',
        NEW.id,
        'Withdrawal request rejected - Refund: ' || COALESCE(NEW.rejection_reason, '')
      );
      
      NEW.processed_at := NOW();
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
DROP TRIGGER IF EXISTS handle_withdrawal_request_trigger ON public.withdrawal_requests;
CREATE TRIGGER handle_withdrawal_request_trigger
  BEFORE INSERT OR UPDATE
  ON public.withdrawal_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_withdrawal_request();