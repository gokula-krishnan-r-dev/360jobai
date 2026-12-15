-- Allow admins to read ALL live_marketplace_applications
CREATE POLICY "admin_select_all_applications"
  ON live_marketplace_applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- Allow admins to update ANY application (to change status / has_unread_notification)
CREATE POLICY "admin_update_all_applications"
  ON live_marketplace_applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- Allow admins to insert messages as the system employer
-- (sender_id = 360JobAI system profile a1b2c3d4-e5f6-7890-abcd-ef1234567890)
CREATE POLICY "admin_insert_system_messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (
    sender_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'::uuid
    AND EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- Allow admins to view ALL conversations (so they can find the right conv to post into)
CREATE POLICY "admin_select_all_conversations"
  ON conversations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- Allow admins to update last_message_at on any conversation
CREATE POLICY "admin_update_conversations"
  ON conversations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );
