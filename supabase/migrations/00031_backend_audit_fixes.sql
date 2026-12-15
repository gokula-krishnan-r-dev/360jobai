
-- =====================================================================
-- SECURITY FIX 1: profiles — restrict "Service role full access" policy
-- The existing policy has qual=true with no role check, allowing ANY
-- authenticated user to INSERT/UPDATE/DELETE any profile row.
-- =====================================================================
drop policy if exists "Service role full access profiles" on profiles;

create policy "Service role full access profiles"
  on profiles for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- Ensure authenticated users can still INSERT their own profile on signup
-- (handle_new_user trigger uses service role, but belt-and-suspenders)
create policy "Users can insert own profile"
  on profiles for insert
  with check (auth.uid() = id);

-- =====================================================================
-- SECURITY FIX 2: contact_messages — add SELECT for service role so
-- admin can read submissions; anon/authenticated cannot read others'.
-- =====================================================================
create policy "Service role can read contact messages"
  on contact_messages for select
  using (auth.role() = 'service_role');

-- =====================================================================
-- PERFORMANCE FIX 3: Missing indexes on hot query paths
-- =====================================================================

-- jobs: filtered by status, sorted by created_at, looked up by employer
create index if not exists idx_jobs_status_created
  on jobs (status, created_at desc);

create index if not exists idx_jobs_employer
  on jobs (employer_id);

-- applications: seekers list their own applications by created_at
create index if not exists idx_applications_applicant_created
  on applications (applicant_id, created_at desc);

-- profiles: auth lookup by email; role filter for employer/seeker queries
create index if not exists idx_profiles_email
  on profiles (email);

create index if not exists idx_profiles_role
  on profiles (role);

-- messages: partial index for unread count (read_at IS NULL is the common case)
create index if not exists idx_messages_unread
  on messages (conversation_id, sender_id)
  where read_at is null;

-- freelance_projects: 2-day recency filter uses created_at heavily
create index if not exists idx_fp_created_at
  on freelance_projects (created_at desc);

-- freelance_bids: live bid feed ordered by created_at
create index if not exists idx_fb_created_at
  on freelance_bids (created_at desc);

-- job_views: analytics aggregation per job
create index if not exists idx_job_views_job_id
  on job_views (job_id);

-- =====================================================================
-- INTEGRITY FIX 4: messages DELETE — participants should be able to
-- soft-clear (the current schema has no DELETE policy, so messages
-- accumulate forever and can't be cleaned up). Add participant delete.
-- =====================================================================
create policy "participants can delete their own messages"
  on messages for delete
  using (sender_id = auth.uid());
