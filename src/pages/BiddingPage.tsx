import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Gavel, Trophy, Clock, IndianRupee, ChevronRight, X, Loader2,
  Send, TrendingUp, Flame, Star, Zap, RefreshCw, ArrowUpRight,
  CheckCircle, XCircle, Timer, Users, Target, Calendar, Tag,
  MessageCircle, Search, AlertTriangle, Award,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel, timeAgo } from '@/lib/timeAgo';
import { getMyBids, withdrawBid, getFreelanceProjects, submitBid, getOrCreateConversation, awardProject, getMyOpenProjectsWithBids } from '@/lib/api';
import type { FreelanceBid, FreelanceProject } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { useCountUp } from '@/hooks/useCountUp';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useSubscription } from '@/hooks/useSubscription';
import HireIn5Minutes from '@/components/HireIn5Minutes';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import JobStarterKitCard from '@/components/JobStarterKitCard';

// ── Helpers ──────────────────────────────────────────────────────────────────

function deadline(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}

// ── Live countdown (seconds precision) ───────────────────────────────────────
function useCountdown(expiresAt: string | null | undefined) {
  const calc = () => expiresAt ? Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)) : null;
  const [secs, setSecs] = useState<number | null>(calc);
  useEffect(() => {
    if (!expiresAt) return;
    setSecs(calc());
    const id = setInterval(() => setSecs(calc()), 1000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);
  return secs;
}

function CountdownBadge({ expiresAt }: { expiresAt: string | null | undefined }) {
  const secs = useCountdown(expiresAt);
  if (secs === null) return null;
  if (secs <= 0) return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted border border-border text-muted-foreground">
      <Timer className="h-3 w-3" /> Expired
    </span>
  );
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  const isUrgent = secs <= 300; // last 5 min
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
      isUrgent ? 'bg-destructive/15 border-destructive/40 text-destructive/80 animate-pulse' : 'bg-warning/10 border-warning/30 text-warning'
    }`}>
      <Timer className="h-3 w-3 shrink-0" />
      {isUrgent ? `${m}:${String(s).padStart(2, '0')} left!` : `${Math.floor(m / 60)}h ${m % 60}m left`}
    </span>
  );
}

// ── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: FreelanceBid['status'] }) {
  if (status === 'awarded') return (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-warning/20 border border-warning/40 text-warning/80">
      <Trophy className="h-3 w-3" /> Won
    </span>
  );
  if (status === 'rejected') return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-muted border border-border text-muted-foreground">
      <XCircle className="h-3 w-3" /> Not Selected
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-primary/15 border border-primary/30 text-primary">
      <Clock className="h-3 w-3" /> Pending
    </span>
  );
}

// ── Animated stat cell ───────────────────────────────────────────────────────

function AnimatedStatCell({ icon, label, rawValue, loading, display, sub, accent }: {
  icon: React.ReactNode;
  label: string;
  rawValue: number;
  loading: boolean;
  display: (n: number) => string;
  sub?: string;
  accent: string;
}) {
  const { ref, value: animated } = useCountUp(rawValue, 1_100, !loading);
  return (
    <div ref={r => { ref.current = r; }} className={`rounded-xl border p-4 ${accent} shadow-[var(--shadow-card)]`}>
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
        {icon} {label}
      </div>
      <p className="text-2xl font-extrabold tabular-nums leading-none">
        {loading ? '—' : display(animated)}
      </p>
      {sub && <p className="text-[10px] text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

// ── Bid row card ─────────────────────────────────────────────────────────────

function BidRow({ bid, onWithdraw, withdrawing, formatAmount }: {
  bid: FreelanceBid;
  onWithdraw: (bid: FreelanceBid) => void;
  withdrawing: string | null;
  formatAmount: (n: number) => string;
}) {
  const navigate = useNavigate();
  const project = bid.freelance_projects;
  const accentRail = bid.status === 'awarded' ? 'bg-warning' : bid.status === 'rejected' ? 'bg-border' : 'bg-primary';
  const cardBorder = bid.status === 'awarded' ? 'border-warning/30' : 'border-border hover:border-primary/40';

  const handleChat = async () => {
    if (!project?.client_id) return;
    try {
      const convId = await getOrCreateConversation(project.client_id);
      navigate(`/messages/${convId}`);
    } catch {
      toast.error('Could not open chat');
    }
  };

  return (
    <Card className={`relative overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-hover)] ${cardBorder}`}>
      {/* Left accent rail */}
      <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${accentRail}`} />

      <CardContent className="pl-5 pr-4 py-4">
        <div className="flex flex-col md:flex-row md:items-start gap-4">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-3">
            {/* Row 1: badges */}
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={bid.status} />
              {project?.category && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border bg-muted/50 text-muted-foreground">
                  {project.category}
                </span>
              )}
              <span className="text-[10px] text-muted-foreground/60 flex items-center gap-1">
                <Timer className="h-3 w-3" /> {jobAgeLabel(bid.created_at)}
              </span>
            </div>

            {/* Row 2: title */}
            <Link to={`/freelance/${bid.project_id}`}
              className="font-bold text-sm leading-snug hover:text-primary transition-colors line-clamp-2 text-balance block">
              {project?.title || 'Freelance Project'}
            </Link>

            {/* Row 3: meta */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 font-semibold text-foreground">
                <IndianRupee className="h-3 w-3 text-warning shrink-0" />
                {formatAmount(bid.proposed_price)} (my bid)
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3 shrink-0" /> {bid.delivery_days}d delivery
              </span>
              {project && (
                <span className="flex items-center gap-1">
                  Budget: {formatAmount(project.budget_min ?? 0)} – {formatAmount(project.budget_max ?? 0)}
                </span>
              )}
            </div>

            {/* Row 4: cover message */}
            {bid.cover_message && (
              <p className="text-[11px] text-muted-foreground line-clamp-1 bg-muted/30 rounded-lg border border-border/60 px-3 py-1.5 italic">
                "{bid.cover_message}"
              </p>
            )}

            {/* Row 5: awarded → chat CTA banner */}
            {bid.status === 'awarded' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 rounded-xl border border-warning/30 bg-warning/8 px-3 py-2.5">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Trophy className="h-4 w-4 text-warning shrink-0" />
                  <span className="text-xs font-semibold text-warning/80">You won! Connect with the client to get started.</span>
                </div>
                <Button size="sm" className="gap-1.5 h-7 text-xs shrink-0 bg-warning hover:bg-warning/80 text-black font-bold" onClick={handleChat}>
                  <MessageCircle className="h-3.5 w-3.5" /> Open Chat
                </Button>
              </div>
            )}

            {/* Row 5: rejected → browse next job banner */}
            {bid.status === 'rejected' && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 rounded-xl border border-border bg-muted/20 px-3 py-2.5">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                  <span className="text-xs text-muted-foreground">Don't stop — new projects are waiting for you.</span>
                </div>
                <Link to="/freelance" className="shrink-0">
                  <Button size="sm" variant="outline" className="gap-1.5 h-7 text-xs">
                    <Zap className="h-3.5 w-3.5" /> Browse Next Job
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0 md:self-start md:pt-0.5">
            <Link to={`/freelance/${bid.project_id}`}>
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
                <ArrowUpRight className="h-3 w-3" /> View
              </Button>
            </Link>
            {bid.status === 'pending' && project?.status === 'open' && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm"
                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    disabled={withdrawing === bid.id} title="Withdraw bid">
                    {withdrawing === bid.id
                      ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      : <X className="h-3.5 w-3.5" />}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Withdraw your bid?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently remove your bid on <strong>{project?.title || 'this project'}</strong>. You can submit a new bid later if slots are still open.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      onClick={() => onWithdraw(bid)}>
                      Yes, Withdraw
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Project opportunity card ──────────────────────────────────────────────────

function ProjectCard({ project, formatAmount, isNew = false, onInstantBid }: {
  project: FreelanceProject;
  formatAmount: (n: number) => string;
  isNew?: boolean;
  onInstantBid: (project: FreelanceProject) => void;
}) {
  const bids    = project.bid_count ?? 0;
  const isLow   = bids < 8;
  const isMed   = bids >= 8 && bids < 18;
  const isHigh  = bids >= 18;
  const barPct  = Math.min(100, Math.round((bids / 35) * 100));

  // Client-side expiry check + imminent flag
  const msLeft   = project.expires_at ? new Date(project.expires_at).getTime() - Date.now() : Infinity;
  const isExpired  = msLeft <= 0;
  const isImminent = msLeft > 0 && msLeft < 10 * 60_000;

  // Simulated viewers: seed from bid_count for stability
  const viewerBase = Math.max(2, Math.min(10, Math.round(bids * 0.5 + 2)));
  const [viewers] = useState(() => viewerBase + Math.floor(Math.random() * 4));

  const comp = isLow
    ? { bar: 'bg-success',   text: 'text-success',   label: 'Great odds',   tip: `${bids} bids`, rail: 'bg-success',   border: 'border-success/30 hover:border-success/50' }
    : isMed
    ? { bar: 'bg-warning',   text: 'text-warning',   label: 'Competitive',  tip: `${bids} bids`, rail: 'bg-warning',   border: 'border-warning/30 hover:border-warning/50' }
    : { bar: 'bg-rose-500',  text: 'text-rose-500',  label: 'High demand',  tip: `${bids} bids`, rail: 'bg-rose-500',  border: 'border-rose-500/30 hover:border-primary/40' };

  if (isExpired) return null;

  return (
    <div className="group block h-full">
      <Card className={`relative h-full flex flex-col overflow-hidden border transition-all duration-200 hover:shadow-[var(--shadow-hover)] hover:-translate-y-0.5 ${
        isImminent ? 'border-destructive/60 bid-card-critical' : comp.border
      }`}>
        {/* Left accent rail */}
        <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-xl ${comp.rail}`} />

        {/* NEW badge */}
        {isNew && (
          <span className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary text-primary-foreground animate-pulse shadow-[0_0_8px_rgba(124,58,237,0.6)]">
            <Zap className="h-3 w-3" /> New
          </span>
        )}

        <CardContent className="pl-5 pr-4 py-4 flex flex-col gap-3 flex-1">
          {/* Row 1: category + competition badge + countdown */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {project.category && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full border border-border bg-muted/50 text-muted-foreground shrink-0">
                  {project.category}
                </span>
              )}
              <CountdownBadge expiresAt={project.expires_at} />
            </div>
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${comp.text} shrink-0`}>
              <Users className="h-3 w-3 shrink-0" /> {comp.tip}
            </span>
          </div>

          {/* Row 2: title — links to detail */}
          <Link to={`/freelance/${project.id}`}>
            <h3 className="font-bold text-sm leading-snug line-clamp-2 text-balance hover:text-primary transition-colors">
              {project.title}
            </h3>
          </Link>

          {/* Row 3: skills */}
          {project.required_skills && project.required_skills.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {project.required_skills.slice(0, 3).map(s => (
                <span key={s} className="text-[10px] px-2 py-0.5 rounded-full border border-border/80 bg-muted/50 text-muted-foreground">{s}</span>
              ))}
              {project.required_skills.length > 3 && (
                <span className="text-[10px] text-muted-foreground/60 self-center">+{project.required_skills.length - 3}</span>
              )}
            </div>
          )}

          <div className="flex-1" />

          {/* Row 4: footer — budget + competition bar */}
          <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground mb-0.5">Budget</p>
                <p className="text-sm font-extrabold tabular-nums leading-none">
                  {formatAmount(project.budget_min)}
                  <span className="text-muted-foreground font-normal mx-1">–</span>
                  {formatAmount(project.budget_max)}
                </p>
              </div>
              <span className="flex items-center gap-1 text-[10px] text-muted-foreground shrink-0">
                <Users className="h-3 w-3 text-accent" />
                {viewers} viewing
              </span>
            </div>
            {/* Competition bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px]">
                <span className={`font-bold ${comp.text}`}>{comp.label}</span>
                <span className="text-muted-foreground/70">{barPct}% filled</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
                <div className={`h-full rounded-full transition-all duration-700 ${comp.bar}`} style={{ width: `${barPct}%` }} />
              </div>
            </div>
          </div>

          {/* CTA — Instant Bid */}
          <Button
            size="sm"
            className="w-full gap-1.5 h-9 text-xs font-semibold"
            onClick={e => { e.preventDefault(); onInstantBid(project); }}
          >
            <Zap className="h-3.5 w-3.5" /> Instant Bid
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function BiddingPage() {
  const { profile, loading: authLoading } = useAuth();
  const { formatAmount } = useCurrency();
  const subStatus = useSubscription();
  const navigate = useNavigate();
  useNow(120_000);

  const [allBids, setAllBids] = useState<FreelanceBid[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'awarded' | 'rejected'>('all');
  const [projects, setProjects] = useState<FreelanceProject[]>([]);
  const [newProjectIds, setNewProjectIds] = useState<Set<string>>(new Set());
  const [bidsLoading, setBidsLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Instant bid state
  const [instantBidProject, setInstantBidProject] = useState<FreelanceProject | null>(null);
  const [instantBidding, setInstantBidding] = useState(false);

  // Employer quick-award state
  type OpenProjectWithBids = FreelanceProject & { pending_bids: FreelanceBid[] };
  const [employerProjects, setEmployerProjects] = useState<OpenProjectWithBids[]>([]);
  const [employerLoading, setEmployerLoading] = useState(false);
  const [awardTarget, setAwardTarget] = useState<{ project: OpenProjectWithBids; bid: FreelanceBid } | null>(null);
  const [awarding, setAwarding] = useState(false);

  // Stable ref to current project IDs — used to diff after silent refresh
  const projectIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    projectIdsRef.current = new Set(projects.map(p => p.id));
  }, [projects]);

  const loadBids = useCallback(async (silent = false) => {
    if (!silent) setBidsLoading(true);
    try {
      const data = await getMyBids();
      setAllBids(data);
    } catch {
      toast.error('Failed to load your bids');
    } finally {
      setBidsLoading(false);
      setRefreshing(false);
    }
  }, []);

  const loadProjects = useCallback(async (silent = false) => {
    if (!silent) setProjectsLoading(true);
    try {
      const { projects: data } = await getFreelanceProjects({ page: 1, sortBy: 'newest' });
      const sliced = data.slice(0, 12);
      if (silent) {
        // Detect brand-new IDs that weren't in the previous render
        const freshIds = sliced
          .map(p => p.id)
          .filter(id => !projectIdsRef.current.has(id));
        if (freshIds.length > 0) {
          setNewProjectIds(new Set(freshIds));
          // Auto-clear "New" badges after 60 seconds
          setTimeout(() => setNewProjectIds(new Set()), 60_000);
        }
      }
      setProjects(sliced);
    } catch {
      // silent
    } finally {
      if (!silent) setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!profile) return;
    if (profile.role === 'employer') {
      // Employer view: load their open projects with pending bids
      setEmployerLoading(true);
      getMyOpenProjectsWithBids()
        .then(data => setEmployerProjects(data as (FreelanceProject & { pending_bids: FreelanceBid[] })[]))
        .catch(() => {/* silent */})
        .finally(() => setEmployerLoading(false));
      return;
    }
    if (profile.role !== 'job_seeker') {
      navigate('/freelance');
      return;
    }
    loadBids();
    loadProjects();
  }, [authLoading, profile, navigate, loadBids, loadProjects]);

  // Keep stable refs so the auto-refresh interval never captures stale callbacks
  const loadBidsRef = useRef(loadBids);
  useEffect(() => { loadBidsRef.current = loadBids; }, [loadBids]);
  const loadProjectsRef = useRef(loadProjects);
  useEffect(() => { loadProjectsRef.current = loadProjects; }, [loadProjects]);

  // Auto-refresh every 5 minutes — fully silent, no loading spinners
  useEffect(() => {
    const id = setInterval(() => {
      loadBidsRef.current(true);
      loadProjectsRef.current(true);
    }, 5 * 60_000);
    return () => clearInterval(id);
  }, []);

  const handleWithdraw = async (bid: FreelanceBid) => {    setWithdrawing(bid.id);
    try {
      await withdrawBid(bid.id);
      setAllBids(prev => prev.filter((b: FreelanceBid) => b.id !== bid.id));
      toast.success('Bid withdrawn successfully');
    } catch {
      toast.error('Failed to withdraw bid');
    } finally {
      setWithdrawing(null);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadBids(true);
  };

  // Instant bid — uses budget midpoint as price, 7-day delivery, auto message
  const handleInstantBid = async () => {
    if (!instantBidProject) return;
    setInstantBidding(true);
    const midPrice = Math.round((instantBidProject.budget_min + instantBidProject.budget_max) / 2);
    try {
      await submitBid({
        project_id: instantBidProject.id,
        proposed_price: midPrice,
        delivery_days: 7,
        cover_message: `I'm interested in your project "${instantBidProject.title}" and can deliver quality work within the budget.`,
      });
      toast.success('Bid placed instantly! 🎉');
      setInstantBidProject(null);
      loadProjects(true);
      loadBids(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('duplicate') || msg.includes('23505') || msg.includes('unique')) {
        toast.error('You already bid on this project');
      } else if (msg.includes('RATE_LIMIT')) {
        toast.error('Monthly bid limit reached — upgrade your plan');
      } else {
        toast.error('Failed to place bid');
      }
    } finally {
      setInstantBidding(false);
    }
  };

  // Quick award — employer awards a bid directly from the panel
  const handleQuickAward = async () => {
    if (!awardTarget) return;
    setAwarding(true);
    try {
      await awardProject(awardTarget.project.id, awardTarget.bid.id);
      toast.success(`Awarded to ${awardTarget.bid.profiles?.full_name ?? 'freelancer'}! 🎉`);
      setAwardTarget(null);
      const updated = await getMyOpenProjectsWithBids();
      setEmployerProjects(updated as (FreelanceProject & { pending_bids: FreelanceBid[] })[]);
    } catch {
      toast.error('Failed to award project');
    } finally {
      setAwarding(false);
    }
  };

  const totalBids    = allBids.length;
  const wonBids      = allBids.filter(b => b.status === 'awarded');
  const pendingBids  = allBids.filter(b => b.status === 'pending');
  const rejectedBids = allBids.filter(b => b.status === 'rejected');
  const totalEarned  = wonBids.reduce((sum, b) => sum + b.proposed_price, 0);
  const winRate      = totalBids > 0 ? Math.round((wonBids.length / totalBids) * 100) : 0;

  const filteredBids = activeFilter === 'all' ? allBids
    : allBids.filter(b => b.status === activeFilter);

  const isSubscriber = subStatus.canBid;

  // ── Employer view ──────────────────────────────────────────────────────────
  if (profile?.role === 'employer') {
    return (
      <MainLayout>
        <PageMeta
          title="Quick Award Panel | Freelance Bidding | 360JobAI"
          description="Award your open freelance projects in one click. Review incoming bids and pick the best freelancer instantly."
          url="https://360jobai.com/bidding"
        />

        {/* Hero */}
        <div className="relative overflow-hidden border-b border-border bg-card">
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(222_80%_8%)] via-[hsl(218_85%_14%)] to-[hsl(210_90%_22%)] pointer-events-none" />
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
          <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
          <div className="relative z-10 mx-auto max-w-5xl px-4 md:px-6 py-10 md:py-12">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-warning animate-pulse" /> Quick Award Panel
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">Award Your Open Projects</h1>
              <p className="text-sm text-white/60 max-w-lg">
                All your open projects with pending bids — pick the best offer and award in one click.
              </p>
            </motion.div>
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-6">
          {employerLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border overflow-hidden">
                <div className="p-4 space-y-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                  <div className="space-y-2 pt-2">
                    {[1, 2].map(j => <Skeleton key={j} className="h-14 w-full rounded-xl" />)}
                  </div>
                </div>
              </div>
            ))
          ) : employerProjects.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card py-20 text-center space-y-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto">
                <Award className="h-8 w-8 text-muted-foreground/25" />
              </div>
              <div>
                <p className="font-bold text-sm">No open projects with pending bids</p>
                <p className="text-xs text-muted-foreground mt-1">Post a project to start receiving bids</p>
              </div>
              <Link to="/freelance/post">
                <Button size="sm" className="gap-1.5 mt-1"><Gavel className="h-3.5 w-3.5" /> Post a Project</Button>
              </Link>
            </div>
          ) : (
            employerProjects.map(proj => (
              <motion.div key={proj.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-border overflow-hidden bg-card shadow-[var(--shadow-card)]">
                {/* Project header */}
                <div className="relative px-5 pt-4 pb-3 border-b border-border overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/6 to-transparent pointer-events-none" />
                  <div className="relative z-10 flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <h2 className="font-bold text-sm line-clamp-1">{proj.title}</h2>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Tag className="h-3 w-3" />{proj.category}</span>
                        <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3 text-warning" />{formatAmount(proj.budget_min)} – {formatAmount(proj.budget_max)}</span>
                        <CountdownBadge expiresAt={proj.expires_at} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/25">
                        {proj.pending_bids.length} bid{proj.pending_bids.length !== 1 ? 's' : ''}
                      </span>
                      <Link to={`/freelance/${proj.id}`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                          <ArrowUpRight className="h-3 w-3" /> Details
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Bid rows */}
                <div className="divide-y divide-border/60">
                  {proj.pending_bids.map((bid, idx) => (
                    <div key={bid.id} className="flex items-center gap-3 px-5 py-3 hover:bg-muted/20 transition-colors flex-wrap">
                      {/* Rank badge */}
                      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold ${
                        idx === 0 ? 'bg-warning/20 text-warning border border-warning/40' : 'bg-muted text-muted-foreground border border-border'
                      }`}>{idx + 1}</span>

                      {/* Freelancer */}
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 border border-primary/25 text-[10px] font-bold text-primary">
                          {(bid.profiles?.full_name ?? 'F').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{bid.profiles?.full_name ?? 'Freelancer'}</p>
                          {bid.profiles?.location && (
                            <p className="text-[10px] text-muted-foreground truncate">{bid.profiles.location}</p>
                          )}
                        </div>
                      </div>

                      {/* Price + delivery */}
                      <div className="flex items-center gap-3 text-xs shrink-0">
                        <span className="font-extrabold text-warning tabular-nums">{formatAmount(bid.proposed_price)}</span>
                        <span className="text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" />{bid.delivery_days}d</span>
                      </div>

                      {/* Award button */}
                      <Button size="sm" className="gap-1.5 h-7 text-xs shrink-0 font-bold"
                        onClick={() => setAwardTarget({ project: proj, bid })}>
                        <Award className="h-3.5 w-3.5" /> Award
                      </Button>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))
          )}
        </div>
        <HireIn5Minutes />

        {/* Award confirm dialog */}
        <AlertDialog open={!!awardTarget} onOpenChange={open => { if (!open) setAwardTarget(null); }}>
          <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
            <AlertDialogHeader>
              <AlertDialogTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-warning" /> Confirm Award
              </AlertDialogTitle>
              <AlertDialogDescription className="space-y-2 pt-1">
                <span className="block text-sm">
                  Award <strong className="text-foreground">{awardTarget?.project.title}</strong> to{' '}
                  <strong className="text-foreground">{awardTarget?.bid.profiles?.full_name ?? 'this freelancer'}</strong> for{' '}
                  <strong className="text-foreground">{awardTarget ? formatAmount(awardTarget.bid.proposed_price) : ''}</strong>?
                </span>
                <span className="block text-xs text-muted-foreground">
                  All other bidders will be notified that the project has been awarded. This cannot be undone.
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={awarding}>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={awarding} onClick={handleQuickAward}
                className="gap-1.5 bg-warning text-black hover:bg-warning/80 font-bold">
                {awarding ? <><Loader2 className="h-4 w-4 animate-spin" /> Awarding…</> : <><Trophy className="h-4 w-4" /> Yes, Award Project</>}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageMeta
        title="Live Bid Marketplace | Freelance | 360JobAI"
        description="Track and manage your active bids on freelance projects across India. View competition, bid status, and win high-paying freelance work on 360JobAI's live bidding board."
        keywords="freelance bidding India, live bids, bid tracker, freelance projects India, 360JobAI bidding"
        url="https://360jobai.com/bidding"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Live Bidding' },
        ])}
      />

      {/* ── Hero banner ───────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-b border-border bg-card">
        {/* Gradient base */}
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(222_80%_8%)] via-[hsl(218_85%_14%)] to-[hsl(210_90%_22%)] pointer-events-none" />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        {/* Glow orbs */}
        <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-warning/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 md:px-6 py-10 md:py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            {/* Left: title + context */}
            <motion.div
              className="space-y-3"
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: 0 }}
            >
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white/80">
                <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                Live Bidding Dashboard
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight text-balance">
                My Bidding Activity
              </h1>
              <p className="text-sm text-white/60">
                Track proposals, monitor competition, and discover new projects to win
              </p>
            </motion.div>

            {/* Right: actions */}
            <motion.div
              className="flex items-center gap-2.5 shrink-0"
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut', delay: 0.15 }}
            >
              <Button
                variant="ghost" size="sm"
                className="gap-1.5 border border-white/25 text-white/70 hover:bg-white/10 hover:text-white"
                onClick={handleRefresh} disabled={refreshing || bidsLoading}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Link to="/freelance">
                <Button size="sm" className="gap-1.5 font-semibold">
                  <TrendingUp className="h-3.5 w-3.5" /> Browse Projects
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* ── Page body ─────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-6">

        {/* Subscription paywall banner */}
        {!isSubscriber && (
          <div className="relative rounded-2xl overflow-hidden border border-primary/20">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/8 pointer-events-none" />
            <div className="relative z-10 px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 border border-primary/25">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-sm">Subscribe to start bidding</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upgrade your plan to place bids on freelance projects and track your wins.
                  </p>
                </div>
              </div>
              <Link to="/pricing" className="shrink-0">
                <Button size="sm" className="gap-1.5 w-full md:w-auto font-semibold">
                  <Star className="h-3.5 w-3.5" /> View Plans
                </Button>
              </Link>
            </div>
          </div>
        )}

        {/* ── Stats grid ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {([
            {
              icon:      <Send className="h-4 w-4 text-primary" />,
              label:     'Total Bids',
              rawValue:  bidsLoading ? 0 : totalBids,
              loading:   bidsLoading,
              display:   (n: number) => n.toLocaleString(),
              sub:       'All time',
              accent:    'bg-primary/15 border-primary/20',
            },
            {
              icon:      <Clock className="h-4 w-4 text-accent" />,
              label:     'Active Bids',
              rawValue:  bidsLoading ? 0 : pendingBids.length,
              loading:   bidsLoading,
              display:   (n: number) => n.toLocaleString(),
              sub:       'Awaiting decision',
              accent:    pendingBids.length > 0 ? 'bg-primary/8 border-primary/20' : 'bg-muted/30 border-border',
            },
            {
              icon:      <Trophy className="h-4 w-4 text-warning" />,
              label:     'Projects Won',
              rawValue:  bidsLoading ? 0 : wonBids.length,
              loading:   bidsLoading,
              display:   (n: number) => n.toLocaleString(),
              sub:       `${winRate}% win rate`,
              accent:    wonBids.length > 0 ? 'bg-warning/10 border-amber-500/25' : 'bg-muted/30 border-border',
            },
            {
              icon:      <IndianRupee className="h-4 w-4 text-success" />,
              label:     'Total Earned',
              rawValue:  bidsLoading ? 0 : totalEarned,
              loading:   bidsLoading,
              display:   formatAmount,
              sub:       'From won bids',
              accent:    totalEarned > 0 ? 'bg-success/10 border-emerald-500/25' : 'bg-muted/30 border-border',
            },
          ] as const).map(({ icon, label, rawValue, loading: cellLoading, display, sub, accent }) => (
            <AnimatedStatCell
              key={label}
              icon={icon}
              label={label}
              rawValue={rawValue as number}
              loading={cellLoading}
              display={display}
              sub={sub}
              accent={accent}
            />
          ))}
        </div>

        {/* ── Tabs ── */}
        <Tabs defaultValue="bids" className="space-y-5">
          <TabsList className="h-10 bg-muted/50 border border-border p-1">
            <TabsTrigger value="bids" className="gap-1.5 text-xs md:text-sm h-8 data-[state=active]:shadow-sm">
              <Send className="h-3.5 w-3.5" /> My Bids
              {!bidsLoading && pendingBids.length > 0 && (
                <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground px-1">
                  {pendingBids.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="projects" className="gap-1.5 text-xs md:text-sm h-8 data-[state=active]:shadow-sm">
              <Flame className="h-3.5 w-3.5" /> Open Projects
            </TabsTrigger>
          </TabsList>

          {/* ── Tab: My Bids ── */}
          <TabsContent value="bids" className="space-y-3">
            {bidsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border h-24 overflow-hidden flex">
                  <div className="w-1 bg-muted shrink-0" />
                  <div className="flex-1 p-4 space-y-2">
                    <Skeleton className="h-4 w-24 rounded-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))
            ) : allBids.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card py-20 text-center space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto">
                  <Gavel className="h-8 w-8 text-muted-foreground/25" />
                </div>
                <div>
                  <p className="font-bold text-sm">No bids submitted yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Browse open projects and place your first competitive bid</p>
                </div>
                <Link to="/freelance">
                  <Button size="sm" className="gap-1.5 mt-1">
                    <TrendingUp className="h-3.5 w-3.5" /> Find Projects
                  </Button>
                </Link>
              </div>
            ) : (
              <>
                {/* Filter chips */}
                <div className="flex flex-wrap gap-2">
                  {([
                    { key: 'all',      label: 'All',          count: allBids.length,       active: 'bg-primary text-primary-foreground border-primary shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]' },
                    { key: 'pending',  label: 'Pending',      count: pendingBids.length,   active: 'bg-primary/90 text-primary-foreground border-primary/90 shadow-[0_0_0_2px_hsl(var(--primary)/0.2)]' },
                    { key: 'awarded',  label: 'Won',          count: wonBids.length,       active: 'bg-warning text-white border-amber-500 shadow-[0_0_0_2px_hsl(38_100%_50%/0.2)]' },
                    { key: 'rejected', label: 'Not Selected', count: rejectedBids.length,  active: 'bg-muted-foreground text-background border-muted-foreground' },
                  ] as const).map(({ key, label, count, active }) => (
                    <button key={key} onClick={() => setActiveFilter(key)}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all duration-150 ${
                        activeFilter === key
                          ? active
                          : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                      }`}>
                      {label}
                      <span className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                        activeFilter === key ? 'bg-white/20' : 'bg-border'
                      }`}>{count}</span>
                    </button>
                  ))}
                </div>

                {/* Filtered list */}
                {filteredBids.length === 0 ? (
                  <div className="rounded-xl border border-border bg-muted/20 py-12 text-center">
                    <p className="text-sm text-muted-foreground font-medium">
                      No {activeFilter === 'awarded' ? 'won' : activeFilter === 'rejected' ? 'not-selected' : activeFilter} bids
                    </p>
                  </div>
                ) : (
                  filteredBids.map(bid => (
                    <BidRow key={bid.id} bid={bid} onWithdraw={handleWithdraw} withdrawing={withdrawing} formatAmount={formatAmount} />
                  ))
                )}
              </>
            )}
          </TabsContent>

          {/* ── Tab: Open Projects ── */}
          <TabsContent value="projects" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {projectsLoading ? 'Loading projects…' : `${projects.length} open projects ready to bid`}
              </p>
              <Link to="/freelance" className="text-xs font-semibold text-primary hover:underline flex items-center gap-1">
                View all <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {projectsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-border overflow-hidden flex h-52">
                    <div className="w-1 bg-muted shrink-0" />
                    <div className="flex-1 p-4 space-y-3">
                      <Skeleton className="h-3 w-20 rounded-full" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-14 w-full rounded-xl" />
                    </div>
                  </div>
                ))}
              </div>
            ) : projects.length === 0 ? (
              <div className="rounded-xl border border-border bg-muted/20 py-16 text-center text-sm text-muted-foreground">
                No open projects found
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {projects.map(p => (
                  <ProjectCard key={p.id} project={p} formatAmount={formatAmount} isNew={newProjectIds.has(p.id)} onInstantBid={setInstantBidProject} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* ── Won bids highlight strip ── */}
        {!bidsLoading && wonBids.length > 0 && (
          <div className="relative rounded-2xl overflow-hidden border border-warning/30">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/8 to-transparent pointer-events-none" />
            <div className="relative z-10 px-5 pt-4 pb-1">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-3">
                <Trophy className="h-4 w-4 text-warning" /> Projects You've Won
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-warning/15 text-warning border border-warning/30">
                  {wonBids.length}
                </span>
              </h3>
              <div className="space-y-2 pb-4">
                {wonBids.map(bid => (
                  <div key={bid.id} className="flex items-center justify-between gap-3 rounded-xl border border-amber-500/20 bg-card px-4 py-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle className="h-4 w-4 text-warning shrink-0" />
                      <span className="text-sm font-semibold truncate">
                        {bid.freelance_projects?.title || 'Project'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-extrabold text-warning tabular-nums">
                        {formatAmount(bid.proposed_price)}
                      </span>
                      <Link to={`/freelance/${bid.project_id}`}>
                        <Button variant="outline" size="sm" className="h-7 text-xs gap-1">
                          <ArrowUpRight className="h-3 w-3" /> Open
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <HireIn5Minutes />

      {/* ── Job Starter Kit Card ── */}
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8">
        <JobStarterKitCard />
      </div>

      {/* ── Instant Bid Confirm Dialog ── */}
      <AlertDialog open={!!instantBidProject} onOpenChange={open => { if (!open) setInstantBidProject(null); }}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" /> Instant Bid
            </AlertDialogTitle>
            <AlertDialogDescription className="space-y-3 pt-1">
              <span className="block font-semibold text-foreground text-sm line-clamp-2">
                {instantBidProject?.title}
              </span>
              <span className="block text-sm">
                You'll instantly bid at the budget midpoint:&nbsp;
                <strong className="text-foreground">
                  {instantBidProject ? formatAmount(Math.round((instantBidProject.budget_min + instantBidProject.budget_max) / 2)) : ''}
                </strong>
                &nbsp;with a 7-day delivery window. You can edit your proposal on the project page afterwards.
              </span>
              {instantBidProject?.expires_at && (
                <span className="flex items-center gap-1.5 text-xs">
                  <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0" />
                  <CountdownBadge expiresAt={instantBidProject.expires_at} />
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={instantBidding}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={instantBidding} onClick={handleInstantBid} className="gap-1.5">
              {instantBidding ? <><Loader2 className="h-4 w-4 animate-spin" /> Bidding…</> : <><Zap className="h-4 w-4" /> Confirm Instant Bid</>}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MainLayout>
  );
}

// ── Simple filter chip (stateless display only) removed — replaced with inline clickable chips ──