
-- Add notification_preferences JSONB column to profiles.
-- Default enables all notification types so existing users are unaffected.
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS notification_preferences JSONB NOT NULL
  DEFAULT '{
    "job_match":            true,
    "bid_status":           true,
    "application_status":   true,
    "new_message":          true,
    "interview":            true,
    "follower":             true
  }'::jsonb;

-- Index for fast preference lookups (gin supports @> containment queries)
CREATE INDEX IF NOT EXISTS idx_profiles_notif_prefs
  ON profiles USING gin (notification_preferences);
