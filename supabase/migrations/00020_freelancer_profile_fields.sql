
-- Add freelancer-specific columns to profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS headline        text,
  ADD COLUMN IF NOT EXISTS hourly_rate     numeric(10,2),
  ADD COLUMN IF NOT EXISTS availability    text CHECK (availability IN ('available','busy','open_to_work')) DEFAULT 'available';

-- Portfolio items table
CREATE TABLE IF NOT EXISTS portfolio_items (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       text NOT NULL,
  description text,
  url         text,
  image_url   text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS portfolio_items_user_id_idx ON portfolio_items(user_id);

-- RLS for portfolio_items
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;

-- Public can read all portfolio items
CREATE POLICY "portfolio_items_public_read"
  ON portfolio_items FOR SELECT
  USING (true);

-- Owner can insert/update/delete their own items
CREATE POLICY "portfolio_items_owner_insert"
  ON portfolio_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "portfolio_items_owner_update"
  ON portfolio_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "portfolio_items_owner_delete"
  ON portfolio_items FOR DELETE
  USING (auth.uid() = user_id);
