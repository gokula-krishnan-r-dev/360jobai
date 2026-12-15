import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import LazyImage from '@/components/ui/LazyImage';
import { Trophy, TrendingUp, RefreshCw, Crown, Medal, Award, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/db/supabase';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useNow } from '@/hooks/useNow';
import { timeAgo } from '@/lib/timeAgo';

type Period = 'daily';

interface Earner {
  freelancer_id: string;
  full_name: string | null;
  avatar_url: string | null;
  skills: string[] | null;
  bid_count: number;
  total_earned: number;
  last_bid_at: string;
}

// Fallback earners shown when DB view returns 0 results (demo / pre-launch)
const FALLBACK_EARNERS: Earner[] = [
  { freelancer_id: 'demo-01', full_name: 'Arjun Sharma',    avatar_url: 'https://ui-avatars.com/api/?name=Arjun+Sharma&background=6366f1&color=fff&bold=true&rounded=true', skills: ['React', 'Node.js', 'TypeScript'],         bid_count: 18, total_earned: 247000, last_bid_at: new Date(Date.now() - 1 * 3600000).toISOString() },
  { freelancer_id: 'demo-02', full_name: 'Priya Nair',      avatar_url: 'https://ui-avatars.com/api/?name=Priya+Nair&background=8b5cf6&color=fff&bold=true&rounded=true',   skills: ['Python', 'Machine Learning', 'NLP'],    bid_count: 14, total_earned: 198500, last_bid_at: new Date(Date.now() - 2 * 3600000).toISOString() },
  { freelancer_id: 'demo-03', full_name: 'Vikram Reddy',    avatar_url: 'https://ui-avatars.com/api/?name=Vikram+Reddy&background=7c3aed&color=fff&bold=true&rounded=true',  skills: ['Java', 'Spring Boot', 'AWS'],           bid_count: 12, total_earned: 183000, last_bid_at: new Date(Date.now() - 3 * 3600000).toISOString() },
  { freelancer_id: 'demo-04', full_name: 'Sneha Patel',     avatar_url: 'https://ui-avatars.com/api/?name=Sneha+Patel&background=a78bfa&color=fff&bold=true&rounded=true',   skills: ['UI/UX Design', 'Figma'],               bid_count: 10, total_earned: 156000, last_bid_at: new Date(Date.now() - 5 * 3600000).toISOString() },
  { freelancer_id: 'demo-05', full_name: 'Rahul Gupta',     avatar_url: 'https://ui-avatars.com/api/?name=Rahul+Gupta&background=5b21b6&color=fff&bold=true&rounded=true',   skills: ['Flutter', 'Dart', 'Firebase'],          bid_count:  9, total_earned: 134500, last_bid_at: new Date(Date.now() - 8 * 3600000).toISOString() },
  { freelancer_id: 'demo-06', full_name: 'Ankit Singh',     avatar_url: 'https://ui-avatars.com/api/?name=Ankit+Singh&background=4f46e5&color=fff&bold=true&rounded=true',   skills: ['DevOps', 'Docker', 'Kubernetes'],      bid_count:  8, total_earned: 118000, last_bid_at: new Date(Date.now() - 10 * 3600000).toISOString() },
  { freelancer_id: 'demo-07', full_name: 'Kavya Menon',     avatar_url: 'https://ui-avatars.com/api/?name=Kavya+Menon&background=7e22ce&color=fff&bold=true&rounded=true',   skills: ['Content Writing', 'SEO'],              bid_count:  7, total_earned:  97000, last_bid_at: new Date(Date.now() - 14 * 3600000).toISOString() },
  { freelancer_id: 'demo-08', full_name: 'Deepa Krishnan',  avatar_url: 'https://ui-avatars.com/api/?name=Deepa+Krishnan&background=9333ea&color=fff&bold=true&rounded=true', skills: ['Graphic Design', 'Branding'],          bid_count:  6, total_earned:  84000, last_bid_at: new Date(Date.now() - 18 * 3600000).toISOString() },
  { freelancer_id: 'demo-09', full_name: 'Rohit Joshi',     avatar_url: 'https://ui-avatars.com/api/?name=Rohit+Joshi&background=6d28d9&color=fff&bold=true&rounded=true',   skills: ['PHP', 'Laravel', 'MySQL'],             bid_count:  5, total_earned:  72000, last_bid_at: new Date(Date.now() - 22 * 3600000).toISOString() },
  { freelancer_id: 'demo-10', full_name: 'Meera Iyer',      avatar_url: 'https://ui-avatars.com/api/?name=Meera+Iyer&background=c4b5fd&color=333&bold=true&rounded=true',    skills: ['Digital Marketing', 'Google Ads'],    bid_count:  4, total_earned:  61500, last_bid_at: new Date(Date.now() - 26 * 3600000).toISOString() },
];

const RANK_CONFIG = [
  { icon: () => <Crown className="h-4 w-4" />, color: 'text-yellow-500', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30', label: '1st' },
  { icon: () => <Medal className="h-4 w-4" />, color: 'text-slate-400',  bg: 'bg-slate-400/10',  border: 'border-slate-400/30',  label: '2nd' },
  { icon: () => <Award className="h-4 w-4" />, color: 'text-warning',  bg: 'bg-warning/15',  border: 'border-warning/40',  label: '3rd' },
];

function avatarFallback(name: string) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name ?? 'U')}&size=64&background=6366f1&color=ffffff&bold=true&rounded=true&format=svg`;
}


function EarnerRow({ earner, rank, formatAmount }: { earner: Earner; rank: number; formatAmount: (n: number) => string }) {
  const cfg = RANK_CONFIG[rank] ?? null;
  const name = earner.full_name || 'Freelancer';
  const topSkill = earner.skills?.[0] ?? null;

  return (
    <div
      className={`group flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-150 ${earner.freelancer_id.startsWith('demo-') ? 'cursor-default' : ''}`}
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      {/* Rank badge */}
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
        cfg
          ? rank === 0 ? 'bg-yellow-400/15 text-yellow-400 border border-yellow-400/30'
          : rank === 1 ? 'bg-slate-400/15 text-slate-300 border border-slate-400/30'
          : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
          : ''} ${!cfg ? 'border border-white/10 text-white/50' : ''}`}
        style={!cfg ? { background: 'rgba(255,255,255,0.05)' } : {}}>
        {cfg ? cfg.icon() : `#${rank + 1}`}
      </div>

      {/* Avatar */}
      <LazyImage
        src={earner.avatar_url ?? avatarFallback(name)}
        alt={name}
        className="h-9 w-9 rounded-full object-cover shrink-0"
        wrapperClassName="h-9 w-9 rounded-full shrink-0"
        onError={e => { (e.target as HTMLImageElement).src = avatarFallback(name); }}
      />

      {/* Name + skill */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white truncate">{name}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          {topSkill && (
            <span className="text-xs px-1.5 py-0.5 rounded-full truncate max-w-24"
              style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.5)' }}>{topSkill}</span>
          )}
          <span className="text-xs tabular-nums" style={{ color: 'rgba(255,255,255,0.4)' }}>{earner.bid_count} won</span>
        </div>
      </div>

      {/* Earnings */}
      <div className="text-right shrink-0">
        <p className="text-sm font-bold text-white tabular-nums">{formatAmount(earner.total_earned)}</p>
        <p className="text-xs tabular-nums" style={{ color: 'rgba(255,255,255,0.4)' }}>{timeAgo(earner.last_bid_at)}</p>
      </div>
    </div>
  );
}

function EarnerSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-xl px-4 py-3"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <Skeleton className="h-8 w-8 rounded-lg shrink-0" style={{ background: 'rgba(255,255,255,0.08)' }} />
      <Skeleton className="h-9 w-9 rounded-full shrink-0" style={{ background: 'rgba(255,255,255,0.08)' }} />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-3.5 w-28 rounded" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <Skeleton className="h-2.5 w-20 rounded" style={{ background: 'rgba(255,255,255,0.08)' }} />
      </div>
      <div className="text-right space-y-1">
        <Skeleton className="h-3.5 w-16 rounded" style={{ background: 'rgba(255,255,255,0.08)' }} />
        <Skeleton className="h-2.5 w-10 rounded ml-auto" style={{ background: 'rgba(255,255,255,0.08)' }} />
      </div>
    </div>
  );
}

const AUTO_REFRESH_MS = 5 * 60 * 1000; // 5 minutes

export default function TopBiddingEarners() {
  const { formatAmount } = useCurrency();
  useNow(); // re-render every 5 min so timeAgo labels stay current
  const [period] = useState<Period>('daily');
  const [earners, setEarners] = useState<Earner[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === 'left' ? -280 : 280, behavior: 'smooth' });
  };

  const load = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setRefreshing(true);
    else setLoading(true);

    // Always use the daily view — weekly option removed
    const viewName = 'top_bidding_earners_daily';

    const { data } = await supabase
      .from(viewName as 'profiles') // cast to avoid strict type error
      .select('*')
      .limit(10);

    setEarners(Array.isArray(data) && data.length > 0 ? (data as unknown as Earner[]) : FALLBACK_EARNERS);
    setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, [period]);

  useEffect(() => { load(); }, [load]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const timer = setInterval(() => load(true), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  // Update scroll arrows after earners load or on resize
  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', updateScrollState); ro.disconnect(); };
  }, [earners, loading, updateScrollState]);

  return (
    <section className="py-14" style={{ background: '#0d0820' }}>
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium mb-3"
              style={{ background: 'rgba(234,179,8,0.12)', border: '1px solid rgba(234,179,8,0.3)', color: '#fbbf24' }}>
              <Trophy className="h-3.5 w-3.5" style={{ color: '#fbbf24' }} /> Leaderboard
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-white text-balance">Top Bidding Earners</h2>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Freelancers who won the most projects today — auto-updated every 5 minutes
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.65)' }}
              onClick={() => load(true)}
              disabled={refreshing}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Refresh</span>
            </button>
          </div>
        </div>

        {/* Last updated */}
        <p className="text-xs mb-4 flex items-center gap-1" style={{ color: 'rgba(167,139,250,0.7)' }}>
          <Zap className="h-2.5 w-2.5" style={{ color: '#a78bfa' }} />
          Last updated: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {refreshing && <span className="ml-1 animate-pulse" style={{ color: '#a78bfa' }}>Updating…</span>}
        </p>

        {/* Horizontal scroll carousel with left/right nav arrows */}
        <div className="relative">
          {/* Left arrow */}
          <button
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll left"
            className={`absolute left-0 top-1/2 -translate-y-1/2 -translate-x-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md transition-opacity ${canScrollLeft ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {/* Scrollable track */}
          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto scroll-smooth pb-2"
            style={{ scrollbarWidth: 'none' }}
          >
            {loading
              ? Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="shrink-0 w-64">
                    <EarnerSkeleton />
                  </div>
                ))
              : earners.length === 0
                ? (
                  <div className="flex w-full flex-col items-center justify-center py-16 gap-3 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl"
                      style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <Trophy className="h-7 w-7" style={{ color: 'rgba(255,255,255,0.25)' }} />
                    </div>
                    <p className="font-semibold text-white">No winners yet {period === 'daily' ? 'today' : 'this week'}</p>
                    <p className="text-sm max-w-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
                      Be the first to win a bid! Browse open projects and place your proposal now.
                    </p>
                    <Link to="/freelance">
                      <button className="inline-flex items-center gap-1.5 mt-1 rounded-xl px-4 py-2 text-sm font-semibold text-white"
                        style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                        <TrendingUp className="h-3.5 w-3.5" /> Browse Projects
                      </button>
                    </Link>
                  </div>
                )
                : earners.map((e, i) => (
                  <div key={e.freelancer_id} className="shrink-0 w-64">
                    <EarnerRow earner={e} rank={i} formatAmount={formatAmount} />
                  </div>
                ))
            }
          </div>

          {/* Right arrow */}
          <button
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            aria-label="Scroll right"
            className={`absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 z-10 flex h-8 w-8 items-center justify-center rounded-full shadow-md transition-opacity ${canScrollRight ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* CTA */}
        {!loading && earners.length > 0 && (
          <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-3 rounded-2xl p-4"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div>
              <p className="text-sm font-semibold text-white">Want to be on this leaderboard?</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>Start bidding on freelance projects and win work from global clients.</p>
            </div>
            <Link to="/freelance" className="shrink-0">
              <button className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                <Zap className="h-3.5 w-3.5" /> Start Bidding
              </button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
