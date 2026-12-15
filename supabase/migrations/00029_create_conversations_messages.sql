
-- Conversations between any two users
create table conversations (
  id uuid primary key default gen_random_uuid(),
  participant_a uuid not null references auth.users(id) on delete cascade,
  participant_b uuid not null references auth.users(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint no_self_conv check (participant_a <> participant_b),
  constraint participants_ordered check (participant_a < participant_b),
  constraint unique_pair unique (participant_a, participant_b)
);

create index on conversations(participant_a);
create index on conversations(participant_b);
create index on conversations(last_message_at desc);

alter table conversations enable row level security;

-- Users can see conversations they participate in
create policy "participants can view their conversations"
  on conversations for select
  using (auth.uid() = participant_a or auth.uid() = participant_b);

create policy "authenticated users can start conversations"
  on conversations for insert
  with check (
    (auth.uid() = participant_a or auth.uid() = participant_b)
    and participant_a < participant_b
  );

create policy "participants can update last_message_at"
  on conversations for update
  using (auth.uid() = participant_a or auth.uid() = participant_b);

-- Messages in a conversation
create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content text not null check (char_length(content) > 0 and char_length(content) <= 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index on messages(conversation_id, created_at asc);
create index on messages(sender_id);

alter table messages enable row level security;

-- A helper function to check participation without self-referencing RLS
create or replace function is_conversation_participant(conv_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from conversations
    where id = conv_id
      and (participant_a = auth.uid() or participant_b = auth.uid())
  );
$$;

create policy "participants can view messages"
  on messages for select
  using (is_conversation_participant(conversation_id));

create policy "participants can send messages"
  on messages for insert
  with check (
    sender_id = auth.uid()
    and is_conversation_participant(conversation_id)
  );

create policy "sender can update own messages"
  on messages for update
  using (sender_id = auth.uid());

-- Function to get or create a conversation between two users (ordered pair)
create or replace function get_or_create_conversation(other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  me uuid := auth.uid();
  a uuid;
  b uuid;
  conv_id uuid;
begin
  if me = other_user_id then
    raise exception 'Cannot create conversation with yourself';
  end if;
  -- enforce ordering
  if me < other_user_id then
    a := me; b := other_user_id;
  else
    a := other_user_id; b := me;
  end if;

  select id into conv_id from conversations
    where participant_a = a and participant_b = b;

  if conv_id is null then
    insert into conversations (participant_a, participant_b)
    values (a, b)
    returning id into conv_id;
  end if;

  return conv_id;
end;
$$;

-- Function to count unread messages for the current user
create or replace function unread_message_count()
returns bigint
language sql
security definer
set search_path = public
as $$
  select count(*) from messages m
  join conversations c on c.id = m.conversation_id
  where (c.participant_a = auth.uid() or c.participant_b = auth.uid())
    and m.sender_id <> auth.uid()
    and m.read_at is null;
$$;
