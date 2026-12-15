-- SECURITY DEFINER function: lets any authenticated user trigger a system message
-- from the 360JobAI employer into a conversation they are a participant of.
-- RLS is bypassed only for this specific sender + participant check.
CREATE OR REPLACE FUNCTION send_system_message(
  p_conversation_id uuid,
  p_content         text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_system_id uuid := 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
BEGIN
  -- Safety: only allow if the calling user is a participant of the conversation
  IF NOT EXISTS (
    SELECT 1 FROM conversations
    WHERE id = p_conversation_id
      AND (participant_a = auth.uid() OR participant_b = auth.uid())
  ) THEN
    RAISE EXCEPTION 'Not a participant of this conversation';
  END IF;

  -- Insert message as system employer
  INSERT INTO messages (conversation_id, sender_id, content)
  VALUES (p_conversation_id, v_system_id, p_content);

  -- Update conversation last_message_at
  UPDATE conversations
  SET last_message_at = now()
  WHERE id = p_conversation_id;
END;
$$;

-- Grant execute to authenticated users
GRANT EXECUTE ON FUNCTION send_system_message(uuid, text) TO authenticated;
