import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ExternalLink, CheckCircle, XCircle, Clock, FileText, Image as ImageIcon, Users } from 'lucide-react';
import { toast } from 'sonner';

interface Submission {
  id: string;
  task_id: string;
  worker_id: string;
  submission_text: string;
  file_urls: string[];
  status: 'pending' | 'approved' | 'rejected';
  feedback: string;
  created_at: string;
  profiles: {
    first_name: string;
    last_name: string;
    avatar_url: string;
  };
}

interface Task {
  id: string;
  title: string;
  reward_amount: number;
}

export default function EmployerReviewSubmissions() {
  const { id } = useParams();
  const { user } = useAuth();
  const [task, setTask] = useState<Task | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [activeSubmissionId, setActiveSubmissionId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && id) fetchSubmissions();
  }, [user, id]);

  async function fetchSubmissions() {
    try {
      setLoading(true);
      
      // Fetch task details
      const { data: taskData, error: taskError } = await supabase
        .from('micro_tasks')
        .select('id, title, reward_amount')
        .eq('id', id)
        .single();
        
      if (taskError) throw taskError;
      setTask(taskData);
      
      // We would normally join with profiles table to get user names
      // For this demo, we'll fetch just submissions and mock the profiles if needed
      const { data, error } = await supabase
        .from('micro_task_submissions')
        .select(`
          *,
          profiles (first_name, last_name, avatar_url)
        `)
        .eq('task_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (error: any) {
      console.error('Error fetching submissions:', error);
      toast.error('Failed to load submissions');
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStatus = async (submissionId: string, newStatus: 'approved' | 'rejected') => {
    if (newStatus === 'rejected' && !feedback.trim()) {
      toast.error('Please provide feedback for rejected submissions');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const { error } = await supabase
        .from('micro_task_submissions')
        .update({ 
          status: newStatus,
          feedback: feedback.trim() || null
        })
        .eq('id', submissionId);
        
      if (error) throw error;
      
      // Update local state
      setSubmissions(submissions.map(sub => 
        sub.id === submissionId 
          ? { ...sub, status: newStatus, feedback: feedback.trim() } 
          : sub
      ));
      
      toast.success(`Submission ${newStatus} successfully`);
      setFeedback('');
      setActiveSubmissionId(null);
      
    } catch (error: any) {
      console.error(`Error updating status:`, error);
      toast.error(`Failed to ${newStatus} submission`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved': return <Badge className="bg-green-100 text-green-800 border-green-200">Approved</Badge>;
      case 'rejected': return <Badge variant="destructive">Rejected</Badge>;
      default: return <Badge variant="outline" className="bg-amber-50 text-amber-600 border-amber-200">Pending Review</Badge>;
    }
  };

  const isImageUrl = (url: string) => {
    return url.match(/\.(jpeg|jpg|gif|png|webp)$/i) != null;
  };

  if (loading) {
    return (
      <div className="container max-w-6xl py-8 animate-pulse">
        <div className="h-8 bg-muted rounded w-48 mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Card key={i}><CardContent className="h-40 p-6" /></Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-5xl py-8">
      <Button variant="ghost" asChild className="mb-6 -ml-4 text-muted-foreground">
        <Link to="/employer/micro-tasks">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Micro Tasks
        </Link>
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Review Submissions</h1>
        <p className="text-muted-foreground text-lg">{task?.title || 'Loading task...'}</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 mb-6 pb-4 border-b">
        <div className="flex items-center">
          <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
          <span>Total: <strong>{submissions.length}</strong></span>
        </div>
        <div className="flex items-center">
          <CheckCircle className="h-4 w-4 mr-2 text-green-600" />
          <span>Approved: <strong>{submissions.filter(s => s.status === 'approved').length}</strong></span>
        </div>
        <div className="flex items-center">
          <Clock className="h-4 w-4 mr-2 text-amber-500" />
          <span>Pending: <strong>{submissions.filter(s => s.status === 'pending').length}</strong></span>
        </div>
      </div>

      {submissions.length === 0 ? (
        <Card className="text-center py-12 border-dashed">
          <CardContent>
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No submissions yet</h3>
            <p className="text-muted-foreground">
              When workers complete your task, their submissions will appear here for you to review.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {submissions.map((submission) => (
            <Card key={submission.id} className={submission.status !== 'pending' ? 'bg-muted/30 opacity-80' : ''}>
              <CardHeader className="pb-3 border-b">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-secondary overflow-hidden flex items-center justify-center text-secondary-foreground font-semibold">
                      {submission.profiles?.avatar_url ? (
                        <img src={submission.profiles.avatar_url} alt="Avatar" className="h-full w-full object-cover" />
                      ) : (
                        (submission.profiles?.first_name?.[0] || 'W').toUpperCase()
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-base font-semibold">
                        {submission.profiles?.first_name ? `${submission.profiles.first_name} ${submission.profiles.last_name || ''}` : 'Worker'}
                      </CardTitle>
                      <CardDescription>
                        Submitted on {new Date(submission.created_at).toLocaleString()}
                      </CardDescription>
                    </div>
                  </div>
                  {getStatusBadge(submission.status)}
                </div>
              </CardHeader>
              
              <CardContent className="pt-6">
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wide">Worker's Notes</h4>
                    <div className="p-4 bg-muted/30 rounded-lg whitespace-pre-wrap text-sm border">
                      {submission.submission_text || <span className="text-muted-foreground italic">No text provided</span>}
                    </div>
                  </div>

                  {submission.file_urls && submission.file_urls.length > 0 && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wide">Attachments</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {submission.file_urls.map((url, i) => (
                          <a 
                            key={i} 
                            href={url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="group relative aspect-video rounded-md border flex flex-col justify-center items-center overflow-hidden hover:border-primary transition-colors bg-muted/50"
                          >
                            {isImageUrl(url) ? (
                              <img src={url} alt={`Attachment ${i+1}`} className="object-cover w-full h-full" />
                            ) : (
                              <>
                                <FileText className="h-8 w-8 text-muted-foreground mb-2 group-hover:text-primary transition-colors" />
                                <span className="text-xs truncate max-w-[90%] px-2">Attachment {i+1}</span>
                              </>
                            )}
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <ExternalLink className="text-white h-5 w-5" />
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {submission.feedback && (
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wide">Your Feedback</h4>
                      <div className={`p-4 rounded-lg text-sm border ${submission.status === 'rejected' ? 'bg-red-50 text-red-900 border-red-200' : 'bg-green-50 text-green-900 border-green-200'}`}>
                        {submission.feedback}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>

              {submission.status === 'pending' && (
                <CardFooter className="pt-4 border-t gap-3 justify-end bg-muted/10">
                  <Dialog open={activeSubmissionId === `reject-${submission.id}`} onOpenChange={(open) => {
                    if (open) {
                      setActiveSubmissionId(`reject-${submission.id}`);
                      setFeedback('');
                    } else {
                      setActiveSubmissionId(null);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200">
                        <XCircle className="h-4 w-4 mr-2" /> Reject
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Reject Submission</DialogTitle>
                        <DialogDescription>
                          Please explain why this submission is being rejected. This feedback will be shared with the worker.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="py-4">
                        <Label htmlFor={`feedback-${submission.id}`} className="mb-2 block">Rejection Reason</Label>
                        <Textarea 
                          id={`feedback-${submission.id}`} 
                          placeholder="E.g., The screenshot doesn't show the required page..."
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          rows={4}
                          autoFocus
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setActiveSubmissionId(null)} disabled={isSubmitting}>Cancel</Button>
                        <Button 
                          variant="destructive" 
                          onClick={() => handleUpdateStatus(submission.id, 'rejected')}
                          disabled={!feedback.trim() || isSubmitting}
                        >
                          Confirm Rejection
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Dialog open={activeSubmissionId === `approve-${submission.id}`} onOpenChange={(open) => {
                    if (open) {
                      setActiveSubmissionId(`approve-${submission.id}`);
                      setFeedback('Great work, thank you!'); // Default positive feedback
                    } else {
                      setActiveSubmissionId(null);
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="bg-green-600 hover:bg-green-700">
                        <CheckCircle className="h-4 w-4 mr-2" /> Approve & Pay ₹{task?.reward_amount}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                      <DialogHeader>
                        <DialogTitle>Approve Submission</DialogTitle>
                        <DialogDescription>
                          Approving this will release ₹{task?.reward_amount} to the worker's account.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="py-4">
                        <Label htmlFor={`approve-feedback-${submission.id}`} className="mb-2 block">Optional Feedback</Label>
                        <Textarea 
                          id={`approve-feedback-${submission.id}`} 
                          placeholder="E.g., Great work, thank you!"
                          value={feedback}
                          onChange={(e) => setFeedback(e.target.value)}
                          rows={2}
                        />
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setActiveSubmissionId(null)} disabled={isSubmitting}>Cancel</Button>
                        <Button 
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleUpdateStatus(submission.id, 'approved')}
                          disabled={isSubmitting}
                        >
                          Confirm Approval
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardFooter>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}