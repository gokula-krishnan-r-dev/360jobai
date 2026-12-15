// @refresh reset
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Gavel, Radio, ChevronDown, ChevronUp, IndianRupee, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useAuth } from '@/contexts/AuthContext';
import { computeMatchScore, matchLevel } from '@/lib/matchScore';
import { timeAgo } from '@/lib/timeAgo';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';

interface LiveBid {
  id: string;
  project_id: string;
  freelancer_id: string;
  proposed_price: number;
  created_at: string;
  projectTitle?: string;
  projectCategory?: string;
  projectRequiredSkills?: string[];
  freelancerName?: string;
}

const MAX_FEED = 30;
const ROW_HEIGHT = 60;

function useTimeAgoTick(iso: string) {
  const [label, setLabel] = useState(() => timeAgo(iso));
  useEffect(() => {
    const id = setInterval(() => setLabel(timeAgo(iso)), 15_000);
    return () => clearInterval(id);
  }, [iso]);
  return label;
}

// Cycles through bids every 3s to highlight name + earnings
function LiveTicker({ bids }: { bids: LiveBid[] }) {
  const { convertAmount } = useCurrency();
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (bids.length === 0) return;
    const id = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx(i => (i + 1) % bids.length);
        setVisible(true);
      }, 300);
    }, 3000);
    return () => clearInterval(id);
  }, [bids.length]);

  if (bids.length === 0) return null;
  const bid = bids[idx % bids.length];

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-primary/8 border-b border-primary/15">
      <span className="flex items-center gap-1 shrink-0">
        <Zap className="h-3 w-3 text-warning fill-amber-500" />
        <span className="text-[9px] font-bold text-warning uppercase tracking-wide">Live</span>
      </span>
      <div
        className="flex-1 min-w-0 flex items-center gap-1.5 overflow-hidden transition-opacity duration-300"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <span className="text-[11px] font-semibold text-foreground truncate shrink-0 max-w-[90px]">
          Freelancer
        </span>
        <span className="text-[10px] text-muted-foreground shrink-0">bid</span>
        <span className="flex items-center gap-0.5 text-[11px] font-bold text-success shrink-0">
          <IndianRupee className="h-2.5 w-2.5" />
          {convertAmount(bid.proposed_price)}
        </span>
        {bid.projectTitle && (
          <>
            <span className="text-[10px] text-muted-foreground shrink-0">on</span>
            <span className="text-[10px] text-muted-foreground truncate">{bid.projectTitle}</span>
          </>
        )}
      </div>
    </div>
  );
}

function BidRow({ bid, freelancerSkills }: { bid: LiveBid; freelancerSkills: string[] }) {
  const { convertAmount } = useCurrency();
  const ago = useTimeAgoTick(bid.created_at);

  const matchScore =
    freelancerSkills.length > 0 && (bid.projectRequiredSkills?.length ?? 0) > 0
      ? computeMatchScore(bid.projectRequiredSkills!, freelancerSkills)
      : null;
  const ml = matchScore !== null && matchScore >= 50 ? matchLevel(matchScore) : null;

  return (
    <div className="group flex items-start gap-2.5 py-2.5 px-3 hover:bg-muted/50 transition-colors animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary text-[10px] font-bold mt-0.5">
        F
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">
          Freelancer
        </p>
        <Link
          to={`/freelance/${bid.project_id}`}
          className="text-[10px] text-muted-foreground hover:text-primary transition-colors line-clamp-1 block"
        >
          {bid.projectTitle || 'Project'}
        </Link>
        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
          <span className="flex items-center gap-0.5 text-[11px] font-bold text-success">
            <IndianRupee className="h-3 w-3" />
            {convertAmount(bid.proposed_price)}
          </span>
          {bid.projectCategory && (
            <Badge variant="outline" className="text-[9px] px-1.5 py-0 h-4 border-border">
              {bid.projectCategory}
            </Badge>
          )}
          {ml && (
            <span
              className={`inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full ring-1 ${ml.bg} ${ml.color} ${ml.ring}`}
              title={`Your skills match ${matchScore}% of this project's requirements`}
            >
              <Sparkles className="h-2 w-2 shrink-0" />
              {matchScore}%
            </span>
          )}
        </div>
      </div>
      <span className="text-[9px] text-muted-foreground/60 shrink-0 mt-0.5 tabular-nums">{ago}</span>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="divide-y divide-border/40">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-start gap-2.5 py-2.5 px-3">
          <Skeleton className="h-7 w-7 rounded-full shrink-0" />
          <div className="flex-1 min-w-0 space-y-1.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2.5 w-40" />
            <Skeleton className="h-2.5 w-16" />
          </div>
          <Skeleton className="h-2.5 w-8 shrink-0 mt-0.5" />
        </div>
      ))}
    </div>
  );
}

interface Props {
  className?: string;
}

export default function LiveBidFeed({ className = '' }: Props) {
  const { profile } = useAuth();
  const freelancerSkills: string[] = (profile?.role === 'job_seeker' ? profile?.skills : null) ?? [];

  const [bids, setBids] = useState<LiveBid[]>([]);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [pulse, setPulse] = useState(false);
  const mountedRef = useRef(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    mountedRef.current = true;
    (async () => {
      // Step 1: fetch bids + project info (no profiles join — avoids RLS issues)
      const { data } = await supabase
        .from('freelance_bids')
        .select('id, project_id, freelancer_id, proposed_price, created_at, freelance_projects!project_id(title, category, required_skills)')
        .order('created_at', { ascending: false })
        .limit(15);

      if (!mountedRef.current) return;
      if (data && data.length > 0) {
        const rows = data as unknown as Record<string, unknown>[];

        // Step 2: batch-fetch freelancer profiles
        const freelancerIds = [...new Set(rows.map(r => r.freelancer_id as string))];
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', freelancerIds);

        const profileMap = Object.fromEntries(
          (profilesData ?? []).map((p: Record<string, string>) => [p.id, p.full_name])
        );

        const real = rows.map(r => ({
          id: r.id as string,
          project_id: r.project_id as string,
          freelancer_id: r.freelancer_id as string,
          proposed_price: r.proposed_price as number,
          created_at: r.created_at as string,
          projectTitle: (r.freelance_projects as Record<string, unknown> | null)?.title as string | undefined,
          projectCategory: (r.freelance_projects as Record<string, unknown> | null)?.category as string | undefined,
          projectRequiredSkills: (r.freelance_projects as Record<string, unknown> | null)?.required_skills as string[] | undefined,
          freelancerName: undefined, // Hide freelancer names for privacy
        }));
        setBids(real);
      }
      setLoading(false);
    })();
    return () => { mountedRef.current = false; };
  }, []);

  // Auto-scroll every 1 second
  useEffect(() => {
    if (loading || collapsed) return;
    const id = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 0) return;
      if (el.scrollTop + ROW_HEIGHT >= maxScroll) {
        el.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ top: ROW_HEIGHT, behavior: 'smooth' });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [loading, collapsed, bids]);

  // Realtime subscription — via shared StrictMode-safe hook
  useRealtimeChannel('live-bid-feed', [
    {
      event: 'INSERT',
      table: 'freelance_bids',
      callback: async (payload) => {
        if (!mountedRef.current) return;
        const raw = payload.new as {
          id: string; project_id: string; freelancer_id: string;
          proposed_price: number; created_at: string;
        };
        const [projRes, profileRes] = await Promise.all([
          supabase.from('freelance_projects').select('title, category, required_skills').eq('id', raw.project_id).maybeSingle(),
          supabase.from('profiles').select('id, full_name').eq('id', raw.freelancer_id).maybeSingle(),
        ]);
        if (!mountedRef.current) return;
        const newBid: LiveBid = {
          ...raw,
          projectTitle: projRes.data?.title,
          projectCategory: projRes.data?.category,
          projectRequiredSkills: projRes.data?.required_skills ?? [],
          freelancerName: undefined, // Hide freelancer names for privacy
        };
        setBids(prev => [newBid, ...prev].slice(0, MAX_FEED));
        setPulse(true);
        setTimeout(() => setPulse(false), 2000);
      },
    },
  ]);

  return (
    <aside className={`flex flex-col rounded-xl border border-border bg-card shadow-sm overflow-hidden ${className}`}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-3 py-2.5 border-b border-border cursor-pointer select-none"
        onClick={() => setCollapsed(c => !c)}
      >
        <div className="flex items-center gap-2">
          <div className="relative flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 text-primary shrink-0">
            <Gavel className="h-3.5 w-3.5" />
            <span className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full border border-card transition-colors ${
              pulse ? 'bg-accent animate-ping' : 'bg-success'
            }`} />
          </div>
          <span className="text-xs font-semibold text-foreground">Live Bid Feed</span>
          <span className={`flex items-center gap-1 text-[9px] font-medium px-1.5 py-0.5 rounded-full ${
            pulse ? 'bg-success/20 text-success' : 'bg-muted text-muted-foreground'
          } transition-colors`}>
            <Radio className="h-2.5 w-2.5" /> LIVE
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
            <TrendingUp className="h-2.5 w-2.5" />
            500+ bids
          </span>
          {collapsed
            ? <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            : <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />}
        </div>
      </div>

      {!collapsed && (
        <>
          {/* Live name + earnings ticker */}
          {!loading && bids.length > 0 && <LiveTicker bids={bids} />}

          {freelancerSkills.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 border-b border-border/60">
              <Sparkles className="h-3 w-3 text-primary shrink-0" />
              <p className="text-[9px] text-primary font-medium">AI match % shown based on your skills</p>
            </div>
          )}

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto max-h-[520px] overscroll-contain"
            style={{ scrollbarWidth: 'none' }}
          >
            {loading ? (
              <FeedSkeleton />
            ) : bids.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
                <Gavel className="h-8 w-8 opacity-30" />
                <p className="text-xs">No bids yet — be the first!</p>
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {bids.map(bid => (
                  <BidRow key={bid.id} bid={bid} freelancerSkills={freelancerSkills} />
                ))}
              </div>
            )}
          </div>

          {!loading && (
            <div className="border-t border-border px-3 py-2 bg-muted/30">
              <p className="text-[9px] text-muted-foreground/60 text-center">
                Real-time · last {MAX_FEED} bids shown
              </p>
            </div>
          )}
        </>
      )}
    </aside>
  );
}
