-- We recreate the micro_tasks and micro_task_submissions tables since they were dropped in 00089

CREATE TABLE IF NOT EXISTS public.micro_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    reward_amount NUMERIC(10, 2) NOT NULL CHECK (reward_amount > 0),
    estimated_minutes INTEGER NOT NULL CHECK (estimated_minutes > 0),
    participants_needed INTEGER NOT NULL CHECK (participants_needed > 0),
    participants_completed INTEGER NOT NULL DEFAULT 0,
    deadline TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'completed', 'expired', 'pending_approval')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.micro_tasks ENABLE ROW LEVEL SECURITY;

-- Policies for micro_tasks
CREATE POLICY "Micro tasks are viewable by everyone" ON public.micro_tasks FOR SELECT USING (true);
CREATE POLICY "Employers can insert their own micro tasks" ON public.micro_tasks FOR INSERT WITH CHECK (auth.uid() = employer_id);
CREATE POLICY "Employers can update their own micro tasks" ON public.micro_tasks FOR UPDATE USING (auth.uid() = employer_id);
CREATE POLICY "Employers can delete their own micro tasks" ON public.micro_tasks FOR DELETE USING (auth.uid() = employer_id);

CREATE TABLE IF NOT EXISTS public.micro_task_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.micro_tasks(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    submission_text TEXT,
    file_urls TEXT[] DEFAULT '{}'::TEXT[],
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'revision_requested')),
    feedback TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(task_id, worker_id)
);

-- Enable RLS
ALTER TABLE public.micro_task_submissions ENABLE ROW LEVEL SECURITY;

-- Policies for micro_task_submissions
CREATE POLICY "Workers can view their own submissions" ON public.micro_task_submissions FOR SELECT USING (auth.uid() = worker_id);
CREATE POLICY "Employers can view submissions for their tasks" ON public.micro_task_submissions FOR SELECT USING (
    auth.uid() IN (SELECT employer_id FROM public.micro_tasks WHERE id = task_id)
);
CREATE POLICY "Workers can create submissions" ON public.micro_task_submissions FOR INSERT WITH CHECK (auth.uid() = worker_id);
CREATE POLICY "Workers can update their own pending/revision submissions" ON public.micro_task_submissions FOR UPDATE USING (
    auth.uid() = worker_id AND status IN ('pending', 'revision_requested', 'rejected')
);
CREATE POLICY "Employers can update submissions for their tasks" ON public.micro_task_submissions FOR UPDATE USING (
    auth.uid() IN (SELECT employer_id FROM public.micro_tasks WHERE id = task_id)
);

-- Note: Seeding 50k rows might timeout via normal SQL execution. We will generate the SQL and apply via bash.
