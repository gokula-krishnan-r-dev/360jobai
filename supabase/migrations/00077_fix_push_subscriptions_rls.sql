DROP POLICY IF EXISTS "push_sub_owner_select" ON push_subscriptions;
DROP POLICY IF EXISTS "push_sub_owner_insert" ON push_subscriptions;
DROP POLICY IF EXISTS "push_sub_owner_update" ON push_subscriptions;
DROP POLICY IF EXISTS "push_sub_owner_delete" ON push_subscriptions;

-- Allow users to see their own subscriptions
CREATE POLICY "push_sub_owner_select"
  ON push_subscriptions FOR SELECT
  USING (auth.uid() = user_id);

-- Allow anyone to insert (so anonymous visitors can subscribe)
CREATE POLICY "push_sub_public_insert"
  ON push_subscriptions FOR INSERT
  WITH CHECK (true);

-- Allow users to update their own subscriptions, or update anonymous subscriptions to claim them
CREATE POLICY "push_sub_public_update"
  ON push_subscriptions FOR UPDATE
  USING (auth.uid() = user_id OR user_id IS NULL)
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Allow anyone to delete (since unsubscribe needs to delete by endpoint, and we might not have user_id)
CREATE POLICY "push_sub_public_delete"
  ON push_subscriptions FOR DELETE
  USING (true);