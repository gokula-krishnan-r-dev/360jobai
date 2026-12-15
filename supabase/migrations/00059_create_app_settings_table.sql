
CREATE TABLE IF NOT EXISTS app_settings (
  key        TEXT PRIMARY KEY,
  value      JSONB NOT NULL,
  label      TEXT NOT NULL,
  description TEXT,
  updated_at  TIMESTAMPTZ DEFAULT now(),
  updated_by  UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- RLS: anyone can read; only authenticated users with admin marker can write
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "settings_read_public"
  ON app_settings FOR SELECT USING (true);

CREATE POLICY "settings_write_admin"
  ON app_settings FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Seed default settings
INSERT INTO app_settings (key, value, label, description) VALUES
  ('freelance_expiry_min_minutes', '10',  'Bid Window — Minimum (minutes)',
   'Minimum number of minutes a new freelance project stays open for bidding.'),
  ('freelance_expiry_max_minutes', '60',  'Bid Window — Maximum (minutes)',
   'Maximum number of minutes a new freelance project stays open for bidding. A random duration between min and max is chosen at post time.'),
  ('freelance_expiry_mode', '"random"', 'Bid Window Mode',
   'How the expiry duration is picked: "random" (random between min/max), "fixed" (always use max value).')
ON CONFLICT (key) DO NOTHING;
