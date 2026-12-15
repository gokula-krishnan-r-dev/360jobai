import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, IndianRupee, Play, Users, ArrowRight, BriefcaseBusiness, CheckCircle2, Lock, Camera, ClipboardList, MapPin, Mic, FileText, Tag, Image as ImageIcon } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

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

export default function MicroTasksPage() {
  const [tasks, setTasks] = useState<MicroTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 24;

  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('All Tasks');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Use subscription hook properly
  const { sub, loading: subLoading } = useSubscription();

  // We'll treat anyone who has an active subscription as having access. Or employers.
  const hasAccess = profile?.role === 'employer' || (profile?.role === 'job_seeker' && !!sub);

  useEffect(() => {
    fetchTasks(0, true);
  }, []);

  async function fetchTasks(pageNumber: number, isInitial = false) {
    try {
      if (isInitial) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      
      const { data, error, count } = await supabase
        .from('micro_tasks')
        .select('*', { count: 'exact' })
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .range(pageNumber * PAGE_SIZE, (pageNumber + 1) * PAGE_SIZE - 1);

      if (error) throw error;
      
      if (isInitial) {
        setTasks(data || []);
      } else {
        setTasks(prev => [...prev, ...(data || [])]);
      }
      
      setHasMore((data?.length || 0) === PAGE_SIZE);
      setPage(pageNumber);
    } catch (error: any) {
      console.error('Error fetching micro tasks:', error);
      toast.error('Failed to load micro tasks');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  const loadMore = () => {
    fetchTasks(page + 1);
  };

  const handleApplyClick = (e: React.MouseEvent, taskId: string) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to apply for tasks');
      navigate('/login');
      return;
    }
    if (!hasAccess) {
      setShowUpgradeDialog(true);
      return;
    }
    navigate(`/micro-tasks/${taskId}`);
  };

  const filteredTasks = tasks.filter(t => {
    if (activeCategory !== 'All Tasks' && t.category !== activeCategory) return false;
    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      if (!t.title?.toLowerCase().includes(lowerQuery) && !t.description?.toLowerCase().includes(lowerQuery)) return false;
    }
    return true;
  });

  const displayTasks = filteredTasks;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl pt-24">
      {/* Header with Back Button */}
      <div className="flex justify-between items-center mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-2 text-muted-foreground hover:text-foreground hover:bg-transparent -ml-3">
          <ArrowRight className="h-4 w-4 rotate-180" /> Back
        </Button>
      </div>

      {/* Hero Banner */}
      <div className="flex flex-col md:flex-row items-center justify-between bg-[#1a1130] rounded-3xl p-8 mb-6 overflow-hidden relative shadow-lg">
        <div className="relative z-10 max-w-xl">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-white mb-3 flex items-center gap-2">
            Micro Tasks <span className="text-amber-400">⚡</span>
          </h1>
          <h2 className="text-xl md:text-2xl font-semibold text-white mb-4">Small Tasks, Big Earnings!</h2>
          <p className="text-[#a39bc8] mb-6 text-sm md:text-base max-w-md">
            Complete simple tasks in few minutes and earn real money.
          </p>
          <Button onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })} className="bg-[#5c27db] hover:bg-[#5c27db]/90 text-white rounded-xl gap-2 font-semibold px-6">
            <Play className="h-4 w-4 fill-current" /> How it Works ?
          </Button>
        </div>
        <div className="hidden md:block relative z-10">
          {/* Abstract 3D-like illustration representation */}
          <div className="w-48 h-64 bg-gradient-to-b from-[#5c27db] to-[#3a188c] rounded-3xl rotate-12 flex items-center justify-center shadow-2xl relative">
            <div className="absolute top-4 font-bold text-white/80">Task Completed</div>
            <div className="w-16 h-16 bg-[#7c43fc] rounded-full flex items-center justify-center shadow-lg">
              <CheckCircle2 className="h-10 w-10 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Info Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 bg-card border-border border rounded-2xl p-4 md:p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-pink-500/20 rounded-xl text-pink-500 shrink-0">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Easy Tasks</h3>
            <p className="text-sm text-muted-foreground">2 - 15 mins</p>
          </div>
        </div>
        <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
          <div className="p-3 bg-purple-500/20 rounded-xl text-purple-500 shrink-0">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Earn Money</h3>
            <p className="text-sm text-muted-foreground">₹10 - ₹500+</p>
          </div>
        </div>
        <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-border pt-4 md:pt-0 md:pl-6">
          <div className="p-3 bg-blue-500/20 rounded-xl text-blue-500 shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Anytime</h3>
            <p className="text-sm text-muted-foreground">Work Anytime</p>
          </div>
        </div>
      </div>

      {/* Banner for Subscription Status */}
      {user && !hasAccess && !subLoading && (
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-amber-500/20 rounded-full shrink-0">
              <Lock className="h-4 w-4 text-amber-600 dark:text-amber-500" />
            </div>
            <div>
              <h3 className="font-semibold text-amber-700 dark:text-amber-500 text-sm">Subscription Required</h3>
              <p className="text-xs text-muted-foreground mt-1">Only paid subscription members can apply for micro jobs. Upgrade your plan to unlock this feature and start earning money today.</p>
            </div>
          </div>
          <Button size="sm" onClick={() => navigate('/pricing')} className="shrink-0 bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs h-9 px-4">
            Upgrade to Apply
          </Button>
        </div>
      )}

      {/* Task Filters */}
      <div className="flex flex-wrap items-center bg-card border border-border rounded-xl p-2 gap-2 mb-6 shadow-sm overflow-x-auto">
        {['All Tasks', 'Highest Paying', 'New Tasks'].map((cat) => (
          <Badge 
            key={cat}
            variant={activeCategory === cat ? "default" : "outline"} 
            className={`cursor-pointer text-xs py-2 px-4 rounded-lg transition-all border-none ${
              activeCategory === cat 
                ? "bg-[#5c27db] text-white hover:bg-[#5c27db]/90 shadow-sm" 
                : "bg-transparent text-muted-foreground hover:bg-muted/60"
            }`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </Badge>
        ))}
      </div>

      {/* Task List */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse border-border rounded-2xl h-32" />
          ))}
        </div>
      ) : displayTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center bg-card rounded-2xl border border-border/50 shadow-sm mt-4">
          <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-6">
            <BriefcaseBusiness className="h-10 w-10 text-muted-foreground/60" />
          </div>
          <h3 className="text-2xl font-bold text-foreground mb-2">No tasks available</h3>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            There are currently no micro tasks available in this category. Please check back later or explore other categories.
          </p>
          <Button 
            variant="outline" 
            onClick={() => setActiveCategory('All Tasks')}
            className="border-border hover:bg-muted"
          >
            View All Categories
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {displayTasks.map((task) => {
            // Function to map category to specific styling
            const getCategoryStyles = (category: string) => {
              if (category?.includes('Photo') || category?.includes('Image')) return { bg: 'bg-fuchsia-500', icon: <Camera className="h-8 w-8 text-white" /> };
              if (category?.includes('Survey') || category?.includes('Feedback')) return { bg: 'bg-emerald-500', icon: <ClipboardList className="h-8 w-8 text-white" /> };
              if (category?.includes('Location') || category?.includes('Field')) return { bg: 'bg-orange-500', icon: <MapPin className="h-8 w-8 text-white" /> };
              if (category?.includes('Voice') || category?.includes('Transcription')) return { bg: 'bg-indigo-500', icon: <Mic className="h-8 w-8 text-white" /> };
              if (category?.includes('Data') || category?.includes('Entry')) return { bg: 'bg-cyan-500', icon: <FileText className="h-8 w-8 text-white" /> };
              if (category?.includes('Testing')) return { bg: 'bg-blue-500', icon: <CheckCircle2 className="h-8 w-8 text-white" /> };
              return { bg: 'bg-pink-500', icon: <Tag className="h-8 w-8 text-white" /> }; // Default Image Tagging like
            };

            const styles = getCategoryStyles(task.category);

            // Mocking difficulty and tags from title or category
            const isEasy = task.estimated_minutes <= 10;
            const difficultyColor = isEasy ? 'text-emerald-500 bg-emerald-500/10' : 'text-blue-500 bg-blue-500/10';
            const difficultyText = isEasy ? 'Easy' : 'Medium';

            return (
              <Card key={task.id} className="flex flex-col sm:flex-row border-border rounded-2xl hover:shadow-md hover:border-[#5c27db]/30 transition-all group overflow-hidden bg-card items-center p-4 gap-4 sm:gap-6">
                
                {/* Left Icon */}
                <div className={`w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${styles.bg}`}>
                  {styles.icon}
                </div>

                {/* Middle Content */}
                <div className="flex-1 min-w-0 flex flex-col gap-1 w-full sm:w-auto text-center sm:text-left">
                  <h3 className="text-lg font-bold text-foreground truncate">{task.title}</h3>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-1">
                    <Badge variant="outline" className={`border-none rounded-md px-2 py-0.5 text-xs font-semibold ${difficultyColor}`}>
                      {difficultyText}
                    </Badge>
                    <Badge variant="outline" className="border-none rounded-md px-2 py-0.5 text-xs font-semibold text-amber-500 bg-amber-500/10">
                      {task.category || 'Trending'}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2 sm:line-clamp-1">
                    {task.description}
                  </p>
                </div>

                {/* Middle Right Stats */}
                <div className="flex sm:flex-col flex-row items-center sm:items-end justify-between w-full sm:w-32 shrink-0 gap-2 sm:gap-1 mt-2 sm:mt-0">
                  <div className="text-2xl font-bold text-emerald-500">₹{task.reward_amount}</div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5 mr-1" /> {task.estimated_minutes} mins
                  </div>
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Users className="h-3.5 w-3.5 mr-1" /> {task.participants_needed - task.participants_completed}+ tasks
                  </div>
                </div>

                {/* Right Action */}
                <div className="shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                  {hasAccess ? (
                    <Button 
                      className="w-full sm:w-32 bg-[#7c43fc] hover:bg-[#5c27db] text-white rounded-xl font-semibold h-11"
                      onClick={(e) => handleApplyClick(e, task.id)}
                    >
                      Start Task
                    </Button>
                  ) : (
                    <Button 
                      className="w-full sm:w-32 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-xl font-semibold h-11 border border-border"
                      onClick={(e) => handleApplyClick(e, task.id)}
                    >
                      <Lock className="h-4 w-4 mr-1.5" /> Upgrade
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Load More Button */}
      {!loading && hasMore && displayTasks.length > 0 && (
        <div className="flex justify-center mt-8 mb-8">
          <Button 
            variant="ghost" 
            onClick={loadMore} 
            disabled={loadingMore}
            className="text-muted-foreground hover:text-foreground hover:bg-transparent"
          >
            {loadingMore ? 'Loading...' : 'Load More Tasks ⌄'}
          </Button>
        </div>
      )}

      {/* Footer Info Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-border pt-8 mt-4 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4">
          <div className="p-3 bg-purple-500/10 rounded-2xl text-purple-500 shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">Earn Anytime</h4>
            <p className="text-xs text-muted-foreground mt-1">Work whenever you are free</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4">
          <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500 shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">No Skills Needed</h4>
            <p className="text-xs text-muted-foreground mt-1">Anyone can do these tasks</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 p-4">
          <div className="p-3 bg-orange-500/10 rounded-2xl text-orange-500 shrink-0">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-semibold text-sm">Instant Payment</h4>
            <p className="text-xs text-muted-foreground mt-1">Quick review &amp; fast payout</p>
          </div>
        </div>
      </div>

      {/* Upgrade Dialog */}
      <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-amber-500" />
              Subscription Required
            </DialogTitle>
            <DialogDescription>
              Only paid subscription members can apply for micro jobs. Upgrade your plan to unlock this feature and start earning money today.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
              <p className="text-sm">Access to hundreds of daily micro tasks</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
              <p className="text-sm">Instant payouts upon task approval</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0" />
              <p className="text-sm">Direct messaging with task posters</p>
            </div>
          </div>
          <DialogFooter className="sm:justify-start">
            <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>Cancel</Button>
            <Button onClick={() => navigate('/pricing')}>View Subscription Plans</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}