
-- Enable pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule daily expiry of subscriptions at midnight UTC
SELECT cron.schedule(
  'expire-subscriptions-daily',
  '0 0 * * *',
  $$
    UPDATE subscriptions
    SET status = 'expired'
    WHERE status = 'active'
      AND ends_at IS NOT NULL
      AND ends_at < NOW();
  $$
);
