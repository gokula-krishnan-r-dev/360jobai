-- Enable pg_net for HTTP calls from pg_cron
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Remove any existing schedule to allow idempotent re-runs
SELECT cron.unschedule('daily-push-digest')
WHERE EXISTS (
  SELECT 1 FROM cron.job WHERE jobname = 'daily-push-digest'
);

-- Re-schedule daily-push-digest Edge Function using proper Vault secrets
SELECT cron.schedule(
  'daily-push-digest',
  '0 8 * * *',
  $$
    SELECT net.http_post(
      url     := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/daily-push-digest',
      headers := jsonb_build_object(
        'Content-Type',  'application/json',
        'apikey', (select decrypted_secret from vault.decrypted_secrets where name = 'publishable_key')
      ),
      body    := '{}'::jsonb
    ) as request_id;
  $$
);