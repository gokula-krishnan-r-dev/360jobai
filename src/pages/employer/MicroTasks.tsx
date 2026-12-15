import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Clock, Users, IndianRupee, FileText } from 'lucide-react';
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
  created_at: string;
}

export default function EmployerMicroTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<MicroTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchTasks();
  }, [user]);

  async function fetchTasks() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('micro_tasks')
        .select('*')
        .eq('employer_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTasks(data || []);
    } catch (error: any) {
      console.error('Error fetching micro tasks:', error);
      toast.error('Failed to load micro tasks');
    } finally {
      setLoading(false);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      case 'completed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'expired': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'pending_approval': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="container max-w-6xl py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Micro Tasks</h1>
          <p className="text-muted-foreground mt-1">Manage your small tasks and review worker submissions</p>
        </div>
        <Button className="gap-2" asChild>
          <Link to="/employer/micro-tasks/new">
            <PlusCircle className="h-4 w-4" /> Post New Task
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="h-32 bg-muted/50" />
              <CardContent className="h-32" />
            </Card>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <Card className="text-center py-12 border-dashed">
          <CardContent>
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No tasks posted yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first micro task to get quick jobs done by our worker community.
            </p>
            <Button asChild>
              <Link to="/employer/micro-tasks/new">
                Post Your First Task
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tasks.map((task) => (
            <Card key={task.id} className="flex flex-col">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge className={getStatusColor(task.status)}>
                    {task.status.replace('_', ' ')}
                  </Badge>
                  <div className="flex items-center font-semibold text-primary">
                    <IndianRupee className="h-4 w-4 mr-0.5" />
                    {task.reward_amount}
                  </div>
                </div>
                <CardTitle className="line-clamp-1">{task.title}</CardTitle>
                <CardDescription className="line-clamp-2">{task.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex flex-col">
                    <span className="text-muted-foreground flex items-center mb-1"><Users className="h-3.5 w-3.5 mr-1"/> Submissions</span>
                    <span className="font-medium">{task.participants_completed} / {task.participants_needed}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-muted-foreground flex items-center mb-1"><Clock className="h-3.5 w-3.5 mr-1"/> Deadline</span>
                    <span className="font-medium truncate">{new Date(task.deadline).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Progress</span>
                    <span>{Math.round((task.participants_completed / task.participants_needed) * 100)}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-1.5">
                    <div 
                      className="bg-primary h-1.5 rounded-full" 
                      style={{ width: `${Math.min(100, (task.participants_completed / task.participants_needed) * 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t bg-muted/20">
                <Button className="w-full" asChild variant="secondary">
                  <Link to={`/employer/micro-tasks/${task.id}/submissions`}>
                    Review Submissions
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}