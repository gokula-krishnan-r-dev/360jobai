
create table if not exists saved_freelance_projects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  project_id  uuid not null references freelance_projects(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, project_id)
);

alter table saved_freelance_projects enable row level security;

-- Authenticated users: full CRUD on their own rows
create policy "Users can select their own saved projects"
  on saved_freelance_projects for select
  to authenticated using (user_id = auth.uid());

create policy "Users can insert their own saved projects"
  on saved_freelance_projects for insert
  to authenticated with check (user_id = auth.uid());

create policy "Users can delete their own saved projects"
  on saved_freelance_projects for delete
  to authenticated using (user_id = auth.uid());
