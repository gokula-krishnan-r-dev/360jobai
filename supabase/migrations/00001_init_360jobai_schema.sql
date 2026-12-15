
-- Enums
CREATE TYPE public.user_role AS ENUM ('job_seeker', 'employer');
CREATE TYPE public.job_status AS ENUM ('active', 'closed', 'draft');
CREATE TYPE public.experience_level AS ENUM ('entry', 'mid', 'senior', 'executive');
CREATE TYPE public.application_status AS ENUM ('pending', 'reviewed', 'shortlisted', 'rejected', 'withdrawn');

-- Profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role public.user_role NOT NULL DEFAULT 'job_seeker',
  phone text,
  avatar_url text,
  bio text,
  location text,
  -- job seeker specific
  skills text[] DEFAULT '{}',
  experience_years integer DEFAULT 0,
  desired_role text,
  desired_salary_min integer,
  desired_salary_max integer,
  -- employer specific
  company_name text,
  company_website text,
  company_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Jobs table
CREATE TABLE public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  requirements text,
  salary_min integer,
  salary_max integer,
  location text NOT NULL,
  category text NOT NULL,
  experience_level public.experience_level NOT NULL DEFAULT 'mid',
  status public.job_status NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- Resumes table
CREATE TABLE public.resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL DEFAULT 'My Resume',
  summary text,
  work_experience jsonb DEFAULT '[]',
  education jsonb DEFAULT '[]',
  skills text[] DEFAULT '{}',
  certifications jsonb DEFAULT '[]',
  file_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

-- Applications table
CREATE TABLE public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  applicant_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  resume_id uuid REFERENCES public.resumes(id) ON DELETE SET NULL,
  status public.application_status NOT NULL DEFAULT 'pending',
  cover_letter text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(job_id, applicant_id)
);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Chat messages table
CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Contact messages
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- ==================== HELPER FUNCTIONS ====================

CREATE OR REPLACE FUNCTION get_user_role(uid uuid)
RETURNS public.user_role
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM profiles WHERE id = uid;
$$;

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER jobs_updated_at BEFORE UPDATE ON public.jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER resumes_updated_at BEFORE UPDATE ON public.resumes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER applications_updated_at BEFORE UPDATE ON public.applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ==================== RLS POLICIES ====================

-- PROFILES
CREATE POLICY "Anyone can view profiles" ON profiles
  FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM get_user_role(auth.uid()));

CREATE POLICY "Service role full access profiles" ON profiles
  FOR ALL USING (true);

-- JOBS
CREATE POLICY "Anyone can view active jobs" ON jobs
  FOR SELECT TO authenticated, anon USING (status = 'active'::job_status OR employer_id = auth.uid());

CREATE POLICY "Employers can insert own jobs" ON jobs
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = employer_id AND get_user_role(auth.uid()) = 'employer'::user_role);

CREATE POLICY "Employers can update own jobs" ON jobs
  FOR UPDATE TO authenticated USING (auth.uid() = employer_id);

CREATE POLICY "Employers can delete own jobs" ON jobs
  FOR DELETE TO authenticated USING (auth.uid() = employer_id);

-- RESUMES
CREATE POLICY "Users can view own resumes" ON resumes
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Employers can view resumes from applicants" ON resumes
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM applications a
      JOIN jobs j ON j.id = a.job_id
      WHERE a.resume_id = resumes.id AND j.employer_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert own resumes" ON resumes
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own resumes" ON resumes
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own resumes" ON resumes
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- APPLICATIONS
CREATE POLICY "Applicants can view own applications" ON applications
  FOR SELECT TO authenticated USING (auth.uid() = applicant_id);

CREATE POLICY "Employers can view applications for their jobs" ON applications
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM jobs j WHERE j.id = job_id AND j.employer_id = auth.uid())
  );

CREATE POLICY "Job seekers can insert applications" ON applications
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = applicant_id AND get_user_role(auth.uid()) = 'job_seeker'::user_role
  );

CREATE POLICY "Applicants can update own applications status to withdrawn" ON applications
  FOR UPDATE TO authenticated USING (auth.uid() = applicant_id)
  WITH CHECK (status = 'withdrawn'::application_status);

CREATE POLICY "Employers can update application status" ON applications
  FOR UPDATE TO authenticated USING (
    EXISTS (SELECT 1 FROM jobs j WHERE j.id = job_id AND j.employer_id = auth.uid())
  );

-- CHAT MESSAGES
CREATE POLICY "Users can view own chat messages" ON chat_messages
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own chat messages" ON chat_messages
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- CONTACT MESSAGES
CREATE POLICY "Anyone can insert contact messages" ON contact_messages
  FOR INSERT TO authenticated, anon WITH CHECK (true);

-- ==================== STORAGE ====================
INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', false);
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);

CREATE POLICY "Authenticated users can upload resumes" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can view own resumes" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'resumes' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Public avatar access" ON storage.objects
  FOR SELECT TO anon, authenticated USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can update own avatar" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- ==================== SEED DATA ====================

-- Seed job categories via sample active jobs will be inserted after user creation
-- We add some job categories as reference data in jobs (will be done via edge function after auth)
