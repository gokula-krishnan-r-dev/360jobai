-- Drop existing tables if they exist with wrong schema
DROP TABLE IF EXISTS public.micro_task_submissions CASCADE;
DROP TABLE IF EXISTS public.micro_tasks CASCADE;

-- Create micro_tasks table
CREATE TABLE public.micro_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT DEFAULT 'Easy',
  reward_amount NUMERIC(10,2) NOT NULL,
  max_participants INTEGER NOT NULL DEFAULT 1,
  deadline TIMESTAMP WITH TIME ZONE NOT NULL,
  estimated_time TEXT,
  instructions JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'completed', 'cancelled')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create micro_task_submissions table
CREATE TABLE public.micro_task_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES public.micro_tasks(id) ON DELETE CASCADE,
  seeker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  extracted_data TEXT,
  proof_file_url TEXT,
  ai_score NUMERIC(5,2),
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(task_id, seeker_id)
);

-- Create indexes
CREATE INDEX idx_micro_tasks_employer ON public.micro_tasks(employer_id);
CREATE INDEX idx_micro_tasks_status ON public.micro_tasks(status);
CREATE INDEX idx_micro_task_submissions_task ON public.micro_task_submissions(task_id);
CREATE INDEX idx_micro_task_submissions_seeker ON public.micro_task_submissions(seeker_id);

-- Enable RLS
ALTER TABLE public.micro_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.micro_task_submissions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for micro_tasks
CREATE POLICY "Anyone can view active micro tasks" ON public.micro_tasks
  FOR SELECT USING (status = 'active');

CREATE POLICY "Employers can view their own tasks" ON public.micro_tasks
  FOR SELECT USING (auth.uid() = employer_id);

CREATE POLICY "Employers can insert tasks" ON public.micro_tasks
  FOR INSERT WITH CHECK (auth.uid() = employer_id);

CREATE POLICY "Employers can update their own tasks" ON public.micro_tasks
  FOR UPDATE USING (auth.uid() = employer_id);

-- RLS Policies for micro_task_submissions
CREATE POLICY "Users can view their own submissions" ON public.micro_task_submissions
  FOR SELECT USING (auth.uid() = seeker_id);

CREATE POLICY "Employers can view submissions for their tasks" ON public.micro_task_submissions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.micro_tasks 
      WHERE micro_tasks.id = micro_task_submissions.task_id 
      AND micro_tasks.employer_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert their own submissions" ON public.micro_task_submissions
  FOR INSERT WITH CHECK (auth.uid() = seeker_id);

CREATE POLICY "Users can update their own submissions" ON public.micro_task_submissions
  FOR UPDATE USING (auth.uid() = seeker_id);