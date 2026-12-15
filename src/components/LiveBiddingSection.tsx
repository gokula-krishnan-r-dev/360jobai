import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getLiveBiddingJobs } from '@/lib/api';
import type { FreelanceProject } from '@/types/types';
import {
  Gavel, Zap, Clock, Users, ArrowRight,
  RefreshCw, Timer, Flame, Lock, ChevronRight,
  Briefcase,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useSubscription } from '@/hooks/useSubscription';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel } from '@/lib/timeAgo';
import BookmarkFreelanceButton from '@/components/BookmarkFreelanceButton';

// ── Constants ──────────────────────────────────────────────────────────────
const REFRESH_INTERVAL = 300; // 5 minutes

// ── Helpers ────────────────────────────────────────────────────────────────
function isUrgent(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false;
  const minsLeft = (new Date(expiresAt).getTime() - Date.now()) / 60_000;
  return minsLeft <= 15 && minsLeft >= 0;
}

function isClosingSoon(expiresAt: string | null | undefined): boolean {
  if (!expiresAt) return false;
  const minsLeft = (new Date(expiresAt).getTime() - Date.now()) / 60_000;
  return minsLeft > 15 && minsLeft <= 30;
}

function isHot(bidCount: number): boolean {
  return bidCount >= 10;
}

function competitionLevel(bids: number) {
  if (bids < 8)  return { label: 'Low competition', bar: 'bg-success', text: 'text-success', tip: 'Great odds',       pct: Math.round(bids / 35 * 100) };
  if (bids < 18) return { label: 'Competitive',     bar: 'bg-warning',   text: 'text-warning',   tip: 'Stand out',        pct: Math.round(bids / 35 * 100) };
  return           { label: 'High demand',           bar: 'bg-rose-500',    text: 'text-rose-500',    tip: 'Very competitive', pct: Math.min(100, Math.round(bids / 35 * 100)) };
}

function useCountdown(expiresAt: string | null | undefined) {
  const getMs = () => expiresAt ? new Date(expiresAt).getTime() - Date.now() : null;
  const [msLeft, setMsLeft] = useState<number | null>(getMs);

  useEffect(() => {
    if (!expiresAt) return;
    const ms = getMs();
    if (ms === null || ms <= 0) return;
    const id = setInterval(() => setMsLeft(getMs()), 1000);
    return () => clearInterval(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt]);

  if (msLeft === null || msLeft <= 0) {
    // If expired, simulate 5m restart to prevent empty UI before DB cron job kicks in
    return { label: `5m left`, critical: true, imminent: true };
  }
  const totalSecs = Math.floor(msLeft / 1000);
  const totalMins = Math.floor(totalSecs / 60);
  const days  = Math.floor(totalSecs / 86400);
  const hours = Math.floor((totalSecs % 86400) / 3600);
  const mins  = Math.floor((totalSecs % 3600) / 60);
  const imminent = totalMins < 10;
  if (days > 0)  return { label: `${days}d ${hours}h left`,  critical: days <= 1,  imminent };
  if (hours > 0) return { label: `${hours}h ${mins}m left`,  critical: hours <= 6, imminent };
  if (mins === 0) return { label: `< 1m left`, critical: true, imminent: true };
  return          { label: `${mins}m left`,                   critical: true,       imminent: true };
}

// ── Dark bid card — matches reference screenshot ────────────────────────────
function BidJobCard({
  project, savedIds, onToggleSave, isSubscribedBidder,
}: {
  project: FreelanceProject;
  savedIds: Set<string>;
  onToggleSave: (id: string, saved: boolean) => void;
  isSubscribedBidder: boolean;
}) {
  const urgent      = isUrgent(project.expires_at);
  const closingSoon = isClosingSoon(project.expires_at);
  const hot         = isHot(project.bid_count ?? 0);
  const fresh       = (Date.now() - new Date(project.created_at).getTime()) < 3 * 3600000;
  const countdown   = useCountdown(project.expires_at);
  const bids        = project.bid_count ?? 0;
  const comp        = competitionLevel(bids);
  const { formatAmount } = useCurrency();

  const clientName = (project.profiles as { company_name?: string; full_name?: string } | null)?.company_name
    || (project.profiles as { full_name?: string } | null)?.full_name
    || 'Anonymous Client';

  // Bar segments for competition visual (like reference's bar chart icon)
  const barSegments = [0.35, 0.55, 0.75, 0.9, 1.0];
  const filled = Math.ceil(comp.pct / 20);

  return (
    <div className="group relative rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      style={{ background: '#11162b', border: '1px solid rgba(124,58,237,0.25)' }}>

      {/* Top highlight line for urgent/hot */}
      {(urgent || hot) && (
        <div className="h-0.5 w-full" style={{ background: urgent ? '#f59e0b' : '#7c3aed' }} />
      )}

      <div className="p-4 space-y-3">
        {/* Row 1: Category + Urgent + Bookmark + Open */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            {/* Category pill */}
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', color: '#c4b5fd' }}>
              {project.category}
            </span>
            {/* Urgent / closing badge */}
            {urgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                style={{ background: '#d97706' }}>
                <Zap className="h-3 w-3" /> Urgent
              </span>
            )}
            {closingSoon && !urgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-yellow-900"
                style={{ background: '#fbbf24' }}>
                <Clock className="h-3 w-3" /> Closing Soon
              </span>
            )}
            {hot && !urgent && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                style={{ background: '#dc2626' }}>
                <Flame className="h-3 w-3" /> Hot
              </span>
            )}
            {fresh && !urgent && !closingSoon && !hot && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                style={{ background: '#7c3aed' }}>
                <Zap className="h-3 w-3" /> New
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <BookmarkFreelanceButton
              projectId={project.id}
              initialSaved={savedIds.has(project.id)}
              onToggle={saved => onToggleSave(project.id, saved)}
            />
            {project.status === 'open'
              ? <span className="flex items-center gap-1 text-xs font-bold" style={{ color: '#4ade80' }}>
                  <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />
                  Open
                </span>
              : <span className="text-xs font-semibold" style={{ color: '#f59e0b' }}>{project.status}</span>
            }
          </div>
        </div>

        {/* Row 2: Title */}
        <Link to={`/freelance/${project.id}`}>
          <h3 className="font-bold text-sm leading-snug text-white line-clamp-2 hover:text-violet-300 transition-colors">
            {project.title}
          </h3>
        </Link>

        {/* Row 3: Client · Time · Countdown */}
        <div className="flex items-center gap-3 flex-wrap text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
          <span className="flex items-center gap-1">
            <Briefcase className="h-3 w-3 shrink-0" style={{ color: 'rgba(167,139,250,0.7)' }} />
            {clientName}
          </span>
          <span className="flex items-center gap-1 shrink-0">
            <Clock className="h-3 w-3 shrink-0" />
            {jobAgeLabel(project.created_at)}
          </span>
          {countdown && (
            <span className="flex items-center gap-1 shrink-0 font-semibold" style={{ color: countdown.critical ? '#f97316' : 'rgba(255,255,255,0.4)' }}>
              <Timer className="h-3 w-3 shrink-0" />
              {countdown.label}
            </span>
          )}
        </div>

        {/* Row 4: Description */}
        <p className="text-xs line-clamp-2 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
          {project.description}
        </p>

        {/* Row 5: Skills */}
        {project.required_skills && project.required_skills.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {project.required_skills.slice(0, 4).map(s => (
              <span key={s} className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }}>
                {s}
              </span>
            ))}
            {project.required_skills.length > 4 && (
              <span className="text-[10px] self-center" style={{ color: 'rgba(255,255,255,0.3)' }}>+{project.required_skills.length - 4}</span>
            )}
          </div>
        )}

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

        {/* Row 6: Budget + Joined + Competition */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 items-end">
          {/* Budget */}
          <div>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>BUDGET</p>
            <p className="text-base font-extrabold text-white tabular-nums leading-none">
              {formatAmount(project.budget_min)}
              <span className="text-xs font-normal mx-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>–</span>
              {formatAmount(project.budget_max)}
            </p>
            {bids >= 18 && (
              <span className="flex items-center gap-1 text-[10px] font-bold mt-1" style={{ color: '#f97316' }}>
                <Flame className="h-3 w-3" /> High demand
              </span>
            )}
          </div>

          {/* Joined */}
          <div>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>JOINED</p>
            <div className="flex items-center gap-1">
              {bids > 0 && (
                <div className="flex -space-x-1.5">
                  {Array.from({ length: Math.min(bids, 3) }).map((_, i) => (
                    <Avatar key={i} className="h-5 w-5 border" style={{ borderColor: '#11162b' }}>
                      <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${project.id}-${i}`} />
                      <AvatarFallback className="text-[8px]">{i+1}</AvatarFallback>
                    </Avatar>
                  ))}
                  {bids > 3 && (
                    <div className="h-5 w-5 rounded-full flex items-center justify-center text-[8px] font-bold"
                      style={{ background: 'rgba(124,58,237,0.5)', color: '#c4b5fd', border: '1px solid #11162b' }}>
                      +{bids - 3}
                    </div>
                  )}
                </div>
              )}
            </div>
            <p className="text-base font-extrabold text-white tabular-nums mt-0.5">{bids} <span className="text-[10px] font-normal" style={{ color: 'rgba(255,255,255,0.4)' }}>Bidders</span></p>
          </div>

          {/* Competition bar-chart icon */}
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>Competition</p>
            <p className="text-[10px] font-semibold mb-1.5" style={{ color: comp.pct >= 75 ? '#f97316' : comp.pct >= 45 ? '#fbbf24' : '#4ade80' }}>
              {comp.label}
            </p>
            <div className="flex items-end justify-end gap-0.5">
              {barSegments.map((h, i) => (
                <div key={i} className="w-1.5 rounded-sm"
                  style={{ height: `${h * 18}px`, background: i < filled ? (comp.pct >= 75 ? '#f97316' : comp.pct >= 45 ? '#fbbf24' : '#4ade80') : 'rgba(255,255,255,0.12)' }} />
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

        {/* Row 7: CTA buttons */}
        <div className="flex items-center gap-2">
          <Link to={`/freelance/${project.id}`} className="flex-1">
            <button type="button"
              className="w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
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

// ── Main Section ───────────────────────────────────────────────────────────
export default function LiveBiddingSection() {
  const { profile } = useAuth();
  const subStatus = useSubscription();
  const isSubscribedBidder = profile?.role === 'job_seeker' && !subStatus.loading && subStatus.canBid;

  const [projects, setProjects]         = useState<FreelanceProject[]>([]);
  const [newIds, setNewIds]             = useState<Set<string>>(new Set());
  const [loading, setLoading]           = useState(true);
  const [countdown, setCountdown]       = useState(REFRESH_INTERVAL);
  const [joiningCount, setJoiningCount] = useState(20);
  const [savedIds, setSavedIds]         = useState<Set<string>>(new Set());
  const countdownRef                    = useRef<ReturnType<typeof setInterval> | null>(null);
  useNow(120_000);

  const fetchProjects = useCallback(async (isFirst = false) => {
    try {
      const data = await getLiveBiddingJobs(8);
      setProjects(prev => {
        const prevSet = new Set(prev.map(p => p.id));
        const freshIds = new Set<string>();
        data.forEach(p => { if (!prevSet.has(p.id)) freshIds.add(p.id); });
        if (!isFirst) setNewIds(freshIds);
        return data;
      });
    } catch { /* silent */ } finally {
      if (isFirst) setLoading(false);
    }
  }, []);

  useEffect(() => { fetchProjects(true); }, [fetchProjects]);

  useEffect(() => {
    setCountdown(REFRESH_INTERVAL);
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          fetchProjects(false);
          setJoiningCount(n => Math.max(15, Math.min(35, n + Math.floor(Math.random() * 7) - 3)));
          return REFRESH_INTERVAL;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
  }, [fetchProjects]);

  useEffect(() => {
    if (newIds.size === 0) return;
    const t = setTimeout(() => setNewIds(new Set()), 30_000);
    return () => clearTimeout(t);
  }, [newIds]);

  const pct = Math.round(((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100);

  // Format countdown MM:SS
  const countdownMM = String(Math.floor(countdown / 60)).padStart(2, '0');
  const countdownSS = String(countdown % 60).padStart(2, '0');

  return (
    <section style={{ background: '#0d0820' }}>
      <div className="mx-auto w-full max-w-screen-xl px-6 md:px-10 py-8">

        {/* ── Live Bidding Banner ── */}
        <div className="relative rounded-2xl overflow-hidden mb-6"
          style={{ background: 'linear-gradient(135deg,#1a0a3a 0%,#2d1060 50%,#1a1040 100%)', minHeight: 100 }}>
          {/* Stars/glow background */}
          <div className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 90% 120% at 80% 50%, rgba(167,139,250,0.25) 0%, transparent 70%)' }} />
          {/* Rocket illustration placeholder — right side */}
          <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-90 pointer-events-none"
            aria-hidden="true" style={{ fontSize: 56 }}>🚀</div>

          <div className="relative z-10 p-5">
            {/* Live Bidding chip */}
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 mb-3 text-xs font-bold text-white"
              style={{ background: 'rgba(124,58,237,0.6)', border: '1px solid rgba(167,139,250,0.4)' }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute h-full w-full rounded-full opacity-75" style={{ background: '#a78bfa' }} />
                <span className="relative h-2 w-2 rounded-full" style={{ background: '#a78bfa' }} />
              </span>
              LIVE BIDDING
            </div>

            {/* Joining row */}
            <div className="flex items-center gap-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-white tabular-nums">{joiningCount}</span>
                <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.55)' }}>joining now</span>
              </div>
              {/* Avatar stack */}
              <div className="flex items-center gap-1.5">
                <div className="flex -space-x-2">
                  {['👩','👨','👧','🧑'].map((emoji, i) => (
                    <div key={i} className="h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm"
                      style={{ background: ['#7c3aed','#2563eb','#64748b','#f59e0b'][i], borderColor: '#1a0a3a' }}>
                      {emoji}
                    </div>
                  ))}
                </div>
                <div className="h-8 rounded-full px-2 flex items-center text-xs font-bold"
                  style={{ background: 'rgba(124,58,237,0.4)', border: '1px solid rgba(167,139,250,0.3)', color: '#c4b5fd' }}>
                  +16
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Section header: Bids This Week ── */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-white mb-1">Bids This Week</h2>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Freelance &amp; contract projects posted this week — bid now or subscribe to unlock.
            </p>
          </div>
          {/* Refresh controls */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Timer className="h-3.5 w-3.5 shrink-0" style={{ color: '#a78bfa' }} />
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider" style={{ color: 'rgba(255,255,255,0.35)' }}>Next refresh in</p>
                <p className="text-base font-black text-white tabular-nums leading-none">{countdownMM}:{countdownSS}</p>
              </div>
              {/* SVG ring */}
              <svg className="-rotate-90 h-8 w-8 shrink-0" viewBox="0 0 32 32">
                <circle cx="16" cy="16" r="12" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <circle cx="16" cy="16" r="12" fill="none" stroke="#7c3aed" strokeWidth="3"
                  strokeDasharray={`${75.4 * pct / 100} 75.4`} strokeLinecap="round"
                  className="transition-all duration-1000" />
              </svg>
            </div>
            <button type="button"
              className="h-10 px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 text-white transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}
              onClick={() => { fetchProjects(false); setCountdown(REFRESH_INTERVAL); }}>
              <RefreshCw className="h-3.5 w-3.5" /> Refresh Now
            </button>
          </div>
        </div>

        {/* New-job toast */}
        {newIds.size > 0 && (
          <div className="mb-4 flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white animate-in fade-in slide-in-from-top-1"
            style={{ background: 'rgba(124,58,237,0.25)', border: '1px solid rgba(124,58,237,0.4)' }}>
            <Zap className="h-4 w-4 shrink-0 text-violet-300" />
            {newIds.size} new project{newIds.size === 1 ? '' : 's'} just appeared!
          </div>
        )}

        {/* Cards grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl p-4 space-y-3 animate-pulse" style={{ background: '#11162b' }}>
                <div className="flex gap-2">
                  <Skeleton className="h-6 w-24 rounded-full bg-white/10" />
                  <Skeleton className="h-6 w-16 rounded-full bg-white/10" />
                </div>
                <Skeleton className="h-5 w-4/5 bg-white/10" />
                <Skeleton className="h-4 w-full bg-white/10" />
                <Skeleton className="h-16 w-full rounded-xl bg-white/10" />
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <Gavel className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(255,255,255,0.15)' }} />
            <p className="font-semibold text-white">No open bids this week</p>
            <p className="text-sm mt-1 mb-4" style={{ color: 'rgba(255,255,255,0.4)' }}>New projects are posted frequently — check back soon.</p>
            <Link to="/freelance">
              <button type="button" className="h-10 px-5 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
                Browse All Projects <ArrowRight className="h-4 w-4 inline ml-1" />
              </button>
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {projects.map(p => (
                <BidJobCard
                  key={p.id}
                  project={p}
                  savedIds={savedIds}
                  onToggleSave={(id, saved) => setSavedIds(prev => {
                    const next = new Set(prev);
                    saved ? next.add(id) : next.delete(id);
                    return next;
                  })}
                  isSubscribedBidder={isSubscribedBidder}
                />
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link to="/freelance">
                <button type="button" className="h-12 px-8 rounded-xl font-bold text-white inline-flex items-center gap-2 transition-opacity hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
                  <Gavel className="h-4 w-4" /> View All Bids This Week <ArrowRight className="h-4 w-4" />
                </button>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
