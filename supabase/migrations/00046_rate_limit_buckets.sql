
-- ─────────────────────────────────────────────────────────────────────────────
-- Rate limiting: fixed-window counter per (key, bucket) pair.
-- key   = '<function>:<identifier>'  e.g. 'register:1.2.3.4'
-- bucket = current window start, truncated to p_window_seconds boundary
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE rate_limit_buckets (
  key        TEXT        NOT NULL,
  bucket     TIMESTAMPTZ NOT NULL,
  count      INT         NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (key, bucket)
);

-- Service role only — no anon/authenticated access
ALTER TABLE rate_limit_buckets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service_role_all" ON rate_limit_buckets
  FOR ALL USING ((auth.jwt() ->> 'role') = 'service_role');

-- Auto-cleanup: delete rows older than 1 hour to keep the table small.
-- Called by the RPC below so no cron job is needed.
CREATE OR REPLACE FUNCTION prune_rate_limit_buckets()
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM rate_limit_buckets WHERE updated_at < now() - INTERVAL '1 hour';
$$;

-- ─────────────────────────────────────────────────────────────────────────────
-- check_rate_limit(key, max, window_seconds)
--   Returns TRUE  → request is allowed  (counter incremented)
--   Returns FALSE → request is blocked  (limit exceeded)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION check_rate_limit(
  p_key            TEXT,
  p_max            INT,
  p_window_seconds INT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_bucket TIMESTAMPTZ;
  v_count  INT;
BEGIN
  -- Compute current window bucket (floor to window boundary)
  v_bucket := to_timestamp(
    floor(extract(epoch FROM now()) / p_window_seconds) * p_window_seconds
  );

  -- Upsert: insert new bucket with count=1, or increment existing
  INSERT INTO rate_limit_buckets (key, bucket, count, updated_at)
  VALUES (p_key, v_bucket, 1, now())
  ON CONFLICT (key, bucket)
  DO UPDATE SET
    count      = rate_limit_buckets.count + 1,
    updated_at = now()
  RETURNING count INTO v_count;

  -- Opportunistic cleanup (1-in-100 calls) to avoid table bloat
  IF random() < 0.01 THEN
    PERFORM prune_rate_limit_buckets();
  END IF;

  RETURN v_count <= p_max;
END;
$$;
