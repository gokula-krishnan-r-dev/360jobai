-- Admin variant: send a system message into any user's conversation.
-- Called by admin — no participant check needed (admin has full read/write via RLS policies).
CREATE OR REPLACE FUNCTION admin_send_system_message(
  p_user_id         uuid,
  p_content         text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_system_id uuid := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
  v_conv_id   uuid;
BEGIN
  -- Only admins may call this
  IF NOT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Forbidden: admin only';
  END IF;

  -- Find or create a conversation between system employer and target user
  SELECT id INTO v_conv_id
  FROM conversations
  WHERE (participant_a = v_system_id AND participant_b = p_user_id)
     OR (participant_a = p_user_id   AND participant_b = v_system_id)
  LIMIT 1;

  IF v_conv_id IS NULL THEN
    INSERT INTO conversations (participant_a, participant_b, last_message_at)
    VALUES (v_system_id, p_user_id, now())
    RETURNING id INTO v_conv_id;
  END IF;

  -- Insert system message
  INSERT INTO messages (conversation_id, sender_id, content)
  VALUES (v_conv_id, v_system_id, p_content);

  -- Bump last_message_at
  UPDATE conversations SET last_message_at = now() WHERE id = v_conv_id;
END;
$$;

GRANT EXECUTE ON FUNCTION admin_send_system_message(uuid, text) TO authenticated;
