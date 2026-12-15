import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getOrCreateConversation } from '@/lib/api';
import { 
  Search, SlidersHorizontal, MapPin, Clock, IndianRupee, Flame, 
  Sparkles, Star, Trophy, Users, Wallet, Target, Gift,
  Zap, Bell, Share2, Crown, ChevronRight, Activity, MessageSquarePlus, PlayCircle, Loader2,
  Building2, TrendingUp, CheckCircle, Lock, X, ShieldCheck, Rocket,
  ArrowLeft, CheckCircle2, AlertCircle, FileText, Send, BellOff, Briefcase, CheckCheck,
  Upload, Paperclip, RefreshCw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/db/supabase';
import { SEED_MICRO_ACTIVE_USERS, SEED_MICRO_TASKS_DONE } from '@/lib/platformStats';

// ── Notification types ────────────────────────────────────────────────────────
type NotifKind = 'new_task' | 'application_accepted' | 'application_received';

interface NotificationAlert {
  id: string;
  kind: NotifKind;
  title: string;
  body: string;
  at: Date;
  read: boolean;
}

// Type definitions
interface Task {
  id: string;
  title: string;
  company: string;
  category: string;
  reward: number;
  time: number;
  type: 'premium' | 'trending' | 'featured' | 'nearby' | 'standard';
  spots_total: number;
  spots_filled: number;
  isNew: boolean;
  updatedJustNow: boolean;
  expiresInMins: number;
  // proof-of-work fields (populated from DB for applied tasks)
  appId?: string;          // live_marketplace_applications.id
  appStatus?: string;      // application status
  proofText?: string;
  proofFileUrl?: string;
  proofSubmittedAt?: string;
  paymentStatus?: string;
}

const CATEGORIES = ['All', 'App Testing', 'Reviews', 'Data Entry', 'Surveys', 'AI Training', 'Transcription'];

const generateMockTask = (id: string, isNew = false): Task => {
  const types: Task['type'][] = ['premium', 'featured', 'standard'];
  const categories = CATEGORIES.slice(1);
  const type = types[Math.floor(Math.random() * types.length)];
  const rewardBase = type === 'premium' ? 200 : 50;
  
  const companies = ['TechVision', 'Global Services Ltd', 'DataWorks Inc', 'AppFlow Studio', 'Nexus Systems', 'Alpha Retail'];
  const selectedCompany = companies[Math.floor(Math.random() * companies.length)];
  const selectedCategory = categories[Math.floor(Math.random() * categories.length)];
  
  return {
    id,
    title: `${selectedCategory} for ${selectedCompany}`,
    company: selectedCompany,
    category: selectedCategory,
    reward: rewardBase + Math.floor(Math.random() * 10) * 10,
    time: 5 + Math.floor(Math.random() * 20),
    type,
    spots_total: 10 + Math.floor(Math.random() * 90),
    spots_filled: Math.floor(Math.random() * 10),
    isNew,
    updatedJustNow: isNew,
    expiresInMins: 10 + Math.floor(Math.random() * 100),
  };
};

export default function LiveMarketplacePage() {
  // Navigation & Auth
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { sub, loading: subLoading } = useSubscription();

  // State
  const [activeCategory, setActiveCategory] = useState('All');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isApplying, setIsApplying] = useState(false);
  const [appliedTaskIds, setAppliedTaskIds] = useState<Set<string>>(new Set());
  const [showMyApplications, setShowMyApplications] = useState(false);
  const [appliedTasksList, setAppliedTasksList] = useState<Task[]>([]);
  const [hasNewNotification, setHasNewNotification] = useState(false);
  const [notifications, setNotifications] = useState<NotificationAlert[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const notifPanelRef = useRef<HTMLDivElement>(null);

  // Proof-of-work modal state
  const [proofTask, setProofTask] = useState<Task | null>(null);
  const [proofText, setProofText] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofSubmitting, setProofSubmitting] = useState(false);

  // ── helpers ────────────────────────────────────────────────────────────────
  const pushNotif = useCallback((n: Omit<NotificationAlert, 'id' | 'at' | 'read'>) => {
    const alert: NotificationAlert = { ...n, id: `${Date.now()}-${Math.random()}`, at: new Date(), read: false };
    setNotifications(prev => [alert, ...prev].slice(0, 30));
    setHasNewNotification(true);
  }, []);

  const dismissNotif = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const markAllRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setHasNewNotification(false);
    if (user) {
      supabase.from('live_marketplace_applications')
        .update({ has_unread_notification: false })
        .eq('user_id', user.id)
        .eq('has_unread_notification', true)
        .then(() => {});
    }
  }, [user]);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setHasNewNotification(false);
    if (user) {
      supabase.from('live_marketplace_applications')
        .update({ has_unread_notification: false })
        .eq('user_id', user.id)
        .eq('has_unread_notification', true)
        .then(() => {});
    }
  }, [user]);

  // Close panel when clicking outside
  useEffect(() => {
    if (!showNotifPanel) return;
    const handler = (e: MouseEvent) => {
      if (notifPanelRef.current && !notifPanelRef.current.contains(e.target as Node)) {
        setShowNotifPanel(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showNotifPanel]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [walletBalance, setWalletBalance] = useState(1250);
  const [dailyGoal, setDailyGoal] = useState({ current: 150, target: 500 });
  const [activeUsers, setActiveUsers] = useState(SEED_MICRO_ACTIVE_USERS);
  const [tasksCompletedToday, setTasksCompletedToday] = useState(SEED_MICRO_TASKS_DONE);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);

  // Load persisted applications + notification state from Supabase on mount
  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const { data } = await supabase
        .from('live_marketplace_applications')
        .select('id,task_id,task_title,task_company,task_category,task_reward,task_time,task_type,status,has_unread_notification,proof_text,proof_file_url,proof_submitted_at,payment_status')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);
      if (!data) return;
      const ids = new Set(data.map((r: any) => r.task_id as string));
      setAppliedTaskIds(ids);
      setAppliedTasksList(data.map((r: any): Task => ({
        id:           r.task_id,
        title:        r.task_title,
        company:      r.task_company,
        category:     r.task_category,
        reward:       r.task_reward,
        time:         r.task_time,
        type:         r.task_type as Task['type'],
        spots_total:  0,
        spots_filled: 0,
        isNew:        false,
        updatedJustNow: false,
        expiresInMins: 0,
        appId:             r.id,
        appStatus:         r.status,
        proofText:         r.proof_text,
        proofFileUrl:      r.proof_file_url,
        proofSubmittedAt:  r.proof_submitted_at,
        paymentStatus:     r.payment_status,
      })));
      // Seed notification panel from persisted unread rows
      const unread = (data as any[]).filter(r => r.has_unread_notification);
      if (unread.length > 0) {
        setHasNewNotification(true);
        setNotifications(unread.map(r => ({
          id: `persisted-${r.task_id}`,
          kind: 'application_accepted' as NotifKind,
          title: 'Application accepted! 🎉',
          body: `Your application for "${r.task_title}" at ${r.task_company} has been approved.`,
          at: new Date(),
          read: false,
        })));
      }
    };
    load();
  }, [user]);

  // Realtime: new micro_task posted → ring the bell + add panel alert
  useEffect(() => {
    const channel = supabase
      .channel('lm-new-tasks-bell')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'micro_tasks' }, (payload) => {
        const t = payload.new as any;
        pushNotif({
          kind: 'new_task',
          title: 'New task available!',
          body: t?.title ? `"${t.title}" just opened — grab it before spots fill up!` : 'A new task just went live. Check it out!',
        });
        // Prepend a fresh mock task so the feed visually updates immediately
        setTasks(prev => [generateMockTask(`rt-${Date.now()}`, true), ...prev].slice(0, 60));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [pushNotif]);
  useEffect(() => {
    // Generate initial 20 tasks
    setTimeout(() => {
      const initialTasks = Array.from({ length: 20 }).map((_, i) => generateMockTask(`initial-${i}`));
      setTasks(initialTasks);
      setLoading(false);
    }, 1500);
  }, []);
  
  // Infinite scroll
  useEffect(() => {
    if (loading) return;
    
    const handleObserver = (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (target.isIntersecting && !loadingMore) {
        setLoadingMore(true);
        // Simulate network request
        setTimeout(() => {
          setTasks(prev => [
            ...prev,
            ...Array.from({ length: 12 }).map((_, i) => generateMockTask(`page-${page}-${i}`))
          ]);
          setPage(p => p + 1);
          setLoadingMore(false);
        }, 1000);
      }
    };
    
    observerRef.current = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '20px',
      threshold: 0,
    });
    
    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }
    
    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [loading, loadingMore, page]);
  
  // Live Update System — refreshes every 60 seconds (1 minute)
  useEffect(() => {
    const updateInterval = setInterval(() => {
      setLastUpdated(new Date());

      // Update statistics
      setActiveUsers(prev => Math.max(1000, prev + Math.floor(Math.random() * 5) - 2));
      setTasksCompletedToday(prev => prev + Math.floor(Math.random() * 3));

      setTasks(prevTasks => {
        // Retire ~5% of old tasks (simulated expiry)
        let newTasks = prevTasks.filter(() => Math.random() > 0.05);

        // Update spots on some tasks
        newTasks = newTasks.map(t => {
          const addSpot = Math.random() > 0.7 && t.spots_filled < t.spots_total;
          return {
            ...t,
            spots_filled: addSpot ? t.spots_filled + 1 : t.spots_filled,
            updatedJustNow: addSpot,
            isNew: false,
          };
        });

        // Prepend 1-3 fresh tasks
        const newAdded = Array.from({ length: Math.floor(Math.random() * 3) + 1 }).map((_, i) =>
          generateMockTask(`live-${Date.now()}-${i}`, true)
        );
        return [...newAdded, ...newTasks].slice(0, 60);
      });
    }, 60_000); // every 1 minute

    return () => clearInterval(updateInterval);
  }, []);

  const handleClaimTask = (task: Task) => {
    if (!user) {
      toast.error('Please login to apply for tasks');
      navigate('/login');
      return;
    }
    const hasAccess = profile?.role === 'employer' || (profile?.role === 'job_seeker' && !!sub);
    if (!hasAccess && !subLoading) {
      setShowUpgradeModal(true);
      return;
    }
    setSelectedTask(task);
  };

  // 360JobAI system/demo employer profile — used as the conversation partner for task applications
  const SYSTEM_EMPLOYER_ID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

  const handleApplyTask = async () => {
    if (!selectedTask || !user) return;
    setIsApplying(true);
    try {
      // Open/reuse a real conversation between the user and the 360JobAI system employer
      let convId: string | null = null;
      try {
        convId = await getOrCreateConversation(SYSTEM_EMPLOYER_ID);
      } catch { /* continue with toast-only flow if DB unavailable */ }

      if (convId) {
        const now = new Date().toISOString();
        // User's application message
        await supabase.from('messages').insert({
          conversation_id: convId,
          sender_id: user.id,
          content: `Hi! I would like to apply for the task: "${selectedTask.title}" (${selectedTask.category}). I'm available and ready to start. Please let me know the next steps!`,
        });
        await supabase.from('conversations')
          .update({ last_message_at: now })
          .eq('id', convId);

        // Auto-reply from the employer (system) after 1.5s — uses SECURITY DEFINER RPC
        const taskTitle = selectedTask.title;
        const taskCompany = selectedTask.company;
        setTimeout(async () => {
          try {
            await supabase.rpc('send_system_message', {
              p_conversation_id: convId,
              p_content: `Thank you for applying to "${taskTitle}" at ${taskCompany}! 🎉 Your application has been received and is currently under review. We'll update you here once it's approved. Stay tuned!`,
            });
          } catch { /* best-effort */ }
        }, 1500);

        // Approval message from employer after 8s — uses SECURITY DEFINER RPC
        setTimeout(async () => {
          try {
            await supabase.rpc('send_system_message', {
              p_conversation_id: convId,
              p_content: `✅ Great news! Your application for "${taskTitle}" has been approved. Please complete the task as instructed and submit your work. Payment will be released upon verification. Good luck!`,
            });
          } catch { /* best-effort */ }
        }, 8000);
      }

      setAppliedTaskIds(prev => new Set(prev).add(selectedTask.id));
      setAppliedTasksList(prev => [selectedTask, ...prev.filter(t => t.id !== selectedTask.id)]);

      // Persist to Supabase (upsert — safe for duplicate apply attempts)
      await supabase.from('live_marketplace_applications').upsert({
        user_id:       user.id,
        task_id:       selectedTask.id,
        task_title:    selectedTask.title,
        task_company:  selectedTask.company,
        task_category: selectedTask.category,
        task_reward:   selectedTask.reward,
        task_time:     selectedTask.time,
        task_type:     selectedTask.type,
        status:        'under_review',
        has_unread_notification: false,
      }, { onConflict: 'user_id,task_id' });

      toast.success('Application sent! We will notify you once approved.');
      setSelectedTask(null);
      // Simulate status-change notification arriving after 3s — also persist the flag
      const appliedTask = selectedTask;
      setTimeout(async () => {
        pushNotif({
          kind: 'application_received',
          title: 'Application received ✅',
          body: `Your application for "${appliedTask.title}" at ${appliedTask.company} is under review.`,
        });
        await supabase.from('live_marketplace_applications')
          .update({ has_unread_notification: true })
          .eq('user_id', user.id)
          .eq('task_id', appliedTask.id);
      }, 3000);
      // Accepted notification after 8s (simulated approval)
      setTimeout(() => {
        pushNotif({
          kind: 'application_accepted',
          title: 'Application accepted! 🎉',
          body: `Congratulations! Your application for "${appliedTask.title}" at ${appliedTask.company} has been approved. Check your messages.`,
        });
      }, 8000);
      setTimeout(() => navigate('/messages'), 800);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to apply. Please try again.');
    } finally {
      setIsApplying(false);
    }
  };

  const handleSubmitProof = async () => {
    if (!proofTask?.appId || !user) return;
    if (!proofText.trim() && !proofFile) {
      toast.error('Please add a description or attach a file as proof.');
      return;
    }
    setProofSubmitting(true);
    try {
      let fileUrl: string | null = null;
      if (proofFile) {
        const ext = proofFile.name.split('.').pop();
        const path = `${user.id}/${proofTask.appId}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('task-proofs')
          .upload(path, proofFile, { upsert: true });
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage.from('task-proofs').getPublicUrl(path);
        fileUrl = urlData.publicUrl;
      }
      const { error } = await supabase
        .from('live_marketplace_applications')
        .update({
          proof_text: proofText.trim() || null,
          proof_file_url: fileUrl,
          proof_submitted_at: new Date().toISOString(),
          status: 'proof_submitted',
        })
        .eq('id', proofTask.appId);
      if (error) throw error;

      // Update local list
      setAppliedTasksList(prev => prev.map(t =>
        t.appId === proofTask.appId
          ? { ...t, proofText: proofText.trim(), proofFileUrl: fileUrl ?? undefined, proofSubmittedAt: new Date().toISOString(), appStatus: 'proof_submitted' }
          : t
      ));
      toast.success('Proof submitted! Admin will verify and release payment.');
      setProofTask(null);
      setProofText('');
      setProofFile(null);
    } catch (e: any) {
      toast.error(e.message || 'Failed to submit proof.');
    } finally {
      setProofSubmitting(false);
    }
  };

  const getTaskIcon = (type: Task['type']) => {
    switch (type) {
      case 'premium': return <Crown className="h-4 w-4 text-amber-400" />;
      case 'trending': return <Flame className="h-4 w-4 text-orange-400" />;
      case 'featured': return <Star className="h-4 w-4 text-purple-400" />;
      case 'nearby': return <MapPin className="h-4 w-4 text-emerald-400" />;
      default: return <Activity className="h-4 w-4 text-blue-400" />;
    }
  };

  const getCardStyle = (type: Task['type']) => {
    switch (type) {
      case 'premium': return 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.1)]';
      case 'trending': return 'border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10';
      case 'featured': return 'border-purple-500/30 bg-purple-500/5 hover:bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.1)]';
      case 'nearby': return 'border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10';
      default: return 'border-white/10 bg-white/5 hover:bg-white/10';
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-purple-500/30 font-sans pb-20">

      {/* ── Task Detail Panel ─────────────────────────────────── */}
      {selectedTask && (
        <div
          className="fixed inset-0 z-[70] flex items-end md:items-center justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="relative w-full max-w-[calc(100%-2rem)] md:max-w-lg bg-[#0d0d0d] border border-white/10 rounded-t-2xl md:rounded-2xl overflow-hidden shadow-[0_0_60px_rgba(147,51,234,0.25)] max-h-[90dvh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            {/* Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-24 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

            {/* Close */}
            <button
              onClick={() => setSelectedTask(null)}
              className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative z-10 p-5">
              {/* Type + badges */}
              <div className="flex items-center gap-2 flex-wrap mb-3">
                <Badge variant="outline" className="bg-black/50 border-white/10 text-white/70 text-[10px] px-2 py-0">
                  {selectedTask.category}
                </Badge>
                <Badge variant="outline" className={`bg-black/50 border-white/10 text-[10px] px-2 py-0 flex items-center gap-1 ${
                  selectedTask.type === 'premium' ? 'text-amber-400 border-amber-500/30' :
                  selectedTask.type === 'featured' ? 'text-purple-400 border-purple-500/30' :
                  selectedTask.type === 'trending' ? 'text-orange-400 border-orange-500/30' :
                  'text-white/60'
                }`}>
                  {getTaskIcon(selectedTask.type)}
                  <span className="capitalize">{selectedTask.type}</span>
                </Badge>
                {selectedTask.isNew && (
                  <Badge className="bg-red-500 text-white text-[9px] px-1.5 py-0 uppercase animate-pulse">New</Badge>
                )}
              </div>

              {/* Title + reward */}
              <div className="flex justify-between items-start gap-3 mb-4">
                <div>
                  <h2 className="text-base font-bold text-white leading-snug">{selectedTask.title}</h2>
                  <p className="text-[11px] text-white/50 mt-1 flex items-center gap-1">
                    <Building2 className="h-3 w-3" />{selectedTask.company}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <div className="font-extrabold text-emerald-400 text-xl flex items-center justify-end">
                    <IndianRupee className="h-4 w-4" />{selectedTask.reward}
                  </div>
                  <span className="text-[10px] text-white/40">reward</span>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
                {[
                  { icon: <Clock className="h-3.5 w-3.5 text-white/40" />, label: 'Est. time', value: `${selectedTask.time} min` },
                  { icon: <Users className="h-3.5 w-3.5 text-white/40" />, label: 'Spots left', value: `${selectedTask.spots_total - selectedTask.spots_filled}` },
                  { icon: <Zap className="h-3.5 w-3.5 text-white/40" />, label: 'Expires', value: `${selectedTask.expiresInMins}m` },
                ].map((s, i) => (
                  <div key={i} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-center">
                    <div className="flex justify-center mb-0.5">{s.icon}</div>
                    <div className="text-xs font-semibold text-white">{s.value}</div>
                    <div className="text-[10px] text-white/40">{s.label}</div>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-3 mb-4">
                <p className="text-[11px] font-semibold text-white/60 uppercase tracking-wide mb-1.5">Task Details</p>
                <p className="text-xs text-white/70 leading-relaxed">
                  Complete the <span className="text-white font-medium">{selectedTask.category}</span> task for <span className="text-white font-medium">{selectedTask.company}</span>. Follow the instructions provided by the employer in the message thread after applying. Deliver quality work within the estimated time frame.
                </p>
              </div>

              {/* Steps */}
              <div className="space-y-1.5 mb-5">
                {[
                  'Click Apply below to send your application',
                  'A message thread opens with your application',
                  'Receive confirmation & task instructions via chat',
                  'Complete the task and submit your work in chat',
                ].map((step, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-white/60">
                    <span className="shrink-0 h-4 w-4 rounded-full bg-purple-600/30 text-purple-400 text-[9px] font-bold flex items-center justify-center">{i + 1}</span>
                    {step}
                  </div>
                ))}
              </div>

              {/* Apply button */}
              {appliedTaskIds.has(selectedTask.id) ? (
                <div className="flex items-center gap-2 justify-center bg-emerald-500/10 border border-emerald-500/30 rounded-xl py-3 text-emerald-400 text-sm font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Application Sent — Check your messages
                </div>
              ) : (
                <Button
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold gap-2 shadow-lg shadow-purple-500/20 h-11"
                  onClick={handleApplyTask}
                  disabled={isApplying}
                >
                  {isApplying ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <><Send className="h-4 w-4" /> Apply for this Task</>}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── My Applications Panel ─────────────────────────────── */}
      {showMyApplications && (
        <div className="fixed inset-0 z-[70] flex items-end md:items-center justify-end bg-black/60 backdrop-blur-sm" onClick={() => setShowMyApplications(false)}>
          <div
            className="relative w-full max-w-sm h-full md:h-auto md:max-h-[90dvh] bg-[#0d0d0d] border-l border-white/10 md:border md:rounded-2xl overflow-hidden shadow-[0_0_60px_rgba(147,51,234,0.2)] flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-purple-400" />
                <span className="font-semibold text-sm text-white">My Applications</span>
                {appliedTasksList.length > 0 && (
                  <span className="h-5 min-w-5 px-1 rounded-full bg-purple-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {appliedTasksList.length}
                  </span>
                )}
              </div>
              <button onClick={() => setShowMyApplications(false)} className="p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {appliedTasksList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="h-12 w-12 rounded-full bg-white/5 flex items-center justify-center mb-3">
                    <FileText className="h-5 w-5 text-white/20" />
                  </div>
                  <p className="text-sm font-medium text-white/40">No applications yet</p>
                  <p className="text-xs text-white/20 mt-1">Click "Start Task" on any task to apply</p>
                </div>
              ) : (
                appliedTasksList.map((task, i) => {
                  const st = task.appStatus ?? 'under_review';
                  const paid = task.paymentStatus === 'paid';
                  const canSubmitProof = (st === 'approved') && !task.proofSubmittedAt;
                  const statusLabel: Record<string,{label:string;cls:string}> = {
                    under_review:    { label: 'Under Review', cls: 'text-amber-400 bg-amber-500/10' },
                    approved:        { label: 'Approved',     cls: 'text-emerald-400 bg-emerald-500/10' },
                    proof_submitted: { label: 'Proof Sent',   cls: 'text-blue-400 bg-blue-500/10' },
                    rejected:        { label: 'Rejected',     cls: 'text-red-400 bg-red-500/10' },
                  };
                  const { label, cls } = statusLabel[st] ?? statusLabel.under_review;
                  return (
                    <div key={task.id} className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-2">
                      <div className="flex items-start gap-3">
                        <div className={`shrink-0 h-8 w-8 rounded-lg flex items-center justify-center ${
                          task.type === 'premium' ? 'bg-amber-500/20' :
                          task.type === 'featured' ? 'bg-purple-500/20' : 'bg-white/10'
                        }`}>
                          {getTaskIcon(task.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white truncate">{task.title}</p>
                          <p className="text-[10px] text-white/40 mt-0.5">{task.company}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="flex items-center gap-0.5 text-[10px] text-emerald-400 font-bold">
                              <IndianRupee className="h-2.5 w-2.5" />{task.reward}
                            </span>
                            <span className="h-1 w-1 rounded-full bg-white/20" />
                            <span className="text-[10px] text-white/40">{task.category}</span>
                          </div>
                        </div>
                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span className={`text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${cls}`}>{label}</span>
                          {paid && <span className="text-[9px] font-bold text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded">Paid ✓</span>}
                          {!paid && <span className="text-[9px] text-white/30">#{i + 1}</span>}
                        </div>
                      </div>
                      {/* Submit proof CTA — only when approved and no proof yet */}
                      {canSubmitProof && (
                        <button
                          onClick={() => { setProofTask(task); setProofText(''); setProofFile(null); }}
                          className="w-full text-[10px] font-semibold text-purple-300 bg-purple-500/10 border border-purple-500/20 rounded-lg py-1.5 hover:bg-purple-500/20 transition-colors"
                        >
                          📎 Submit Proof of Completion
                        </button>
                      )}
                      {task.proofSubmittedAt && (
                        <p className="text-[9px] text-white/30 text-center">Proof submitted · awaiting admin verification</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer */}
            {appliedTasksList.length > 0 && (
              <div className="shrink-0 p-3 border-t border-white/10">
                <Button
                  className="w-full h-9 text-xs gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  variant="ghost"
                  onClick={() => { setShowMyApplications(false); navigate('/messages'); }}
                >
                  <MessageSquarePlus className="h-3.5 w-3.5" /> View in Messages
                </Button>
              </div>
            )}
          </div>
        </div>
      )}


      {/* ── Proof of Work Modal ───────────────────────────────── */}
      {proofTask && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setProofTask(null)}>
          <div
            className="relative w-full max-w-[calc(100%-2rem)] md:max-w-md bg-[#0d0d0d] border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_60px_rgba(147,51,234,0.2)]"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <button onClick={() => setProofTask(null)} className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </button>
            <div className="relative z-10 p-6 space-y-4">
              <div className="text-center">
                <div className="mx-auto mb-3 h-12 w-12 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <Upload className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-base font-bold text-white mb-1">Submit Proof of Completion</h2>
                <p className="text-xs text-white/50 leading-relaxed">
                  For <span className="text-white/80 font-medium">{proofTask.title}</span> · ₹{proofTask.reward} reward
                </p>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/60">Description <span className="text-white/30">(what you did)</span></label>
                <textarea
                  className="w-full rounded-xl bg-white/5 border border-white/10 text-white text-xs px-3 py-2.5 resize-none min-h-[80px] focus:outline-none focus:border-purple-500/50 placeholder:text-white/20"
                  placeholder="Describe how you completed the task, include any relevant links or details…"
                  value={proofText}
                  onChange={e => setProofText(e.target.value)}
                />
              </div>

              {/* File upload */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-white/60">Attachment <span className="text-white/30">(screenshot / PDF, max 5 MB)</span></label>
                <label className="flex items-center gap-3 w-full rounded-xl bg-white/5 border border-dashed border-white/10 px-4 py-3 cursor-pointer hover:bg-white/8 transition-colors">
                  <Paperclip className="h-4 w-4 text-white/40 shrink-0" />
                  <span className="text-xs text-white/40 truncate flex-1">
                    {proofFile ? proofFile.name : 'Click to attach a file'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*,application/pdf"
                    onChange={e => setProofFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-1">
                <Button
                  variant="ghost"
                  className="flex-1 h-9 text-xs border border-white/10 text-white/50 hover:bg-white/5"
                  onClick={() => setProofTask(null)}
                  disabled={proofSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  className="flex-1 h-9 text-xs bg-purple-600 hover:bg-purple-500 text-white gap-1.5"
                  onClick={handleSubmitProof}
                  disabled={proofSubmitting || (!proofText.trim() && !proofFile)}
                >
                  {proofSubmitting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
                  {proofSubmitting ? 'Submitting…' : 'Submit Proof'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* ── Upgrade Modal ─────────────────────────────────────── */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setShowUpgradeModal(false)}>
          <div
            className="relative w-full max-w-[calc(100%-2rem)] md:max-w-md bg-[#0d0d0d] border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_60px_rgba(147,51,234,0.2)]"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <button onClick={() => setShowUpgradeModal(false)} className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </button>
            <div className="relative z-10 p-6 text-center">
              <div className="mx-auto mb-4 h-14 w-14 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/30">
                <Lock className="h-6 w-6 text-white" />
              </div>
              <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 mb-3 text-[10px] font-bold uppercase tracking-wider">Pro Members Only</Badge>
              <h2 className="text-lg font-bold text-white mb-1">Unlock Live Marketplace Tasks</h2>
              <p className="text-sm text-white/50 mb-5 leading-relaxed">Upgrade your plan to start applying for tasks, earn rewards, and access exclusive high-paying projects.</p>
              <div className="space-y-2 mb-6 text-left">
                {[
                  { icon: <Zap className="h-3.5 w-3.5 text-amber-400" />, text: 'Apply to unlimited tasks instantly' },
                  { icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />, text: 'Priority access to premium tasks' },
                  { icon: <Rocket className="h-3.5 w-3.5 text-purple-400" />, text: 'Earn rewards directly to your wallet' },
                ].map((b, i) => (
                  <div key={i} className="flex items-center gap-2.5 bg-white/5 rounded-lg px-3 py-2">
                    {b.icon}<span className="text-xs text-white/70">{b.text}</span>
                  </div>
                ))}
              </div>
              <Button className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold gap-2 shadow-lg shadow-purple-500/20" onClick={() => { setShowUpgradeModal(false); navigate('/pricing'); }}>
                <Crown className="h-4 w-4" /> Upgrade Now
              </Button>
              <button className="mt-3 text-xs text-white/30 hover:text-white/50 transition-colors" onClick={() => setShowUpgradeModal(false)}>Maybe later</button>
            </div>
          </div>
        </div>
      )}
      
      {/* Disclaimer Banner Removed */}

      {/* Sticky Header */}
      <div className="sticky top-0 z-40 bg-[#050505]/80 backdrop-blur-xl border-b border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.5)] transition-all">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform">
                <Zap className="h-4 w-4 text-white fill-white" />
              </div>
              <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">Live Market<span className="text-purple-400">.</span></span>
            </Link>
          </div>
          
          <div className="hidden md:flex flex-1 max-w-md mx-6 relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40 group-focus-within:text-purple-400 transition-colors" />
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks, categories..." 
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 pl-9 rounded-full focus-visible:ring-1 focus-visible:ring-purple-500 focus-visible:border-purple-500/50 transition-all h-9"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
              <Wallet className="h-3.5 w-3.5 text-purple-400" />
              <span className="text-sm font-semibold text-white">₹{walletBalance}</span>
            </div>
            {/* My Applications badge button */}
            <button
              onClick={() => setShowMyApplications(true)}
              className="relative flex items-center gap-1.5 h-8 px-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white/70 hover:text-white"
              title="My Applications"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden sm:block text-xs font-medium">Applications</span>
              {appliedTasksList.length > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-0.5 rounded-full bg-purple-600 text-white text-[9px] font-bold flex items-center justify-center border border-[#050505]">
                  {appliedTasksList.length}
                </span>
              )}
            </button>
            <Link to="/messages" className="rounded-full relative text-white/70 hover:text-white hover:bg-white/10 p-2">
              <MessageSquarePlus className="h-5 w-5" />
            </Link>

            {/* ── Notification Bell + Dropdown ─────────────────────────── */}
            <div className="relative" ref={notifPanelRef}>
              <button
                onClick={() => {
                  setShowNotifPanel(v => !v);
                  if (!showNotifPanel) markAllRead();
                }}
                className="rounded-full relative text-white/70 hover:text-white hover:bg-white/10 p-2 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {hasNewNotification && (
                  <span className="absolute top-1 right-1 flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 border border-[#050505]" />
                  </span>
                )}
              </button>

              {/* Dropdown panel */}
              {showNotifPanel && (
                <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl border border-white/10 bg-[#0f0f1a] shadow-2xl shadow-black/60 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* Panel header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-purple-400" />
                      <span className="text-sm font-semibold text-white">Notifications</span>
                      {notifications.length > 0 && (
                        <span className="inline-flex items-center justify-center h-5 min-w-5 px-1 rounded-full bg-purple-600 text-[10px] font-bold text-white">
                          {notifications.length}
                        </span>
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={clearAll}
                        className="text-[11px] text-white/40 hover:text-white/70 transition-colors flex items-center gap-1"
                      >
                        <CheckCheck className="h-3 w-3" /> Clear all
                      </button>
                    )}
                  </div>

                  {/* Alerts list */}
                  <div className="max-h-96 overflow-y-auto divide-y divide-white/5">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 gap-3 text-white/30">
                        <BellOff className="h-8 w-8" />
                        <span className="text-sm">No notifications yet</span>
                      </div>
                    ) : (
                      notifications.map(n => {
                        const iconMap: Record<NotifKind, React.ReactNode> = {
                          new_task:             <Zap className="h-4 w-4 text-amber-400 shrink-0" />,
                          application_accepted: <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
                          application_received: <Briefcase className="h-4 w-4 text-purple-400 shrink-0" />,
                        };
                        const bgMap: Record<NotifKind, string> = {
                          new_task:             'bg-amber-500/10 border-amber-500/20',
                          application_accepted: 'bg-emerald-500/10 border-emerald-500/20',
                          application_received: 'bg-purple-500/10 border-purple-500/20',
                        };
                        const ago = (() => {
                          const secs = Math.floor((Date.now() - n.at.getTime()) / 1000);
                          if (secs < 60) return 'just now';
                          if (secs < 3600) return `${Math.floor(secs / 60)}m ago`;
                          return `${Math.floor(secs / 3600)}h ago`;
                        })();
                        return (
                          <div
                            key={n.id}
                            className={`relative flex gap-3 px-4 py-3 border-l-2 ${bgMap[n.kind]} transition-colors hover:brightness-110`}
                          >
                            <div className="mt-0.5">{iconMap[n.kind]}</div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-white leading-snug">{n.title}</p>
                              <p className="text-[11px] text-white/50 mt-0.5 leading-snug">{n.body}</p>
                              <span className="text-[10px] text-white/30 mt-1 block">{ago}</span>
                            </div>
                            <button
                              onClick={() => dismissNotif(n.id)}
                              className="shrink-0 mt-0.5 text-white/20 hover:text-white/60 transition-colors"
                              aria-label="Dismiss"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Footer */}
                  {notifications.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-white/10 flex justify-center">
                      <Link
                        to="/notification-preferences"
                        onClick={() => setShowNotifPanel(false)}
                        className="text-[11px] text-purple-400 hover:text-purple-300 transition-colors"
                      >
                        Manage notification preferences →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
            <Link to="/profile" className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 p-[2px]">
              <div className="h-full w-full rounded-full bg-[#050505] flex items-center justify-center overflow-hidden">
                <img src={profile?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=transparent`} alt="avatar" className="h-full w-full object-cover" />
              </div>
            </Link>
          </div>
        </div>
        
        {/* Categories Bar */}
        <div className="max-w-7xl mx-auto px-4 py-2 overflow-x-auto no-scrollbar flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => {}} className="shrink-0 rounded-full h-7 px-3 bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 gap-1.5 text-xs font-medium">
            <SlidersHorizontal className="h-3 w-3" /> Filters
          </Button>
          <div className="w-px h-4 bg-white/10 mx-1 shrink-0" />
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-1 text-xs font-medium transition-all ${
                activeCategory === cat 
                  ? 'bg-purple-600 text-white shadow-[0_0_12px_rgba(147,51,234,0.4)]' 
                  : 'bg-white/5 text-white/60 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main Feed Column */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Live Stats Strip */}
            <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-2xl p-4 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1/3 h-[1px] bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-pulse" />
              
              <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-2 shrink-0">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
                  </span>
                  <div className="flex flex-col">
                    <span className="text-xs text-white/50 font-medium">Live Users</span>
                    <span className="text-sm font-bold text-white tabular-nums">{activeUsers.toLocaleString()}</span>
                  </div>
                </div>
                <div className="w-px h-8 bg-white/10 shrink-0" />
                <div className="flex items-center gap-2 shrink-0">
                  <div className="h-8 w-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Activity className="h-4 w-4 text-purple-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-white/50 font-medium">Tasks Done Today</span>
                    <span className="text-sm font-bold text-white tabular-nums">{tasksCompletedToday.toLocaleString()}</span>
                  </div>
                </div>
                <div className="w-px h-8 bg-white/10 shrink-0" />
                <div className="flex items-center gap-2 shrink-0">
                  <div className="h-8 w-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <Clock className="h-4 w-4 text-amber-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-white/50 font-medium">Last Update</span>
                    <span className="text-sm font-bold text-white">Just now</span>
                  </div>
                </div>
              </div>
            </div>

            {/* AI Recommended Horizontal Scroller */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-4 w-4 text-purple-400" />
                <h2 className="text-sm font-bold uppercase tracking-wider text-white/90">AI Recommended</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                {tasks.slice(0,4).map((task, i) => (
                  <div key={`rec-${i}`} className="shrink-0 w-[260px] bg-gradient-to-br from-purple-900/40 to-[#050505] border border-purple-500/20 rounded-2xl p-4 relative overflow-hidden group hover:border-purple-500/50 transition-all cursor-pointer">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-purple-500/20 transition-all" />
                    <Badge variant="outline" className="bg-purple-500/20 text-purple-300 border-purple-500/30 mb-2 font-medium text-[10px] px-2 py-0">98% Match</Badge>
                    <h3 className="font-semibold text-sm line-clamp-1 mb-1 text-white">{task.title}</h3>
                    <p className="text-xs text-white/60 mb-3 line-clamp-1">{task.company}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-emerald-400 flex items-center gap-0.5">
                        <IndianRupee className="h-3 w-3" />{task.reward}
                      </span>
                      <span className="text-xs text-white/40 flex items-center gap-1">
                        <Clock className="h-3 w-3" />{task.time}m
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Main Feed */}
            <div className="space-y-4 relative">
              <div className="flex items-center justify-between pb-2 border-b border-white/10 sticky top-28 bg-[#050505]/95 backdrop-blur-sm z-30 pt-2">
                <h2 className="font-bold text-lg text-white">Live Feed</h2>
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                  <span className="text-xs font-medium text-white/60">Live Updates</span>
                </div>
              </div>

              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="rounded-2xl border border-white/5 bg-white/5 p-4 animate-pulse">
                    <div className="flex justify-between mb-3">
                      <div className="h-4 w-24 bg-white/10 rounded" />
                      <div className="h-4 w-16 bg-white/10 rounded" />
                    </div>
                    <div className="h-5 w-3/4 bg-white/10 rounded mb-2" />
                    <div className="h-3 w-1/2 bg-white/10 rounded mb-4" />
                    <div className="flex justify-between">
                      <div className="h-6 w-20 bg-white/10 rounded" />
                      <div className="h-6 w-24 bg-white/10 rounded" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="space-y-3">
                  {tasks.filter(t =>
                    (activeCategory === 'All' || t.category === activeCategory) &&
                    !appliedTaskIds.has(t.id)
                  ).map((task) => (
                    <div 
                      key={task.id} 
                      className={`group relative rounded-2xl border p-4 transition-all duration-300 backdrop-blur-sm cursor-pointer overflow-hidden ${getCardStyle(task.type)}`}
                    >
                      {/* Highlight gradients for premium/featured */}
                      {task.type === 'premium' && <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-10 -mt-10" />}
                      {task.type === 'featured' && <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10" />}
                      
                      <div className="relative z-10">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="bg-black/50 border-white/10 text-white/70 font-medium text-[10px] px-2 py-0 backdrop-blur-md">
                              {task.category}
                            </Badge>
                            <Badge variant="outline" className={`bg-black/50 border-white/10 font-medium text-[10px] px-2 py-0 backdrop-blur-md flex items-center gap-1 ${
                              task.type === 'premium' ? 'text-amber-400 border-amber-500/30' : 
                              task.type === 'featured' ? 'text-purple-400 border-purple-500/30' : 
                              task.type === 'trending' ? 'text-orange-400 border-orange-500/30' : 
                              'text-white/60'
                            }`}>
                              {getTaskIcon(task.type)}
                              <span className="capitalize">{task.type}</span>
                            </Badge>
                            {task.isNew && (
                              <Badge variant="default" className="bg-red-500 hover:bg-red-600 text-white font-bold text-[9px] px-1.5 py-0 uppercase animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                                New
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex flex-col items-end gap-1">
                            {task.updatedJustNow && (
                              <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider animate-pulse bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                Updated
                              </span>
                            )}
                            <span className="text-[10px] text-white/40 font-medium">Expires in {task.expiresInMins}m</span>
                          </div>
                        </div>

                        <div className="flex justify-between items-start gap-4 mb-3 mt-1">
                          <div>
                            <h3 className="font-bold text-white text-[15px] leading-tight line-clamp-2 group-hover:text-purple-300 transition-colors">
                              {task.title}
                            </h3>
                            <p className="text-[11px] text-white/50 mt-1 flex items-center gap-1">
                              <Building2 className="h-3 w-3" /> {task.company}
                            </p>
                          </div>
                          <div className="flex flex-col items-end shrink-0">
                            <span className="font-extrabold text-emerald-400 text-lg flex items-center tracking-tight">
                              <IndianRupee className="h-4 w-4" />{task.reward}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/10">
                          <div className="flex items-center gap-3 text-xs text-white/60">
                            <span className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-white/40" /> 
                              {task.time} min
                            </span>
                            <div className="h-3 w-px bg-white/10" />
                            <span className="flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-white/40" />
                              <span className={task.spots_filled >= task.spots_total - 2 ? "text-amber-400 font-medium" : ""}>
                                {task.spots_total - task.spots_filled} spots left
                              </span>
                            </span>
                          </div>
                          
                          <Button size="sm" onClick={() => handleClaimTask(task)} className={`h-7 text-[11px] font-semibold rounded-full px-3 transition-all shadow-lg ${
                            appliedTaskIds.has(task.id) ? 'bg-emerald-600 text-white cursor-default' :
                            task.type === 'premium' ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/20' : 
                            'bg-white text-black hover:bg-white/90 hover:scale-105 shadow-white/10'
                          }`} disabled={appliedTaskIds.has(task.id)}>
                            {appliedTaskIds.has(task.id) ? <><CheckCircle className="h-3 w-3 mr-1" />Applied</> : 'Start Task'}
                          </Button>
                        </div>
                        
                        {/* Progress bar overlay if almost full */}
                        {task.spots_filled > 0 && (
                          <div className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-transparent via-white/20 to-transparent w-full">
                            <div 
                              className={`h-full ${task.spots_filled >= task.spots_total - 2 ? 'bg-amber-500' : 'bg-purple-500'}`} 
                              style={{ width: `${(task.spots_filled / task.spots_total) * 100}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {/* Load More trigger element */}
                  <div ref={loadMoreRef} className="py-8 flex justify-center">
                    {loadingMore ? (
                      <div className="flex items-center gap-2 text-purple-400 text-sm font-medium">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading more tasks...
                      </div>
                    ) : (
                      <div className="text-white/30 text-xs">Scroll for more</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Gamification / Daily Goal */}
            <div className="bg-gradient-to-br from-purple-900/20 to-indigo-900/20 border border-purple-500/20 rounded-3xl p-5 relative overflow-hidden backdrop-blur-md">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl -mr-10 -mt-10" />
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <div className="flex items-center gap-2 text-white">
                  <Target className="h-5 w-5 text-purple-400" />
                  <span className="font-bold text-sm uppercase tracking-wide">Daily Goal</span>
                </div>
                <Badge variant="outline" className="bg-white/10 border-white/20 text-white font-mono">
                  {Math.round((dailyGoal.current / dailyGoal.target) * 100)}%
                </Badge>
              </div>
              
              <div className="relative z-10 mb-4">
                <div className="flex justify-between text-xs text-white/70 mb-2 font-medium">
                  <span>₹{dailyGoal.current} earned</span>
                  <span>₹{dailyGoal.target} target</span>
                </div>
                <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/10 relative">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 relative"
                    style={{ width: `${(dailyGoal.current / dailyGoal.target) * 100}%` }}
                  >
                    <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_ease-in-out_infinite]" />
                  </div>
                </div>
              </div>
              
              <div className="bg-black/40 border border-white/5 rounded-xl p-3 flex items-center gap-3 relative z-10">
                <div className="h-10 w-10 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0 border border-amber-500/30">
                  <Trophy className="h-5 w-5 text-amber-400" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-white/70 font-medium">Complete daily goal to unlock</p>
                  <p className="text-sm font-bold text-amber-400">+10% Bonus Multiplier</p>
                </div>
              </div>
            </div>

            {/* Premium Banner */}
            <div className="bg-gradient-to-br from-amber-600/20 via-[#050505] to-amber-900/20 border border-amber-500/30 rounded-3xl p-5 relative overflow-hidden backdrop-blur-md group cursor-pointer hover:border-amber-400/50 transition-colors">
              <div className="absolute -right-4 -top-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Crown className="h-32 w-32 text-amber-500" />
              </div>
              
              <Badge className="bg-amber-500 text-black font-extrabold uppercase tracking-wider text-[9px] mb-3 px-2 py-0.5 border-none shadow-[0_0_10px_rgba(245,158,11,0.5)]">
                PRO Member
              </Badge>
              
              <h3 className="font-bold text-xl text-white mb-2 text-balance leading-tight">
                Unlock Premium <br/><span className="text-amber-400">High-Paying</span> Tasks
              </h3>
              <p className="text-xs text-white/60 mb-5 leading-relaxed">
                Pro members get 30-minute early access to tasks paying ₹500+ and exclusive high-tier projects.
              </p>
              
              <Button onClick={() => {}} className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold shadow-[0_0_20px_rgba(245,158,11,0.3)]">
                Upgrade Now <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            {/* Achievement Badges */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-md">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <Star className="h-4 w-4 text-emerald-400" />
                  Your Badges
                </h3>
                <span className="text-xs text-purple-400 font-medium cursor-pointer hover:text-purple-300">View All</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { name: 'Fast Finger', icon: <Zap className="h-5 w-5 text-amber-400" />, color: 'bg-amber-500/10 border-amber-500/20' },
                  { name: 'Top 10%', icon: <TrendingUp className="h-5 w-5 text-emerald-400" />, color: 'bg-emerald-500/10 border-emerald-500/20' },
                  { name: 'Flawless', icon: <CheckCircle className="h-5 w-5 text-blue-400" />, color: 'bg-blue-500/10 border-blue-500/20' },
                ].map((badge, i) => (
                  <div key={i} className={`flex flex-col items-center justify-center p-3 rounded-2xl border ${badge.color} text-center gap-2 opacity-100 hover:-translate-y-1 transition-transform cursor-default`}>
                    {badge.icon}
                    <span className="text-[10px] font-bold text-white/80 leading-tight">{badge.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Referral / Social */}
            <div className="bg-[#111] border border-white/10 rounded-3xl p-5 backdrop-blur-md overflow-hidden relative">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
              <div className="relative z-10 flex gap-4 items-center">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shrink-0 shadow-lg shadow-pink-500/20">
                  <Gift className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">Refer & Earn ₹100</h3>
                  <p className="text-[11px] text-white/60 mt-0.5 mb-2">Get ₹100 when a friend completes their first task.</p>
                  <Button size="sm" variant="outline" onClick={() => {}} className="h-7 text-xs px-3 rounded-full bg-white/5 border-white/20 hover:bg-white/10 gap-1.5">
                    <Share2 className="h-3 w-3" /> Share Link
                  </Button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      
      {/* Floating AI Assistant */}
      <button className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 shadow-[0_0_30px_rgba(147,51,234,0.4)] flex items-center justify-center z-50 hover:scale-110 transition-transform group border border-white/20">
        <div className="absolute inset-0 rounded-full bg-white/20 animate-ping opacity-0 group-hover:opacity-100 duration-1000" />
        <MessageSquarePlus className="h-6 w-6 text-white" />
      </button>

    </div>
  );
}

