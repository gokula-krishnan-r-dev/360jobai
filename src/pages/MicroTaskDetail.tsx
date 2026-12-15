import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, IndianRupee, Users, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, FileText, MessageSquarePlus } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { toast } from 'sonner';

interface MicroTask {
  id: string;
  title: string;
  description: string;
  category: string;
  reward_amount: number;
  estimated_minutes: number;
  participants_needed: number;
  participants_completed: number;
  deadline: string;
  status: string;
}

// Mock tasks matching those in MicroTasksPage for fallback
const MOCK_TASKS: Record<string, MicroTask> = {
  'mock-1': {
    id: 'mock-1',
    title: 'App Testing & Feedback',
    description: 'Test our new mobile app flow for 5 minutes and provide brief feedback on the user experience. You will need to download our staging app (link provided after starting), navigate through the checkout process, and report any bugs or confusing elements. Please provide at least 3 sentences of constructive feedback.',
    category: 'App Testing',
    reward_amount: 100,
    estimated_minutes: 5,
    participants_needed: 50,
    participants_completed: 12,
    deadline: new Date(Date.now() + 86400000 * 3).toISOString(),
    status: 'active'
},
'mock-2': {
  id: 'mock-2',
  title: 'Record a Voice Note',
  description: 'Read a short script provided in Hindi/English for our AI voice training project. Find a quiet room, use your phone\'s voice recorder app, read the text clearly at a normal pace, and upload the audio file (MP3, WAV, or M4A).',
  category: 'Voice Notes',
  reward_amount: 50,
  estimated_minutes: 2,
  participants_needed: 100,
  participants_completed: 45,
  deadline: new Date(Date.now() + 86400000 * 2).toISOString(),
  status: 'active'
},
'mock-3': {
  id: 'mock-3',
  title: 'Background Removal',
  description: 'Remove backgrounds from 5 product photos using any tool of your choice and upload the PNG files. The products must have clean, crisp edges with a completely transparent background. We will provide a zip file of the 5 images after you start the task.',
  category: 'Photo Edit',
  reward_amount: 75,
  estimated_minutes: 10,
  participants_needed: 20,
  participants_completed: 5,
  deadline: new Date(Date.now() + 86400000 * 5).toISOString(),
  status: 'active'
},
'mock-4': {
  id: 'mock-4',
  title: 'Store Front Photo',
  description: 'Take a clear photo of the front of a local grocery store or pharmacy in your area and upload it. The photo must clearly show the store name/signboard, be taken during daylight hours, and be high resolution. No blurry or extremely tilted photos will be accepted.',
  category: 'Field Work',
  reward_amount: 150,
  estimated_minutes: 15,
  participants_needed: 200,
  participants_completed: 89,
  deadline: new Date(Date.now() + 86400000 * 7).toISOString(),
  status: 'active'
}
};

export default function MicroTaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { sub, loading: subLoading } = useSubscription();

  const [task, setTask] = useState<MicroTask | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  useEffect(() => { if (id) fetchTaskDetails(); }, [id]);

  async function fetchTaskDetails() {
    try {
      setLoading(true);
      if (id?.startsWith('mock-') && MOCK_TASKS[id]) {
        setTask(MOCK_TASKS[id]);
        checkExistingSubmission(id);
        return;
      }
      const { data, error } = await supabase.from('micro_tasks').select('*').eq('id', id).single();
      if (error) throw error;
      setTask(data);
      if (data) checkExistingSubmission(data.id);
    } catch {
      toast.error('Task not found');
      navigate('/micro-tasks');
    } finally {
      setLoading(false);
    }
  }

  async function checkExistingSubmission(taskId: string) {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('micro_task_submissions')
        .select('id')
        .eq('task_id', taskId)
        .eq('worker_id', user.id)
        .single();
      if (data) setHasSubmitted(true);
    } catch { /* no submission yet */ }
  }

  async function handleStartTask() {
    if (!user) {
      toast.error('Please log in to apply');
      navigate(`/login?redirectTo=/micro-tasks/${id}`);
      return;
    }
    const hasAccess = profile?.role === 'employer' || (profile?.role === 'job_seeker' && !!sub);
    if (!hasAccess && !subLoading) {
      toast.error('Only paid subscribers can apply for tasks.');
      navigate('/pricing');
      return;
    }

    try {
      setIsSubmitting(true);

      // Mock task path — simulate message flow
      if (id?.startsWith('mock-')) {
        await new Promise(r => setTimeout(r, 800));
        setHasSubmitted(true);
        toast.success('Application submitted! Check your messages.');
        navigate('/messages');
        return;
      }

      // Get employer for this task
      const { data: taskData, error: taskError } = await supabase
        .from('micro_tasks').select('employer_id').eq('id', task?.id).single();
      if (taskError || !taskData?.employer_id) throw new Error('Could not find task employer.');

      // Create or get conversation
      const { data: convId, error: convError } = await supabase.rpc('get_or_create_conversation', {
        other_user_id: taskData.employer_id,
      });
      if (convError) throw convError;

      // User sends application message
      const { error: msgError } = await supabase.from('messages').insert({
        conversation_id: convId,
        content: `Hi! I'd like to apply for the task: "${task?.title}". Please let me know the next steps.`,
        sender_id: user.id,
      });
      if (msgError) throw msgError;

      // Auto-reply from employer
      setTimeout(async () => {
        await supabase.from('messages').insert({
          conversation_id: convId,
          content: `Thank you for your application! Your application is under review. Once we approve it, we will send you the task instructions and a notification. Please stay tuned.`,
          sender_id: taskData.employer_id,
        });
      }, 1500);

      // Record submission
      const { error: subError } = await supabase.from('micro_task_submissions').insert({
        task_id: task?.id,
        worker_id: user.id,
        submission_text: 'Applied via message thread',
        status: 'pending',
      });
      if (subError && subError.code !== '23505') throw subError;

      setHasSubmitted(true);
      toast.success('Application submitted! Your application is under review.');
      navigate('/messages');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-3 animate-pulse">
        <div className="h-5 bg-muted rounded w-24" />
        <div className="h-7 bg-muted rounded w-2/3" />
        <div className="h-40 bg-muted rounded" />
      </div>
    );
  }
  if (!task) return null;

  const progress = Math.min(100, Math.round((task.participants_completed / task.participants_needed) * 100));

  return (
    <div className="max-w-4xl mx-auto px-4 py-5">
      {/* Back */}
      <Link to="/micro-tasks" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Micro Tasks
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{task.category}</Badge>
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" />~{task.estimated_minutes} min
            </span>
          </div>
          <h1 className="text-base font-bold leading-snug">{task.title}</h1>
        </div>
        <div className="shrink-0 text-right">
          <div className="flex items-center text-lg font-extrabold text-primary">
            <IndianRupee className="h-4 w-4" />{task.reward_amount}
          </div>
          <span className="text-[10px] text-muted-foreground">reward</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
          <span>{task.participants_completed}/{task.participants_needed} completed</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full bg-secondary rounded-full h-1.5">
          <div className="bg-primary h-1.5 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Description */}
      <Card className="mb-3">
        <CardHeader className="pb-1 pt-3 px-4">
          <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Task Description</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <p className="text-xs text-foreground/80 leading-relaxed whitespace-pre-line">{task.description}</p>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="mb-3">
        <CardHeader className="pb-1 pt-3 px-4">
          <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Instructions</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            {[
              'Read the task objective and requirements carefully.',
              'Click "Start Task in Messages" below to apply.',
              'A dedicated message thread will be opened with the employer.',
              'Complete the work exactly as requested and upload deliverables in the chat.',
              'Wait for the employer to review and approve your submission.',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="shrink-0 mt-0.5 h-4 w-4 rounded-full bg-primary/10 text-primary text-[9px] font-bold flex items-center justify-center">{i + 1}</span>
                {step}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
        {[
          { icon: <Users className="h-3.5 w-3.5" />, label: 'Slots left', value: `${task.participants_needed - task.participants_completed}` },
          { icon: <Clock className="h-3.5 w-3.5" />, label: 'Est. time', value: `~${task.estimated_minutes}m` },
          { icon: <FileText className="h-3.5 w-3.5" />, label: 'Category', value: task.category },
        ].map((s, i) => (
          <div key={i} className="rounded-lg border border-border bg-muted/30 px-3 py-2 text-center">
            <div className="flex justify-center text-muted-foreground mb-0.5">{s.icon}</div>
            <div className="text-xs font-semibold truncate">{s.value}</div>
            <div className="text-[10px] text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Apply section */}
      {hasSubmitted ? (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-primary">Application Submitted!</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your application is under review. Once approved, you'll receive a notification with task instructions.
              </p>
              <Button size="sm" className="mt-3 h-7 text-xs gap-1.5" onClick={() => navigate('/messages')}>
                <MessageSquarePlus className="h-3.5 w-3.5" /> Open Messages
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : !user ? (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>You must be <Link to={`/login?redirectTo=/micro-tasks/${id}`} className="underline font-semibold">logged in</Link> to apply for this task.</span>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Clicking below will open a message thread with the employer and submit your application for review.
          </p>
          <Button className="w-full gap-2" onClick={handleStartTask} disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Start Task in Messages'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Rules */}
      <Card className="mt-3">
        <CardHeader className="pb-1 pt-3 px-4">
          <CardTitle className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Important Rules</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3 space-y-1.5">
          {[
            'Follow all instructions strictly. Low quality work will be rejected.',
            'Do not submit duplicate work. Cheating leads to account ban.',
            'Payment is credited only after employer approves your submission.',
          ].map((rule, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
              <AlertCircle className="h-3.5 w-3.5 text-amber-500 shrink-0 mt-0.5" />
              {rule}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

