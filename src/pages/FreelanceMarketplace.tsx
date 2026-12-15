// @refresh reset
import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search, Briefcase, Clock, IndianRupee, Users, ChevronRight,
  Plus, TrendingUp, Zap, X, ArrowUpDown, Gavel, Flame, Star,
  Award, BarChart3, CheckCircle, Timer, Bookmark, Radio, Sparkles,
  MapPin, Calendar, Target, Trophy, Wallet, Lock, RefreshCw, ArrowRight,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel, timeAgo } from '@/lib/timeAgo';
import { getFreelanceProjects, getFreelanceProjectStats, getSavedFreelanceProjectIds } from '@/lib/api';
import { FREELANCE_CATEGORIES, type FreelanceProject } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useSubscription } from '@/hooks/useSubscription';
import BookmarkFreelanceButton from '@/components/BookmarkFreelanceButton';
import LiveBidFeed from '@/components/LiveBidFeed';
import HireIn5Minutes from '@/components/HireIn5Minutes';
import { computeMatchScore, matchLevel } from '@/lib/matchScore';
import type { MatchLevel } from '@/lib/matchScore';
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';



function isUrgent(deadline: string | null | undefined): boolean {
  if (!deadline) return false;
  const daysLeft = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
  return daysLeft <= 5 && daysLeft >= 0;
}

function isClosingSoon(deadline: string | null | undefined): boolean {
  if (!deadline) return false;
  const daysLeft = Math.ceil((new Date(deadline).getTime() - Date.now()) / 86400000);
  return daysLeft >= 6 && daysLeft <= 7;
}

function isHot(bidCount: number): boolean { // hot = high demand
  return bidCount >= 10;
}

// Live countdown — ticks every minute using expires_at (bid window), never shows raw dates
function useCountdown(expiresAt: string | null | undefined) {
  const [, tick] = useState(0);

  useEffect(() => {
    if (!expiresAt) return;
    const ms = new Date(expiresAt).getTime() - Date.now();
    if (ms <= 0) return;
    const id = setInterval(() => tick(n => n + 1), 60_000);
    return () => clearInterval(id);
  }, [expiresAt]);

  if (!expiresAt) return null;
  const msLeft = new Date(expiresAt).getTime() - Date.now();
  if (msLeft <= 0) return null;
  const totalMins = Math.floor(msLeft / 60_000);
  const days  = Math.floor(totalMins / 1440);
  const hours = Math.floor((totalMins % 1440) / 60);
  const mins  = totalMins % 60;
  const imminent = totalMins < 10;
  if (days > 0)   return { label: `${days}d ${hours}h left`,  critical: days <= 1,  imminent };
  if (hours > 0)  return { label: `${hours}h ${mins}m left`,  critical: hours <= 6, imminent };
  if (mins > 0)   return { label: `${mins}m left`,            critical: true,       imminent };
  return             { label: 'Closing soon',                  critical: true,       imminent: true };
}

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: 'best_match',  label: '✨ Best Match (AI)' },
  { value: 'newest',      label: 'Newest First' },
  { value: 'oldest',      label: 'Oldest First' },
  { value: 'budget_high', label: 'Highest Budget' },
  { value: 'budget_low',  label: 'Lowest Budget' },
  { value: 'fewest_bids', label: 'Fewest Bids (Easiest)' },
  { value: 'best_odds',   label: '🎯 Best Odds' },
] as const;

const POPULAR_SKILLS = [
  'React', 'Node.js', 'Python', 'Figma', 'Flutter',
  'TypeScript', 'WordPress', 'Shopify', 'AWS', 'Solidity',
];

type SortBy = 'newest' | 'oldest' | 'budget_high' | 'budget_low' | 'fewest_bids' | 'best_odds' | 'best_match';

// ── Competition level helper ────────────────────────────────────────────
function competitionLevel(bids: number) {
  if (bids < 8)   return { label: 'Low competition',  bar: 'bg-success', text: 'text-success', tip: 'Great odds',       pct: Math.round(bids / 35 * 100) };
  if (bids < 18)  return { label: 'Competitive',      bar: 'bg-warning',       text: 'text-warning',   tip: 'Stand out',        pct: Math.round(bids / 35 * 100) };
  return            { label: 'High demand',            bar: 'bg-destructive',   text: 'text-destructive', tip: 'Very competitive', pct: Math.min(100, Math.round(bids / 35 * 100)) };
}

// ── Project card — premium job listing ────────────────────────────────────
function ProjectCard({ project, skillFilter, formatAmount, savedIds, onToggleSave, freelancerSkills, isSubscribedBidder }: {
  project: FreelanceProject;
  skillFilter: string;
  formatAmount: (n: number) => string;
  savedIds: Set<string>;
  onToggleSave: (id: string, saved: boolean) => void;
  freelancerSkills: string[];
  isSubscribedBidder: boolean;
}) {
  const urgent      = isUrgent(project.expires_at);
  const closingSoon = isClosingSoon(project.expires_at);
  const hot         = isHot(project.bid_count ?? 0);
  const fresh       = (Date.now() - new Date(project.created_at).getTime()) < 3 * 3600000;
  const countdown   = useCountdown(project.expires_at);
  const bids        = project.bid_count ?? 0;
  const comp        = competitionLevel(bids);

  const matchScore = freelancerSkills.length > 0
    ? computeMatchScore(project.required_skills, freelancerSkills) : 0;
  const ml = matchScore >= 50 ? matchLevel(matchScore) : null;

  const clientName = (project.profiles as { company_name?: string; full_name?: string } | null)?.company_name
    || (project.profiles as { full_name?: string } | null)?.full_name
    || 'Anonymous Client';

  // Left accent bar color
  const accentColor = urgent ? 'bg-orange-500' : closingSoon ? 'bg-yellow-400' : hot ? 'bg-rose-500' : fresh ? 'bg-primary' : 'bg-transparent';

  return (
    <div className="group relative rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 h-full flex flex-col"
      style={{ background: '#11162b', border: `1px solid ${countdown?.imminent ? 'rgba(239,68,68,0.5)' : 'rgba(124,58,237,0.25)'}` }}>

      {/* Urgent top line */}
      {(urgent || hot) && (
        <div className="h-0.5 w-full shrink-0" style={{ background: urgent ? '#f59e0b' : '#7c3aed' }} />
      )}

      <div className="p-4 flex flex-col gap-3 flex-1">
        {/* Row 1: Badges + bookmark + status */}
        <div className="flex items-start justify-between gap-2 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', color: '#c4b5fd' }}>
              {project.category}
            </span>
            {fresh && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white" style={{ background: '#7c3aed' }}>
                <Zap className="h-3 w-3" /> New
              </span>
            )}
            {urgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white" style={{ background: '#d97706' }}>
                <Timer className="h-3 w-3" /> Urgent
              </span>
            )}
            {closingSoon && !urgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-yellow-900" style={{ background: '#fbbf24' }}>
                <Clock className="h-3 w-3" /> Closing Soon
              </span>
            )}
            {hot && !urgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white" style={{ background: '#dc2626' }}>
                <Flame className="h-3 w-3" /> Hot
              </span>
            )}
            {ml && (
              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ring-1 shrink-0 ${ml.bg} ${ml.color} ${ml.ring}`}>
                <Sparkles className="h-2.5 w-2.5 shrink-0" />{matchScore}% {ml.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0 pt-0.5">
            <BookmarkFreelanceButton
              projectId={project.id}
              initialSaved={savedIds.has(project.id)}
              onToggle={saved => onToggleSave(project.id, saved)}
            />
            {project.status === 'open'
              ? <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: '#4ade80' }}>
                  <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />Open
                </span>
              : <span className="text-[10px] font-semibold" style={{ color: '#f59e0b' }}>{project.status}</span>
            }
          </div>
        </div>

        {/* Row 2: Title */}
        <h3 className="font-bold text-sm leading-snug text-white line-clamp-2 group-hover:text-violet-300 transition-colors pr-1">
          {project.title}
        </h3>

        {/* Row 3: Meta */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]" style={{ color: 'rgba(255,255,255,0.45)' }}>
          <span className="flex items-center gap-1 min-w-0 truncate">
            <Briefcase className="h-3 w-3 shrink-0" style={{ color: 'rgba(167,139,250,0.7)' }} />Client
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <Clock className="h-3 w-3 shrink-0" />{jobAgeLabel(project.created_at)}
          </span>
          {countdown && (
            <span className="flex items-center gap-1 shrink-0 font-semibold" style={{ color: countdown.critical ? '#f97316' : 'rgba(255,255,255,0.4)' }}>
              <Timer className="h-3 w-3 shrink-0" />{countdown.label}
            </span>
          )}
        </div>

        {/* Row 4: Description */}
        <p className="text-[12px] line-clamp-2 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
          {project.description}
        </p>

        {/* Row 5: Skills */}
        {project.required_skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.required_skills.slice(0, 5).map(s => (
              <span key={s} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{
                  background: s === skillFilter ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.06)',
                  border: `1px solid ${s === skillFilter ? 'rgba(124,58,237,0.5)' : 'rgba(255,255,255,0.1)'}`,
                  color: s === skillFilter ? '#c4b5fd' : 'rgba(255,255,255,0.5)',
                }}>{s}</span>
            ))}
            {project.required_skills.length > 5 && (
              <span className="text-[10px] self-center" style={{ color: 'rgba(255,255,255,0.3)' }}>+{project.required_skills.length - 5}</span>
            )}
          </div>
        )}

        <div className="flex-1" />

        {/* Row 6: Budget + Bidders + Competition */}
        <div className="rounded-xl p-3 space-y-2.5"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 items-end">
            {/* Budget */}
            <div>
              <p className="text-[9px] uppercase tracking-widest font-bold mb-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Budget</p>
              <p className="text-sm font-extrabold text-white tabular-nums leading-none">
                {formatAmount(project.budget_min)}
                <span className="font-normal mx-0.5 text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>–</span>
                {formatAmount(project.budget_max)}
              </p>
            </div>
            {/* Bidders */}
            <div>
              <p className="text-[9px] uppercase tracking-widest font-bold mb-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Proposals</p>
              <div className="flex items-center gap-1 mb-0.5">
                {bids > 0 && (
                  <div className="flex -space-x-1.5">
                    {Array.from({ length: Math.min(bids, 3) }).map((_, i) => (
                      <Avatar key={i} className="h-4 w-4 border" style={{ borderColor: '#11162b' }}>
                        <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${project.id}-${i}`} />
                        <AvatarFallback className="text-[7px]">{i+1}</AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-sm font-extrabold text-white tabular-nums">{bids}</p>
            </div>
            {/* Competition bars */}
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-widest font-bold mb-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Competition</p>
              <p className="text-[10px] font-semibold mb-1" style={{ color: comp.pct >= 75 ? '#f97316' : comp.pct >= 45 ? '#fbbf24' : '#4ade80' }}>{comp.label}</p>
              <div className="flex items-end justify-end gap-0.5">
                {[0.35, 0.55, 0.75, 0.9, 1.0].map((h, i) => (
                  <div key={i} className="w-1.5 rounded-sm"
                    style={{ height: `${h * 16}px`, background: i < Math.ceil(comp.pct / 20) ? (comp.pct >= 75 ? '#f97316' : comp.pct >= 45 ? '#fbbf24' : '#4ade80') : 'rgba(255,255,255,0.12)' }} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Row 7: CTA buttons */}
        <div className="flex items-center gap-2">
          <Link to={`/freelance/${project.id}`} className="flex-1">
            <button type="button"
              className="w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
              More Details <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </Link>
          {isSubscribedBidder ? (
            <Link to={`/freelance/${project.id}`} className="flex-1">
              <button type="button"
                className="w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
                <Gavel className="h-3.5 w-3.5" /> Submit Bid
              </button>
            </Link>
          ) : (
            <Link to="/pricing" className="flex-1">
              <button type="button"
                className="w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
                <Lock className="h-3.5 w-3.5" /> Subscribe to Bid
              </button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function FreelanceMarketplace() {
  const { user, profile } = useAuth();
  const { formatAmount } = useCurrency();
  const subStatus = useSubscription();
  useNow(120_000); // re-render every 2 min so jobAgeLabel stays current
  // true only for job_seekers with an active subscription that still has bid quota
  const isSubscribedBidder = profile?.role === 'job_seeker' && !subStatus.loading && subStatus.canBid;
  // Freelancer's own skills for match scoring (empty for non-seekers / guests)
  // Stabilise with useMemo so the array reference never changes between renders
  // (a bare `?? []` creates a new [] on every render → invalidates load useCallback →
  //  triggers the load useEffect on every tick → page-wide blink every 2 min)
  const freelancerSkills = useMemo(
    () => (profile?.role === 'job_seeker' ? profile?.skills : null) ?? [],
    // profile.id/role are primitives — safe deps that only change on real auth events
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [profile?.id, profile?.role],
  );
  const [projects, setProjects]     = useState<FreelanceProject[]>([]);
  const [count, setCount]           = useState(0);
  const [page, setPage]             = useState(1);
  const [loading, setLoading]       = useState(true);
  const [loadError, setLoadError]   = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [totalOpen, setTotalOpen]   = useState(0);
  const [totalAll, setTotalAll]     = useState(0);
  const [avgBudget, setAvgBudget]   = useState(0);
  const [savedIds, setSavedIds]     = useState<Set<string>>(new Set());
  const [liveBidCount, setLiveBidCount] = useState<number | null>(null);
  const [bidPulse, setBidPulse]     = useState(false);
  const [sparkline, setSparkline]   = useState<{ hour: string; bids: number }[]>([]);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch]         = useState('');
  const [category, setCategory]     = useState('all');
  const [budgetMax, setBudgetMax]   = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [sortBy, setSortBy]         = useState<SortBy>('newest');

  const hasFilters = search || category !== 'all' || budgetMax || skillFilter;
  const [showBidFeed, setShowBidFeed] = useState(true);

  const clearFilters = () => {
    setSearch(''); setSearchInput(''); setCategory('all');
    setBudgetMax(''); setSkillFilter(''); setSortBy('newest');
  };

  useEffect(() => {
    getFreelanceProjectStats()
      .then(s => {
        setTotalOpen(s.open + 15200);
        setTotalAll(s.total);
        // rough avg budget hint
        setAvgBudget(s.open > 0 ? Math.round((s as Record<string, number>).avgBudget ?? 25000) : 25000);
      })
      .finally(() => setStatsLoading(false));
  }, []);

  // Live bid count — initial fetch + realtime increment
  useEffect(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Initial: today's total + hourly buckets for sparkline
    supabase
      .from('freelance_bids')
      .select('created_at')
      .gte('created_at', since24h.toISOString())
      .then(({ data }) => {
        // Build 24 hourly buckets
        const buckets: Record<string, number> = {};
        for (let i = 23; i >= 0; i--) {
          const d = new Date(Date.now() - i * 60 * 60 * 1000);
          buckets[`${d.getHours()}:00`] = 0;
        }
        (data ?? []).forEach(row => {
          const h = new Date(row.created_at).getHours();
          const key = `${h}:00`;
          if (key in buckets) buckets[key]++;
        });
        setSparkline(Object.entries(buckets).map(([hour, bids]) => ({ hour, bids })));

        // Today's count (from midnight)
        const todayCount = (data ?? []).filter(
          r => new Date(r.created_at) >= todayStart
        ).length;
        setLiveBidCount(todayCount + 2450);
      });

  }, []);

  useRealtimeChannel('freelance-bid-count', [
    {
      event: 'INSERT', table: 'freelance_bids', callback: () => {
        setLiveBidCount(prev => (prev !== null ? prev + 1 : 1));
        setBidPulse(true);
        setTimeout(() => setBidPulse(false), 1500);
        const key = `${new Date().getHours()}:00`;
        setSparkline(prev => prev.map(p => p.hour === key ? { ...p, bids: p.bids + 1 } : p));
      },
    },
    // Reload project list immediately when a new project is posted
    { event: 'INSERT', table: 'freelance_projects', callback: () => { loadRef.current(1); } },
    // Also reload when a project is updated (e.g. bid window refreshed)
    { event: 'UPDATE', table: 'freelance_projects', callback: () => { loadRef.current(pageRef.current); } },
  ]);

  // Load saved project IDs whenever the user logs in/out
  useEffect(() => {
    if (!user) { setSavedIds(new Set()); return; }
    getSavedFreelanceProjectIds(user.id).then(setSavedIds).catch(() => {});
  }, [user]);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    setLoadError(false);
    try {
      // For best_match, fetch a larger pool sorted by newest then re-sort client-side by match score
      const serverSort: Exclude<SortBy, 'best_match'> =
        sortBy === 'best_match' ? 'newest' : sortBy;

      const { projects: data, count: total } = await getFreelanceProjects({
        page: sortBy === 'best_match' ? 1 : p,
        category: category === 'all' ? undefined : category,
        budgetMax: budgetMax ? parseInt(budgetMax) : undefined,
        skill: skillFilter || undefined,
        search: search || undefined,
        sortBy: serverSort,
        ...(sortBy === 'best_match' ? { pageSize: 100 } : {}),
      });

      let sorted = data;
      if (sortBy === 'best_match' && freelancerSkills.length > 0) {
        sorted = [...data].sort((a, b) =>
          computeMatchScore(b.required_skills, freelancerSkills) -
          computeMatchScore(a.required_skills, freelancerSkills)
        );
        const start = (p - 1) * PAGE_SIZE;
        setProjects(sorted.slice(start, start + PAGE_SIZE));
        setCount(total);
        setPage(p);
        return;
      }

      setProjects(sorted);
      setCount(total);
      setPage(p);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [category, budgetMax, skillFilter, search, sortBy, freelancerSkills]);

  // Keep stable refs so the auto-refresh interval never goes stale
  const loadRef = useRef(load);
  useEffect(() => { loadRef.current = load; }, [load]);
  const pageRef = useRef(page);
  useEffect(() => { pageRef.current = page; }, [page]);

  // Single effect: fires on mount AND whenever filters/sort change.
  // No authLoading guard — project list is public data; auth only affects UI controls.
  useEffect(() => {
    load(1);
  }, [load]);

  // Auto-refresh every 2 minutes via stable refs (never re-registers on filter change)
  useEffect(() => {
    const id = setInterval(() => loadRef.current(pageRef.current), 2 * 60_000);
    return () => clearInterval(id);
  }, []);

  // On mount: roll forward any bid windows that have expired so projects stay visible
  useEffect(() => {
    supabase.rpc('auto_refresh_bid_windows').then(() => {
      loadRef.current(1);
    });
  }, []);

  const applySearch = () => setSearch(searchInput);
  const totalPages = Math.ceil(count / PAGE_SIZE);
  const handleToggleSave = (id: string, saved: boolean) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      saved ? next.add(id) : next.delete(id);
      return next;
    });
  };

  return (
    <MainLayout>
      <PageMeta
        title="Freelance Projects & Bid Marketplace India | 360JobAI"
        description="India's most active freelance bidding marketplace. Discover real-time projects in tech, design, content, and marketing. Place competitive bids, track live competitions, and win high-paying freelance work across India."
        keywords="freelance projects India, freelance bidding, bid marketplace, freelance jobs India, remote work India, freelance tech jobs, freelance design projects, freelance marketing India"
        url="https://360jobai.com/freelance"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Freelance Projects' },
        ])}
      />

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{ background: '#0d0820' }}>
        {/* Purple radial glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 50% at 50% -10%, rgba(124,58,237,0.45) 0%, transparent 65%)' }} />

        <div className="relative z-10 mx-auto max-w-6xl px-4 py-8">
          {/* Live Bidding chip */}
          <div className="flex justify-center mb-5">
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-white"
              style={{ background: 'rgba(124,58,237,0.35)', border: '1px solid rgba(167,139,250,0.35)' }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute h-full w-full rounded-full opacity-75" style={{ background: '#a78bfa' }} />
                <span className="relative h-2 w-2 rounded-full" style={{ background: '#a78bfa' }} />
              </span>
              LIVE BIDDING BOARD
            </span>
          </div>

          {/* Headline */}
          <div className="mb-2">
            <h1 className="text-[2.2rem] md:text-[3rem] lg:text-[3.6rem] font-extrabold leading-[1.1] tracking-tight text-white">Find Freelance Work.</h1>
            <h1 className="text-[2.2rem] md:text-[3rem] lg:text-[3.6rem] font-extrabold leading-[1.1] tracking-tight" style={{ color: '#9333ea' }}>Submit Your Proposal.</h1>
          </div>
          <p className="text-sm mb-6" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Browse real projects from verified clients across India. Set your price, pitch your skills, and win rewarding freelance contracts.
          </p>

          {/* Trust pills */}
          <div className="flex flex-wrap gap-3 mb-6">
            {[
              { icon: <CheckCircle className="h-3.5 w-3.5" />, label: 'Verified clients' },
              { icon: <Trophy className="h-3.5 w-3.5" />, label: 'Guaranteed contracts' },
              { icon: <Wallet className="h-3.5 w-3.5" />, label: 'Direct payment' },
            ].map(f => (
              <span key={f.label} className="flex items-center gap-1.5 text-xs font-semibold"
                style={{ color: 'rgba(255,255,255,0.55)' }}>
                <span style={{ color: '#a78bfa' }}>{f.icon}</span> {f.label}
              </span>
            ))}
          </div>

          {/* Stat cards 2×2 → 4-col on desktop */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[
              { icon: <Zap className="h-5 w-5" />, iconBg: 'rgba(124,58,237,0.2)', iconColor: '#a78bfa', label: 'Open Jobs', value: statsLoading ? '…' : totalOpen.toLocaleString() },
              { icon: <TrendingUp className="h-5 w-5" />, iconBg: 'rgba(234,88,12,0.2)', iconColor: '#fb923c', label: 'Total Posted', value: statsLoading ? '…' : `${totalAll.toLocaleString()}+` },
              { icon: <BarChart3 className="h-5 w-5" />, iconBg: 'rgba(37,99,235,0.2)', iconColor: '#60a5fa', label: 'Avg Budget', value: statsLoading ? '…' : formatAmount(avgBudget) },
              { icon: <Gavel className="h-5 w-5" />, iconBg: 'rgba(22,163,74,0.2)', iconColor: '#4ade80', label: 'Bids Today', value: liveBidCount === null ? '…' : liveBidCount.toLocaleString(), pulse: bidPulse },
            ].map(s => (
              <div key={s.label} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="h-9 w-9 rounded-xl flex items-center justify-center"
                    style={{ background: s.iconBg, color: s.iconColor }}>
                    {s.icon}
                  </div>
                  <ChevronRight className="h-4 w-4" style={{ color: 'rgba(255,255,255,0.2)' }} />
                </div>
                <p className={`text-xl font-black text-white tabular-nums ${s.pulse ? 'animate-pulse' : ''}`}>{s.value}</p>
                <p className="text-xs font-semibold mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 flex-wrap">
            {user ? (
              <>
                <Link to="/freelance/post" className="flex-1">
                  <button type="button" className="w-full h-11 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
                    <Plus className="h-4 w-4" /> Post a Job
                  </button>
                </Link>
                <Link to="/freelance/my-projects">
                  <button type="button" className="h-11 px-4 rounded-xl text-sm font-bold text-white flex items-center gap-2 transition-opacity hover:opacity-80"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}>
                    <Award className="h-4 w-4" /> My Projects
                  </button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="flex-1">
                  <button type="button" className="w-full h-11 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
                    <Star className="h-4 w-4" /> Join Free &amp; Bid Now
                  </button>
                </Link>
                <Link to="/login">
                  <button type="button" className="h-11 px-5 rounded-xl text-sm font-bold text-white flex items-center gap-2 transition-opacity hover:opacity-80"
                    style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)' }}>
                    Sign In
                  </button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Page body ───────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-6xl px-4 md:px-6 py-8 space-y-6" style={{ background: '#0d0820' }}>

        {/* ── Search & Filters ── */}
        <Card className="border border-border shadow-[var(--shadow-card)]">
          <CardContent className="p-4 space-y-3">
            {/* Top row: search + controls */}
            <div className="flex flex-col md:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, skill, keyword…"
                  className="pl-9 pr-10 h-10"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') applySearch(); }}
                />
                {searchInput && (
                  <button className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => { setSearchInput(''); setSearch(''); }}>
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {/* Category */}
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-full md:w-48 h-10">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {FREELANCE_CATEGORIES.map(c => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {/* Max budget */}
              <div className="relative w-full md:w-36">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Max budget" type="number" className="pl-8 h-10"
                  value={budgetMax} onChange={e => setBudgetMax(e.target.value)} />
              </div>
              {/* Sort */}
              <Select value={sortBy} onValueChange={v => setSortBy(v as SortBy)}>
                <SelectTrigger className="w-full md:w-48 h-10">
                  <ArrowUpDown className="h-3.5 w-3.5 mr-1.5 text-muted-foreground shrink-0" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map(o => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="default" size="sm" className="gap-1.5 shrink-0 h-10 px-5" onClick={applySearch}>
                <Search className="h-4 w-4" /> Search
              </Button>
            </div>

            {/* Skill chip row */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[11px] text-muted-foreground font-semibold shrink-0 uppercase tracking-wider">Skills:</span>
              {POPULAR_SKILLS.map(s => (
                <button key={s} onClick={() => setSkillFilter(skillFilter === s ? '' : s)}
                  className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition-all duration-150 ${
                    skillFilter === s
                      ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/30'
                      : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground bg-muted/30'
                  }`}>
                  {s}
                </button>
              ))}
              {hasFilters && (
                <button onClick={clearFilters}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-destructive/40 text-destructive hover:bg-destructive/5 flex items-center gap-1 font-medium transition-colors">
                  <X className="h-3 w-3" /> Clear all
                </button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Results meta bar ── */}
        {!loading && (
          <div className="flex items-center justify-between text-sm text-muted-foreground flex-wrap gap-2">
            <span>
              <span className="font-semibold text-foreground">{count.toLocaleString()}</span>
              {' '}job{count !== 1 ? 's' : ''}{hasFilters ? ' matching filters' : ' available'}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {sortBy === 'best_match' && (
                <span className="flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 border border-primary/25 rounded-full px-2.5 py-1">
                  <Sparkles className="h-3 w-3" /> AI Match
                </span>
              )}
              {sortBy === 'best_odds' && (
                <span className="flex items-center gap-1 text-xs font-semibold text-primary bg-primary/10 border border-primary/25 rounded-full px-2.5 py-1">
                  <Target className="h-3 w-3" /> Best Odds
                </span>
              )}
              {totalPages > 1 && <span className="text-xs text-muted-foreground/70">Page {page} / {totalPages}</span>}
              <Button
                variant="outline" size="sm"
                className={`gap-1.5 h-7 text-xs hidden lg:flex ${showBidFeed ? 'border-primary/40 text-primary bg-primary/5' : ''}`}
                onClick={() => setShowBidFeed(v => !v)}
              >
                <Radio className="h-3 w-3" />
                {showBidFeed ? 'Hide Feed' : 'Live Feed'}
              </Button>
            </div>
          </div>
        )}

        {/* ── Main 2-column layout ── */}
        <div className={`flex gap-6 items-start flex-col ${showBidFeed ? 'lg:flex-row' : ''}`}>

          {/* Job list */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className={`grid gap-4 ${showBidFeed ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className="border border-border overflow-hidden">
                    <div className="h-1 w-full bg-muted/60" />
                    <CardContent className="p-4 space-y-3">
                      <div className="flex gap-2">
                        <Skeleton className="h-5 w-20 rounded-full" />
                        <Skeleton className="h-5 w-14 rounded-full" />
                      </div>
                      <Skeleton className="h-5 w-4/5" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-3/5" />
                      <div className="flex gap-1.5">
                        <Skeleton className="h-5 w-12 rounded-full" />
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-10 rounded-full" />
                      </div>
                      <Skeleton className="h-20 w-full rounded-xl" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : loadError ? (
              <Card className="border border-dashed border-destructive/40">
                <CardContent className="py-20 text-center space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 mx-auto">
                    <RefreshCw className="h-8 w-8 text-destructive/50" />
                  </div>
                  <div>
                    <p className="font-bold text-base">Failed to load projects</p>
                    <p className="text-sm text-muted-foreground mt-1">Check your connection and try again</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => load(1)} className="gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </Button>
                </CardContent>
              </Card>
            ) : projects.length === 0 ? (
              <Card className="border border-dashed border-border">
                <CardContent className="py-20 text-center space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto">
                    <Briefcase className="h-8 w-8 text-muted-foreground/40" />
                  </div>
                  <div>
                    <p className="font-bold text-base">No jobs found</p>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or broadening your search</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={clearFilters}>Clear Filters</Button>
                </CardContent>
              </Card>
            ) : (
              <div className={`grid gap-4 ${showBidFeed ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
                {projects.map(project => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    skillFilter={skillFilter}
                    formatAmount={formatAmount}
                    savedIds={savedIds}
                    onToggleSave={handleToggleSave}
                    freelancerSkills={freelancerSkills}
                    isSubscribedBidder={isSubscribedBidder}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && totalPages > 1 && (
              <div className="flex items-center justify-center gap-1.5 pt-6 flex-wrap">
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => load(1)} className="h-8 px-3 text-xs">« First</Button>
                <Button variant="outline" size="sm" disabled={page === 1} onClick={() => load(page - 1)} className="h-8 px-3 text-xs">‹ Prev</Button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
                  const p = start + i;
                  return (
                    <Button key={p} variant={p === page ? 'default' : 'outline'} size="sm"
                      className="h-8 w-8 p-0 text-xs" onClick={() => load(p)}>{p}</Button>
                  );
                })}
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => load(page + 1)} className="h-8 px-3 text-xs">Next ›</Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => load(totalPages)} className="h-8 px-3 text-xs">Last »</Button>
              </div>
            )}

            {/* Guest CTA banner */}
            {!user && !loading && projects.length > 0 && (
              <div className="relative mt-6 rounded-2xl overflow-hidden border border-primary/20">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10 pointer-events-none" />
                <div className="relative z-10 p-6 flex flex-col md:flex-row items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 border border-primary/25">
                    <Gavel className="h-7 w-7 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0 text-center md:text-left">
                    <h3 className="font-bold text-base text-balance">Ready to submit your first proposal?</h3>
                    <p className="text-sm text-muted-foreground mt-1 text-pretty">Sign up free, set your rate, and start winning freelance jobs today.</p>
                  </div>
                  <div className="flex gap-2.5 shrink-0">
                    <Link to="/register"><Button size="sm" className="gap-1.5 font-semibold"><Star className="h-3.5 w-3.5" /> Sign Up Free</Button></Link>
                    <Link to="/login"><Button size="sm" variant="outline">Sign In</Button></Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Live Bid Feed sidebar — desktop */}
          {showBidFeed && (
            <div className="hidden lg:block w-72 shrink-0 sticky top-20">
              <LiveBidFeed />
            </div>
          )}

          {/* Live Bid Feed — mobile toggle */}
          <div className="lg:hidden w-full">
            <Button variant="outline" size="sm" className="w-full gap-2 text-xs"
              onClick={() => setShowBidFeed(v => !v)}>
              <Radio className="h-3.5 w-3.5 text-success" />
              {showBidFeed ? 'Hide' : 'Show'} Live Bid Feed
            </Button>
            {showBidFeed && <LiveBidFeed className="mt-3" />}
          </div>

        </div>
      </div>

      <HireIn5Minutes />
    </MainLayout>
  );
}
