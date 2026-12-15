
-- Table: live marketplace applications persisted per user
CREATE TABLE live_marketplace_applications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id       text NOT NULL,
  task_title    text NOT NULL,
  task_company  text NOT NULL,
  task_category text NOT NULL,
  task_reward   integer NOT NULL,
  task_time     integer NOT NULL,
  task_type     text NOT NULL,
  status        text NOT NULL DEFAULT 'under_review'
                  CHECK (status IN ('under_review','approved','rejected')),
  has_unread_notification boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, task_id)
);

ALTER TABLE live_marketplace_applications ENABLE ROW LEVEL SECURITY;

-- Authenticated users can only see and manage their own rows
CREATE POLICY "users_select_own_applications"
  ON live_marketplace_applications FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "users_insert_own_applications"
  ON live_marketplace_applications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_update_own_applications"
  ON live_marketplace_applications FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_delete_own_applications"
  ON live_marketplace_applications FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- Anon: no access
CREATE POLICY "anon_no_access_applications"
  ON live_marketplace_applications FOR SELECT
  TO anon
  USING (false);
