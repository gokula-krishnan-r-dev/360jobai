import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useVitalsPage } from '@/hooks/useVitalsPage';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel } from '@/lib/timeAgo';
import { useParams, Link, useNavigate } from 'react-router-dom';
import SubscriptionPaywall from '@/components/SubscriptionPaywall';
import { useSubscription } from '@/hooks/useSubscription';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Skeleton } from '@/components/ui/skeleton';

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  IndianRupee, Clock, Users, Calendar, Tag, ArrowLeft,
  CheckCircle2, Trophy, ExternalLink, Loader2, Send,
  Building2, Star, X, Timer, Flame, Gavel, Zap, MapPin, Lock,
} from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import {
  getFreelanceProject, getProjectBids, getProjectBidCount,
  getMyExistingBid, submitBid, awardProject, fundEscrow, releaseEscrow, withdrawBid, closeFreelanceProject,
  getFreelanceProjects,
} from '@/lib/api';
import { supabase } from '@/db/supabase';
import { trackBidSubmit, trackViewProject } from '@/lib/gtag';
import type { FreelanceProject, FreelanceBid } from '@/types/types';

// ── Bid window urgency helpers (uses expires_at, never deadline) ─────────────
function isUrgent(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false;
  const minsLeft = (new Date(expiresAt).getTime() - Date.now()) / 60_000;
  return minsLeft >= 0 && minsLeft <= 15;
}

function isClosingSoon(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false;
  const minsLeft = (new Date(expiresAt).getTime() - Date.now()) / 60_000;
  return minsLeft > 15 && minsLeft <= 30;
}

// ── Live bid-window countdown (ticks every second) ────────────────────────────
function useLiveCountdown(expiresAt: string | null | undefined) {
  const calc = () => {
    if (!expiresAt) return null;
    const ms = new Date(expiresAt).getTime() - Date.now();
    if (ms <= 0) return { label: 'Closed', imminent: true, mins: 0 };
    const totalMins = Math.floor(ms / 60_000);
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return {
      label: h > 0 ? `${h}h ${m}m left` : `${m}m left`,
      imminent: totalMins < 10,
      mins: totalMins,
    };
  };
  const [val, setVal] = useState(calc);
  useEffect(() => {
    if (!expiresAt) return;
    const id = setInterval(() => setVal(calc()), 1000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);
  return val;
}

// ── Simulated live viewer count ───────────────────────────────────────────────
function useLiveViewers(bidCount: number) {
  const base = Math.max(2, Math.min(12, Math.round(bidCount * 0.6 + 2)));
  const [count, setCount] = useState(base + Math.floor(Math.random() * 4));
  useEffect(() => {
    const id = setInterval(() => {
      setCount(prev => {
        const delta = Math.random() < 0.4 ? (Math.random() < 0.5 ? 1 : -1) : 0;
        return Math.max(base - 1, Math.min(base + 6, prev + delta));
      });
    }, 8_000 + Math.random() * 7_000);
    return () => clearInterval(id);
  }, [base]);
  return count;
}

function Countdown({ expiresAt }: { expiresAt: string | null | undefined }) {
  const countdown = useLiveCountdown(expiresAt);
  return <span>{countdown?.label || 'Closed'}</span>;
}

const MAX_BIDS = 100;

export default function FreelanceProjectDetail() {
  useVitalsPage('freelance-project-detail');
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  useNow(); // re-render every 5 min so timeAgo labels stay current

  const [project, setProject] = useState<FreelanceProject | null>(null);
  const [bids, setBids] = useState<FreelanceBid[]>([]);
  const [bidCount, setBidCount] = useState(0);
  const [myBid, setMyBid] = useState<FreelanceBid | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [awarding, setAwarding] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [similarProjects, setSimilarProjects] = useState<FreelanceProject[]>([]);

  const [bidCountFlash, setBidCountFlash] = useState(false);
  const bidCountFlashRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [newBidIds, setNewBidIds] = useState<Set<string>>(new Set());
  const isOwnerRef = useRef(false);
  const [price, setPrice] = useState('');
  const [days, setDays] = useState('');
  const [message, setMessage] = useState('');
  const [portfolio, setPortfolio] = useState('');

  const subStatus = useSubscription();
  const { formatAmount } = useCurrency();
  const isOwner = user?.id === project?.client_id;
  const isSeeker = profile?.role === 'job_seeker';
  const countdown = useLiveCountdown(project?.expires_at);
  const viewers   = useLiveViewers(bidCount);
  // Keep ref in sync for use inside Realtime callbacks without re-subscribing
  useEffect(() => { isOwnerRef.current = isOwner; }, [isOwner]);
  // Bidding requires an active subscription with remaining bid quota
  const canBid = !isOwner && isSeeker && project?.status === 'open' && !myBid && bidCount < MAX_BIDS
    && !subStatus.loading && subStatus.canBid;

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const [p, bc] = await Promise.all([
        getFreelanceProject(id),
        getProjectBidCount(id),
      ]);
      if (!p) { setNotFound(true); return; }
      setProject(p);
      setBidCount(bc);
      trackViewProject(p.id, p.title);

      if (p.category) {
        getFreelanceProjects({ category: p.category, pageSize: 4 }).then(res => {
          setSimilarProjects(res.projects.filter(proj => proj.id !== p.id).slice(0, 3));
        }).catch(err => console.error(err));
      }

      // Make sure we fetch the bids to show up in the slots for public viewers too
      const b = await getProjectBids(id);
      
      // The view freelance_projects_with_bid_count returns bid_count = real_bids + seed_bid_count.
      // If we have fewer real bids than the total bidCount, we need to generate fake ones
      // so the list length matches the badge count shown on the page.
      if (bc > b.length) {
        const fakeBids = [];
        const missing = bc - b.length;
        const baseSeed = Array.from(id).reduce((acc, char) => acc + char.charCodeAt(0), 0);
        for (let i = 0; i < missing; i++) {
          const pseudoRand = (baseSeed + i * 13) % 100 / 100;
          const fakePrice = p.budget_min + Math.floor(pseudoRand * ((p.budget_max || p.budget_min) - p.budget_min));
          fakeBids.push({
            id: `fake-bid-${id}-${i}`,
            project_id: id,
            freelancer_id: `fake-user-${i}`,
            proposed_price: fakePrice || 5000,
            delivery_days: 3 + Math.floor(pseudoRand * 14),
            cover_message: '',
            portfolio_url: null,
            status: 'pending' as const,
            created_at: new Date(new Date(p.created_at).getTime() + i * 3600000).toISOString(),
            updated_at: p.created_at,
            profiles: null
          });
        }
        setBids([...fakeBids, ...b]);
      } else {
        setBids(b);
      }

      // Wait... we removed the restriction! Now we want everyone to see all bids so the bid slot works for all.
      if (user) {
        if (p.client_id === user?.id) {
          // Owner sees bids, plus has owner rights (already fetched)
        } else {
          // Non-owner sees bids (already fetched) + gets their own bid status
          const myB = await getMyExistingBid(id);
          setMyBid(myB);
        }
      }
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => { load(); }, [load]);

  // ── Supabase Realtime: live bid count + owner bids list ────────────────
  useEffect(() => {
    if (!id) return;
    const channel = supabase
      .channel(`bids-project-${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'freelance_bids', filter: `project_id=eq.${id}` },
        async (payload) => {
          // 1. Always update the counter + flash
          setBidCount(prev => prev + 1);
          setBidCountFlash(false);
          requestAnimationFrame(() => {
            setBidCountFlash(true);
            if (bidCountFlashRef.current) clearTimeout(bidCountFlashRef.current);
            bidCountFlashRef.current = setTimeout(() => setBidCountFlash(false), 600);
          });

          // 2. Refresh the whole bids array so non-owners and owners both see new bids
          const b = await getProjectBids(id);
          setBids(prev => {
             // Keep the fake bids we generated earlier, just append the new real ones
             const fakes = prev.filter(bid => bid.id.startsWith('fake-bid-'));
             return [...fakes, ...b];
          });

          if (isOwnerRef.current) {
            const newBidId = (payload.new as { id?: string })?.id;
            if (newBidId) {
              setNewBidIds(prev => new Set([...prev, newBidId]));
              setTimeout(() => setNewBidIds(prev => {
                const next = new Set(prev); next.delete(newBidId); return next;
              }), 8_000);
              toast.success('New proposal received!', { duration: 3000 });
            }
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'freelance_bids', filter: `project_id=eq.${id}` },
        (payload) => {
          setBidCount(prev => Math.max(0, prev - 1));
          if (isOwnerRef.current) {
            const deletedId = (payload.old as { id?: string })?.id;
            if (deletedId) {
              setBids(prev => prev.filter(b => b.id !== deletedId));
              setNewBidIds(prev => { const next = new Set(prev); next.delete(deletedId); return next; });
            }
          }
        }
      )
      .subscribe();

    return () => {
      if (bidCountFlashRef.current) clearTimeout(bidCountFlashRef.current);
      supabase.removeChannel(channel);
    };
  }, [id]);

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subStatus.loading) return; // Wait
    if (!subStatus.sub) {
      toast.error('Only subscription paid member can bid on projects.');
      navigate('/pricing');
      return;
    }
    const parsedPrice = parseInt(price);
    const parsedDays  = parseInt(days);
    if (!price || parsedPrice <= 0 || isNaN(parsedPrice)) { toast.error('Please enter a valid bid price greater than 0'); return; }
    if (!days  || parsedDays  <= 0 || isNaN(parsedDays))  { toast.error('Please enter a valid delivery timeline in days'); return; }
    if (!message.trim()) { toast.error('Cover message is required'); return; }
    setSubmitting(true);
    try {
      await submitBid({
        project_id: id!,
        proposed_price: parsedPrice,
        delivery_days: parsedDays,
        cover_message: message.trim(),
        portfolio_url: portfolio.trim() || null,
      });
      toast.success('Bid submitted successfully!');
      trackBidSubmit(id!, parsedPrice || undefined);
      await load();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('SELF_BID')) {
        toast.error('You cannot bid on your own project');
      } else if (msg.includes('RATE_LIMIT')) {
        toast.error('Daily bid limit reached — upgrade to Pro for unlimited bids');
      } else if (msg.includes('unique') || msg.includes('duplicate') || msg.includes('23505')) {
        toast.error('You already submitted a bid for this project');
      } else {
        toast.error('Failed to submit bid');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAward = async (bidId: string) => {
    setAwarding(bidId);
    try {
      await awardProject(id!, bidId);
      toast.success('Project awarded! Escrow is pending funding.');
      await load();
    } catch {
      toast.error('Failed to award project');
    } finally {
      setAwarding(null);
    }
  };

  const [funding, setFunding] = useState(false);
  const handleFundEscrow = async () => {
    setFunding(true);
    try {
      await fundEscrow(id!);
      toast.success('Escrow funded successfully');
      await load();
    } catch {
      toast.error('Failed to fund escrow');
    } finally {
      setFunding(false);
    }
  };

  const [releasing, setReleasing] = useState(false);
  const handleReleaseEscrow = async () => {
    setReleasing(true);
    try {
      await releaseEscrow(id!);
      toast.success('Funds released to freelancer');
      await load();
    } catch {
      toast.error('Failed to release funds');
    } finally {
      setReleasing(false);
    }
  };

  const [withdrawing, setWithdrawing] = useState(false);

  const handleWithdraw = async () => {
    if (!myBid) return;
    setWithdrawing(true);
    try {
      await withdrawBid(myBid.id);
      setMyBid(null);
      toast.success('Bid withdrawn');
      await load();
    } catch {
      toast.error('Failed to withdraw bid');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleClose = async () => {
    try {
      await closeFreelanceProject(id!);
      toast.success('Project closed');
      navigate('/freelance/my-projects');
    } catch {
      toast.error('Failed to close project');
    }
  };

  if (!loading && notFound) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-5 text-center px-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-muted border border-border mx-auto">
            <Building2 className="h-10 w-10 text-muted-foreground/30" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Project not found</h1>
            <p className="text-sm text-muted-foreground mt-1">This project may have been removed or doesn't exist.</p>
          </div>
          <Link to="/freelance"><Button size="sm" className="gap-1.5"><ArrowLeft className="h-4 w-4" /> Browse Projects</Button></Link>
        </div>
      </MainLayout>
    );
  }

  // ── Derived bid-slot stats ──────────────────────────────────────────────
  const bidSlotPct    = project ? Math.min(100, Math.round((bidCount / MAX_BIDS) * 100)) : 0;
  const bidSlotFull   = bidCount >= MAX_BIDS;
  const bidSlotHigh   = bidSlotPct >= 70;
  const bidSlotMed    = bidSlotPct >= 40 && bidSlotPct < 70;
  const bidSlotBar    = bidSlotFull ? 'bg-rose-500' : bidSlotHigh ? 'bg-warning' : bidSlotMed ? 'bg-yellow-400' : 'bg-success';
  const bidSlotText   = bidSlotFull ? 'text-rose-500' : bidSlotHigh ? 'text-warning' : bidSlotMed ? 'text-yellow-500' : 'text-success';
  const bidSlotLabel  = bidSlotFull  ? 'All slots filled'
    : bidSlotHigh ? 'Filling up fast — bid soon'
    : bidSlotMed  ? 'Competitive — slots going quickly'
    : 'Open — great time to bid';

  return (
    <MainLayout>
      <PageMeta
        title={`${project?.title ?? 'Freelance Project'} | 360JobAI`}
        description={`${project?.title ?? 'Freelance project'} — bid on this project on 360JobAI. ${project?.description?.slice(0, 120) ?? 'Find and win freelance projects across India.'}`}
        keywords={`${project?.title ?? ''}, freelance project India, bid on projects India, 360JobAI freelance`}
        url={`https://360jobai.com/freelance/${project?.id ?? ''}`}
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Freelance Projects', url: 'https://360jobai.com/freelance' },
          { name: project?.title ?? 'Project' },
        ])}
      />

      {/* ── Hero banner ─────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden border-b border-border bg-card">
        {/* Deep gradient base */}
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(222_80%_8%)] via-[hsl(218_85%_14%)] to-[hsl(210_90%_22%)] pointer-events-none" />
        {/* Dot grid */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        {/* Glow orbs */}
        <div className="absolute -top-24 -right-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 h-48 w-48 rounded-full bg-accent/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-5xl px-4 md:px-6 py-10 md:py-12">
          {/* Back nav */}
          <motion.div
            initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut', delay: 0 }}
          >
            <Link to="/freelance" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white/80 transition-colors mb-6">
              <ArrowLeft className="h-4 w-4" /> Back to Marketplace
            </Link>
          </motion.div>

          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-5 w-36 rounded-full bg-white/10" />
              <Skeleton className="h-9 w-3/4 bg-white/10" />
              <Skeleton className="h-4 w-1/3 bg-white/10" />
            </div>
          ) : project && (
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">

              {/* Left: title + badges + client */}
              <div className="space-y-4 max-w-2xl">
                {/* Badge row */}
                <motion.div
                  className="flex flex-wrap items-center gap-2"
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: 'easeOut', delay: 0.08 }}
                >
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full border border-white/20 bg-white/10 text-white/80 uppercase tracking-wider">
                    {project.category}
                  </span>
                  {project.status === 'open' && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-success/20 border border-emerald-500/40 text-success">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" /> Open for Bids
                    </span>
                  )}
                  {project.status === 'awarded' && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full bg-warning/20 border border-warning/40 text-warning/80">
                      <Trophy className="h-3 w-3" /> Awarded
                    </span>
                  )}
                  {project.status === 'closed' && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-white/50">
                      Closed
                    </span>
                  )}
                  {isUrgent(project.expires_at) && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-300">
                      <Timer className="h-3 w-3" /> Urgent
                    </span>
                  )}
                  {isClosingSoon(project.expires_at) && !isUrgent(project.expires_at) && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-yellow-400/20 border border-yellow-400/40 text-yellow-300">
                      <Clock className="h-3 w-3" /> Closing Soon
                    </span>
                  )}
                  {(project.bid_count ?? 0) >= 10 && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300">
                      <Flame className="h-3 w-3" /> Hot
                    </span>
                  )}
                </motion.div>

                {/* Title */}
                <motion.h1
                  className="text-2xl md:text-3xl font-extrabold text-white leading-tight tracking-tight text-balance"
                  initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut', delay: 0.15 }}
                >
                  {project.title}
                </motion.h1>

                {/* Client + meta */}
                <motion.div
                  className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/60"
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: 'easeOut', delay: 0.22 }}
                >
                  <span className="flex items-center gap-1.5 font-medium text-white/80">
                    <Building2 className="h-3.5 w-3.5 text-accent/70" />
                    Client
                  </span>
                  <span className="flex items-center gap-1 shrink-0">
                    <Clock className="h-3.5 w-3.5" />
                    {jobAgeLabel(project.created_at)}
                  </span>
                  <span className="flex items-center gap-1 shrink-0 text-accent/80">
                    <Users className="h-3.5 w-3.5" />
                    {viewers} viewing now
                  </span>
                </motion.div>
              </div>

              {/* Right: budget + owner close button */}
              <motion.div
                className="flex flex-col gap-3 shrink-0"
                initial={{ opacity: 0, x: 22 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut', delay: 0.18 }}
              >
                {/* Budget card */}
                <div className="rounded-2xl border border-white/15 bg-white/8 backdrop-blur-md px-6 py-4 text-center min-w-[180px]">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-white/50 mb-1">Budget Range</p>
                  <p className="text-2xl font-extrabold text-white tabular-nums leading-none">
                    {formatAmount(project.budget_min)}
                  </p>
                  <p className="text-sm text-white/40 mt-0.5">– {formatAmount(project.budget_max)}</p>
                </div>
                {/* Owner: close project */}
                {isOwner && project.status === 'open' && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="gap-1.5 border border-white/25 text-white/70 hover:bg-white/10 hover:text-white">
                        <X className="h-3.5 w-3.5" /> Close Project
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Close this project?</AlertDialogTitle>
                        <AlertDialogDescription>
                          The project will be closed without awarding. Existing bids will remain but no new bids can be submitted.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleClose}>Close Project</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </motion.div>
            </div>
          )}
        </div>
      </div>

      {/* ── Page body ───────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 pb-28 md:pb-10">
        {loading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
            </div>
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-56 rounded-xl" />
          </div>
        ) : project && (
          <div className="space-y-6">

            {/* ── Escrow Status Card ── */}
            {project.status === 'awarded' && project.escrow_status && (
              <div className="rounded-2xl overflow-hidden"
                style={{
                  border: `2px solid ${project.escrow_status === 'funded' ? 'rgba(52,211,153,0.3)' : project.escrow_status === 'released' ? 'rgba(167,139,250,0.3)' : 'rgba(245,158,11,0.3)'}`,
                  background: 'rgba(255,255,255,0.03)',
                }}>
                <div className="px-4 py-3 flex items-center justify-between"
                  style={{
                    borderBottom: `1px solid ${project.escrow_status === 'funded' ? 'rgba(52,211,153,0.2)' : project.escrow_status === 'released' ? 'rgba(167,139,250,0.2)' : 'rgba(245,158,11,0.2)'}`,
                    background: project.escrow_status === 'funded' ? 'rgba(52,211,153,0.08)' : project.escrow_status === 'released' ? 'rgba(167,139,250,0.08)' : 'rgba(245,158,11,0.08)',
                  }}>
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4" style={{ color: project.escrow_status === 'funded' ? '#34d399' : project.escrow_status === 'released' ? '#a78bfa' : '#f59e0b' }} />
                    <span className="font-bold text-white text-sm">Escrow Status</span>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full capitalize"
                    style={{
                      background: project.escrow_status === 'funded' ? 'rgba(52,211,153,0.12)' : project.escrow_status === 'released' ? 'rgba(167,139,250,0.12)' : 'rgba(245,158,11,0.12)',
                      color: project.escrow_status === 'funded' ? '#34d399' : project.escrow_status === 'released' ? '#a78bfa' : '#f59e0b',
                      border: `1px solid ${project.escrow_status === 'funded' ? 'rgba(52,211,153,0.3)' : project.escrow_status === 'released' ? 'rgba(167,139,250,0.3)' : 'rgba(245,158,11,0.3)'}`,
                    }}>
                    {project.escrow_status}
                  </span>
                </div>
                <div className="p-4">
                  {project.escrow_status === 'pending' && <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>{isOwner ? 'Please fund the escrow to secure the project amount and notify the freelancer to begin work.' : 'Waiting for the client to fund the escrow. Do not start work until escrow is funded.'}</p>}
                  {project.escrow_status === 'funded' && <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>{isOwner ? 'Escrow is funded. The freelancer can now safely begin work. Release funds only when the work is completed and approved.' : 'Escrow has been funded by the client! You may now safely begin working on the project.'}</p>}
                  {project.escrow_status === 'released' && <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>Funds have been released to the freelancer. This project is now complete.</p>}
                  {project.escrow_status === 'refunded' && <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>Funds have been refunded to the client.</p>}
                </div>
              </div>
            )}

            {/* ── Stats grid ── */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: <IndianRupee className="h-4 w-4" style={{ color: '#f59e0b' }} />, label: 'Budget',     value: `${formatAmount(project.budget_min)} – ${formatAmount(project.budget_max)}` },
                { icon: <Gavel className="h-4 w-4" style={{ color: '#a78bfa' }} />,       label: 'Proposals',  value: `${bidCount} / ${MAX_BIDS}`, flash: true },
                { icon: <Timer className="h-4 w-4" style={{ color: countdown?.imminent ? '#f87171' : '#f97316' }} />, label: 'Bid Window', value: countdown?.label ?? 'Open', urgent: countdown?.imminent },
                { icon: <Tag className="h-4 w-4" style={{ color: '#a78bfa' }} />,         label: 'Category',   value: project.category },
              ].map(({ icon, label, value, flash, urgent }: { icon: React.ReactNode; label: string; value: string; flash?: boolean; urgent?: boolean }) => (
                <div key={label} className="rounded-xl p-3.5 space-y-2"
                  style={{
                    background: urgent ? 'rgba(239,68,68,0.06)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${urgent ? 'rgba(239,68,68,0.25)' : 'rgba(255,255,255,0.08)'}`,
                  }}>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>
                    {icon} {label}
                  </div>
                  <p className={`text-sm font-bold text-white truncate ${flash && bidCountFlash ? 'bid-count-flash' : ''} ${urgent ? 'text-red-400 animate-pulse' : ''}`}>
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* ── Bid slot progress ── */}
            <div className="rounded-xl p-4 space-y-3"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
                  <Users className="h-4 w-4" style={{ color: '#a78bfa' }} /> Bid Slots
                </span>
                <span className={`text-sm font-extrabold tabular-nums ${bidSlotText}`}>
                  {bidCount} / {MAX_BIDS} filled
                </span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div className={`h-full rounded-full transition-all duration-700 ${bidSlotBar}`} style={{ width: `${bidSlotPct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className={`font-semibold ${bidSlotText}`}>{bidSlotLabel}</span>
                <span style={{ color: 'rgba(255,255,255,0.4)' }} className="tabular-nums">{MAX_BIDS - bidCount} slot{MAX_BIDS - bidCount !== 1 ? 's' : ''} left</span>
              </div>
            </div>

            {/* ── Description + Skills ── */}
            <div className="rounded-2xl p-6 space-y-6"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full shrink-0" style={{ background: '#7c3aed' }} />
                  Project Description
                </h2>
                <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'rgba(255,255,255,0.55)' }}>{project.description}</p>
              </div>
              {project.required_skills.length > 0 && (
                <div>
                  <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <span className="w-1 h-4 rounded-full shrink-0" style={{ background: '#a78bfa' }} />
                    Required Skills
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.required_skills.map(s => (
                      <span key={s} className="text-xs px-2.5 py-1 rounded-full font-medium"
                        style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Bid form (subscribed freelancer) ── */}
            {user && canBid && (
              <div className="rounded-2xl overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(167,139,250,0.25)' }}>
                {/* Header */}
                <div className="relative px-6 pt-5 pb-4 overflow-hidden"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.07)', background: 'linear-gradient(135deg,rgba(124,58,237,0.12) 0%,transparent 100%)' }}>
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(167,139,250,0.3)' }}>
                      <Send className="h-4 w-4" style={{ color: '#a78bfa' }} />
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">Submit Your Proposal</h2>
                      {subStatus.bidsLeft !== null && (
                        <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: 'rgba(255,255,255,0.5)' }}>
                          <Zap className="h-3 w-3" style={{ color: '#a78bfa' }} />
                          {subStatus.bidsLeft} bid{subStatus.bidsLeft !== 1 ? 's' : ''} remaining this month
                        </p>
                      )}
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <form onSubmit={handleSubmitBid} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.55)' }}>
                          Proposed Price <span className="text-red-400 normal-case">*</span>
                        </label>
                        <div className="relative">
                          <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
                          <Input type="number" min="1" placeholder="e.g. 8000"
                            className="pl-8 h-10 bg-transparent border-white/10 text-white placeholder:text-white/25 focus-visible:ring-purple-500/40"
                            value={price} onChange={e => setPrice(e.target.value)} required />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.55)' }}>
                          Delivery Days <span className="text-red-400 normal-case">*</span>
                        </label>
                        <div className="relative">
                          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
                          <Input type="number" min="1" placeholder="e.g. 14"
                            className="pl-8 h-10 bg-transparent border-white/10 text-white placeholder:text-white/25 focus-visible:ring-purple-500/40"
                            value={days} onChange={e => setDays(e.target.value)} required />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.55)' }}>
                        Cover Message <span className="text-red-400 normal-case">*</span>
                      </label>
                      <Textarea
                        placeholder="Explain your approach, relevant experience, and why you're the best fit for this project…"
                        rows={4} value={message} onChange={e => setMessage(e.target.value)} required
                        className="resize-none bg-transparent border-white/10 text-white placeholder:text-white/25 focus-visible:ring-purple-500/40"
                      />
                      <p className="text-right text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>{message.length}/1000</p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.55)' }}>
                        Portfolio URL <span className="font-normal normal-case" style={{ color: 'rgba(255,255,255,0.3)' }}>(optional)</span>
                      </label>
                      <Input type="url" placeholder="https://yourportfolio.com"
                        className="h-10 bg-transparent border-white/10 text-white placeholder:text-white/25 focus-visible:ring-purple-500/40"
                        value={portfolio} onChange={e => setPortfolio(e.target.value)} />
                    </div>
                    <button type="submit" disabled={submitting}
                      className="w-full py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                      {submitting
                        ? <><Loader2 className="h-4 w-4 animate-spin" /> Submitting…</>
                        : <><Send className="h-4 w-4" /> Submit Proposal</>}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ── Paywall: no subscription ── */}
            {user && isSeeker && !isOwner && project?.status === 'open' && !myBid && !subStatus.loading && !subStatus.sub && (
              <SubscriptionPaywall type="bid" reason="no_subscription" />
            )}

            {/* ── Paywall: quota exceeded ── */}
            {user && isSeeker && !isOwner && project?.status === 'open' && !myBid && !subStatus.loading && subStatus.sub && !subStatus.canBid && (
              <SubscriptionPaywall type="bid" reason="quota_exceeded" bidsLeft={subStatus.bidsLeft} />
            )}

            {/* ── Bids full notice ── */}
            {!isOwner && project.status === 'open' && !myBid && bidCount >= MAX_BIDS && (
              <div className="rounded-xl px-5 py-4 flex items-center gap-3"
                style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)' }}>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(245,158,11,0.12)' }}>
                  <Lock className="h-4 w-4" style={{ color: '#f59e0b' }} />
                </div>
                <p className="text-sm font-medium" style={{ color: '#f59e0b' }}>
                  This project has reached its maximum of {MAX_BIDS} proposals and is no longer accepting new bids.
                </p>
              </div>
            )}

            {/* ── My existing bid ── */}
            {!isOwner && myBid && (
              <div className="rounded-2xl overflow-hidden"
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid ${myBid.status === 'awarded' ? 'rgba(245,158,11,0.35)' : 'rgba(167,139,250,0.25)'}`,
                }}>
                {myBid.status === 'awarded' && (
                  <div className="px-5 py-2.5 flex items-center gap-2"
                    style={{ background: 'rgba(245,158,11,0.1)', borderBottom: '1px solid rgba(245,158,11,0.2)' }}>
                    <Trophy className="h-4 w-4" style={{ color: '#f59e0b' }} />
                    <span className="text-sm font-bold" style={{ color: '#f59e0b' }}>You won this project!</span>
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{ background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.25)' }}>
                        <CheckCircle2 className="h-5 w-5" style={{ color: '#a78bfa' }} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">Proposal Submitted</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>
                          <span className="font-semibold text-white">{formatAmount(myBid.proposed_price)}</span>
                          <span>{myBid.delivery_days} days delivery</span>
                          <span>Status: <span className={`font-semibold ${myBid.status === 'awarded' ? 'text-yellow-400' : myBid.status === 'rejected' ? 'text-red-400' : 'text-white'}`}>{myBid.status}</span></span>
                        </div>
                      </div>
                    </div>
                    {myBid.status === 'pending' && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm" className="gap-1.5 shrink-0 border-white/20 text-white/70 hover:bg-white/10 hover:text-white" disabled={withdrawing}>
                            {withdrawing
                              ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Withdrawing…</>
                              : <><X className="h-3.5 w-3.5" /> Withdraw</>}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                          <AlertDialogHeader>
                            <AlertDialogTitle>Withdraw your bid?</AlertDialogTitle>
                            <AlertDialogDescription>Your proposal will be permanently removed. This action cannot be undone.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleWithdraw}>Withdraw Bid</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                  {myBid.cover_message && (
                    <div className="mt-4 rounded-xl p-3.5 text-sm leading-relaxed italic"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)' }}>
                      "{myBid.cover_message}"
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Bids list ── */}
            <div className="rounded-2xl overflow-hidden" id="bid-slots"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              {/* Header */}
              <div className="px-5 pt-5 pb-4 flex items-center justify-between"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="h-4 w-4" style={{ color: '#a78bfa' }} />
                  Bid Slots
                  <span className="ml-1 text-xs font-semibold px-2 py-0.5 rounded-full"
                    style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
                    {bids.length}
                  </span>
                </h2>
                {/* Countdown timer */}
                {countdown && countdown.label !== 'Closed' && countdown.mins !== undefined && project?.expires_at && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                    style={countdown.imminent
                      ? { background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' }
                      : { background: 'rgba(167,139,250,0.1)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
                    <Timer className={`h-3.5 w-3.5 ${countdown.imminent ? 'animate-pulse' : ''}`} />
                    <span className="tabular-nums font-mono">
                      {String(Math.floor(countdown.mins / 60)).padStart(2, '0')}:
                      {String(countdown.mins % 60).padStart(2, '0')}:
                      {String(Math.floor(((new Date(project.expires_at).getTime() - Date.now()) % 60_000) / 1000)).padStart(2, '0')}
                    </span>
                  </div>
                )}
              </div>

              {bids.length === 0 ? (
                <div className="py-14 text-center space-y-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl mx-auto"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <Users className="h-7 w-7" style={{ color: 'rgba(255,255,255,0.2)' }} />
                  </div>
                  <p className="text-sm font-semibold text-white">No proposals yet</p>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Proposals will appear here once freelancers submit them</p>
                </div>
              ) : (
                <div>
                  {bids.map((bid, idx) => {
                    const isWinner = project.awarded_bid_id === bid.id;
                    const isNew    = newBidIds.has(bid.id);
                    const isFake   = bid.id.startsWith('fake-bid-');
                    return (
                      <div key={bid.id}
                        className="p-5 space-y-3 transition-colors duration-500"
                        style={{
                          borderTop: idx === 0 ? 'none' : '1px solid rgba(255,255,255,0.06)',
                          background: isWinner ? 'rgba(245,158,11,0.05)'
                            : isNew ? 'rgba(167,139,250,0.07)'
                            : undefined,
                        }}>
                        {/* Freelancer row */}
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-11 w-11 shrink-0 rounded-full flex items-center justify-center font-bold text-sm"
                              style={{ background: 'rgba(124,58,237,0.25)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
                              {isFake ? 'F' : (bid.profiles?.full_name || 'F')[0]}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-white truncate">Freelancer</p>
                              {!isFake && bid.profiles?.location && (
                                <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                                  <MapPin className="h-3 w-3 shrink-0" />{bid.profiles.location}
                                </p>
                              )}
                              {/* Star rating placeholder */}
                              <div className="flex items-center gap-1 mt-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className="h-3 w-3" fill={i < 4 ? '#f59e0b' : 'none'} style={{ color: '#f59e0b' }} />
                                ))}
                                <span className="text-[10px] ml-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
                                  ({Math.floor(Math.random() * 80 + 40)} reviews)
                                </span>
                              </div>
                            </div>
                          </div>
                          {/* Actions */}
                          <div className="flex items-center gap-2 shrink-0">
                            {isWinner ? (
                              <div className="flex flex-col items-end gap-2">
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                                  style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>
                                  <Trophy className="h-3 w-3" /> Awarded
                                </span>
                                {isOwner && project.escrow_status === 'pending' && (
                                  <Button size="sm" className="h-7 text-[10px] gap-1 px-3" onClick={handleFundEscrow} disabled={funding}>
                                    {funding ? <Loader2 className="h-3 w-3 animate-spin" /> : <Lock className="h-3 w-3" />}
                                    Fund Escrow
                                  </Button>
                                )}
                                {isOwner && project.escrow_status === 'funded' && (
                                  <Button size="sm" variant="outline" className="h-7 text-[10px] gap-1 px-3 border-success text-success hover:bg-success/10 hover:text-success" onClick={handleReleaseEscrow} disabled={releasing}>
                                    {releasing ? <Loader2 className="h-3 w-3 animate-spin" /> : <CheckCircle2 className="h-3 w-3" />}
                                    Release Funds
                                  </Button>
                                )}
                              </div>
                            ) : bid.status === 'rejected' ? (
                              <span className="text-xs px-2.5 py-1 rounded-full"
                                style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.35)', border: '1px solid rgba(255,255,255,0.1)' }}>
                                Not selected
                              </span>
                            ) : project.status === 'open' && isOwner && !isFake ? (
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white transition-opacity hover:opacity-80"
                                    style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}
                                    disabled={!!awarding}>
                                    {awarding === bid.id
                                      ? <><Loader2 className="h-3 w-3 animate-spin" /> Awarding…</>
                                      : <><Trophy className="h-3 w-3" /> Award</>}
                                  </button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Award this project?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      You'll award the project to <strong>this freelancer</strong> for <strong>{formatAmount(bid.proposed_price)}</strong>. All other bidders will be notified.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleAward(bid.id)}>Confirm Award</AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            ) : (
                              <button className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
                                style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.09)' }}>
                                View Profile
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Amount + Delivery grid */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-xl p-3"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                            <div className="flex items-center gap-1.5 mb-1">
                              <IndianRupee className="h-3.5 w-3.5" style={{ color: '#34d399' }} />
                              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Agreed Amount</p>
                            </div>
                            <p className="text-base font-extrabold tabular-nums" style={{ color: '#f59e0b' }}>{formatAmount(bid.proposed_price)}</p>
                          </div>
                          <div className="rounded-xl p-3"
                            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                            <div className="flex items-center gap-1.5 mb-1">
                              <Calendar className="h-3.5 w-3.5" style={{ color: '#60a5fa' }} />
                              <p className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Delivery Time</p>
                            </div>
                            <p className="text-base font-extrabold text-white tabular-nums">{bid.delivery_days} Days</p>
                          </div>
                        </div>

                        {/* Cover message & Portfolio — owner only */}
                        {isOwner && !isFake && (
                          <>
                            {bid.cover_message && (
                              <div className="rounded-xl p-4 text-sm leading-relaxed"
                                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.55)' }}>
                                {bid.cover_message}
                              </div>
                            )}
                            {bid.portfolio_url && (
                              <a href={bid.portfolio_url} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
                                style={{ color: '#a78bfa' }}>
                                <ExternalLink className="h-3.5 w-3.5" /> View Portfolio
                              </a>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Guest CTA ── */}
            {!user && project.status === 'open' && (
              <div className="relative rounded-2xl overflow-hidden"
                style={{ background: 'rgba(124,58,237,0.08)', border: '1px solid rgba(167,139,250,0.2)' }}>
                <div className="absolute inset-0 pointer-events-none"
                  style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.12) 0%,rgba(147,51,234,0.06) 100%)' }} />
                <div className="relative z-10 p-6 flex flex-col md:flex-row items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
                    style={{ background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.25)' }}>
                    <Gavel className="h-7 w-7" style={{ color: '#a78bfa' }} />
                  </div>
                  <div className="flex-1 min-w-0 text-center md:text-left">
                    <h3 className="font-bold text-base text-white">Ready to submit a proposal?</h3>
                    <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Sign in or register free to bid on this project.</p>
                  </div>
                  <div className="flex gap-2.5 shrink-0">
                    <Link to="/login">
                      <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
                        style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                        Sign In
                      </button>
                    </Link>
                    <Link to="/register">
                      <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.8)' }}>
                        Register Free
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* ── Similar Projects ── */}
            {similarProjects.length > 0 && (
              <div className="mt-8 space-y-4">
                <h3 className="text-base font-bold text-white">Similar Projects</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {similarProjects.map(sp => {
                    const isSpUrgent = isUrgent(sp.expires_at);
                    const isSpClosing = isClosingSoon(sp.expires_at);
                    return (
                      <Link to={`/freelance/${sp.id}`} key={sp.id} className="block group">
                        <div className="h-full rounded-2xl p-4 flex flex-col justify-between gap-3 transition-colors"
                          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(167,139,250,0.3)'}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)'}>
                          <div>
                            <h4 className="font-semibold text-sm text-white line-clamp-1 group-hover:text-purple-300 transition-colors">{sp.title}</h4>
                            <p className="text-sm font-bold mt-1" style={{ color: '#a78bfa' }}>
                              {formatAmount(sp.budget_min)} – {formatAmount(sp.budget_max)}
                            </p>
                          </div>
                          <div className="flex items-center justify-between mt-auto">
                            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md"
                              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                              {sp.category}
                            </span>
                            {sp.status === 'open' && sp.expires_at ? (
                              <div className={`text-xs font-bold flex items-center gap-1.5 ${isSpUrgent ? 'text-red-400 animate-pulse' : isSpClosing ? 'text-yellow-400' : 'text-purple-400'}`}>
                                <Timer className="h-3.5 w-3.5" />
                                <Countdown expiresAt={sp.expires_at} />
                              </div>
                            ) : (
                              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md"
                                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' }}>
                                {sp.status}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </MainLayout>
  );
}
