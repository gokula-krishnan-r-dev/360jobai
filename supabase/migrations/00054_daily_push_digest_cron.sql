-- Enable pg_net for HTTP calls from pg_cron
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Remove any existing schedule to allow idempotent re-runs
SELECT cron.unschedule('daily-push-digest')
WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'daily-push-digest'
);

-- Schedule daily-push-digest Edge Function at 8:00 AM UTC every day
SELECT cron.schedule(
  'daily-push-digest',
  '0 8 * * *',
  $$
    SELECT net.http_post(
      url     := 'https://cgllthcndpakmetixgyq.supabase.co/functions/v1/daily-push-digest',
      headers := jsonb_build_object(
        'Content-Type',  'application/json',
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjY0NDk3NywiZXhwIjoyMDk4MjIwOTc3fQ.jU52Lwtzlf2Lkj0TGucJacMFy9zVUQWt7oWcVmSLNR4'
      ),
      body    := '{}'::jsonb
    );
  $$
);