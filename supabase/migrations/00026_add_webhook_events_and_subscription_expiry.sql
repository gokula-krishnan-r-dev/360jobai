
-- Webhook events log for idempotency
CREATE TABLE IF NOT EXISTS webhook_events (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source           text NOT NULL DEFAULT 'razorpay',
  event_id         text NOT NULL,          -- Razorpay event id (idempotency key)
  event_type       text NOT NULL,
  payload          jsonb NOT NULL DEFAULT '{}',
  processed_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE(source, event_id)
);

CREATE INDEX IF NOT EXISTS webhook_events_event_id_idx ON webhook_events(event_id);
CREATE INDEX IF NOT EXISTS webhook_events_event_type_idx ON webhook_events(event_type);

ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;
-- Only service_role can read/write webhook events
CREATE POLICY "webhook_service_all" ON webhook_events FOR ALL USING (auth.jwt()->>'role' = 'service_role');

-- Add expired_at to subscriptions
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS expired_at timestamptz;

-- Add razorpay_subscription_id for recurring subscriptions
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS razorpay_subscription_id text;
CREATE INDEX IF NOT EXISTS subscriptions_razorpay_sub_id_idx ON subscriptions(razorpay_subscription_id);

-- Function to expire subscriptions whose period has ended
CREATE OR REPLACE FUNCTION expire_past_subscriptions()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE subscriptions
  SET status = 'expired', expired_at = now()
  WHERE status = 'active'
    AND current_period_end < now();
END;
$$;
