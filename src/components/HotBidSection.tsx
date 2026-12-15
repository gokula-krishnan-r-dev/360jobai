import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Flame, IndianRupee, Gavel, ArrowRight, Users, Timer, Bookmark, Lock, Zap } from 'lucide-react';
import { useCurrency } from '@/contexts/CurrencyContext';
import { timeAgo } from '@/lib/timeAgo';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';

interface HotBid {
  project_id: string;
  title: string;
  category: string;
  budget_min: number;
  budget_max: number;
  expires_at: string | null;
  bid_count: number;
  latest_bid: number;
  latest_at: string;
  client_name: string;
}

// ── Fallback mock bids shown while DB is empty ────────────────────────────────
const MOCK_HOT_BIDS: HotBid[] = [
  { project_id: 'mock-1', title: 'React Dashboard UI for SaaS Analytics Platform', category: 'Web Development', budget_min: 15000, budget_max: 35000, expires_at: new Date(Date.now() + 2 * 3600_000).toISOString(), bid_count: 12, latest_bid: 28000, latest_at: new Date(Date.now() - 8 * 60_000).toISOString(), client_name: 'TechVision Labs' },
  { project_id: 'mock-2', title: 'Node.js REST API with Supabase & Auth Integration', category: 'Backend', budget_min: 20000, budget_max: 50000, expires_at: new Date(Date.now() + 5 * 3600_000).toISOString(), bid_count: 8, latest_bid: 42000, latest_at: new Date(Date.now() - 15 * 60_000).toISOString(), client_name: 'DataWorks Inc' },
  { project_id: 'mock-3', title: 'Mobile App UI/UX Redesign (iOS + Android)', category: 'UI/UX Design', budget_min: 12000, budget_max: 28000, expires_at: new Date(Date.now() + 1 * 3600_000).toISOString(), bid_count: 17, latest_bid: 22500, latest_at: new Date(Date.now() - 3 * 60_000).toISOString(), client_name: 'AppFlow Studio' },
  { project_id: 'mock-4', title: 'Python ML Model for Customer Churn Prediction', category: 'Machine Learning', budget_min: 25000, budget_max: 60000, expires_at: new Date(Date.now() + 8 * 3600_000).toISOString(), bid_count: 5, latest_bid: 48000, latest_at: new Date(Date.now() - 22 * 60_000).toISOString(), client_name: 'Nexus Analytics' },
  { project_id: 'mock-5', title: 'WordPress to Headless CMS Migration', category: 'CMS / WordPress', budget_min: 8000, budget_max: 18000, expires_at: new Date(Date.now() + 3 * 3600_000).toISOString(), bid_count: 9, latest_bid: 14000, latest_at: new Date(Date.now() - 40 * 60_000).toISOString(), client_name: 'Digital Orbit' },
  { project_id: 'mock-6', title: 'DevOps: Docker + Kubernetes CI/CD Pipeline Setup', category: 'DevOps / Cloud', budget_min: 18000, budget_max: 45000, expires_at: new Date(Date.now() + 6 * 3600_000).toISOString(), bid_count: 6, latest_bid: 38000, latest_at: new Date(Date.now() - 55 * 60_000).toISOString(), client_name: 'CloudScale Systems' },
];

// ── Countdown hook — ticks every second using expires_at ─────────────────────
function useCountdown(expiresAt: string | null) {
  const calc = () => {
    if (!expiresAt) return null;
    const diff = new Date(expiresAt).getTime() - Date.now();
    // Simulate 5m restart if expired before DB cron kicks in
    if (diff <= 0) return { expired: false, hours: 0, minutes: 5, seconds: 0, imminent: true };
    const totalSec = Math.floor(diff / 1000);
    const totalMins = Math.floor(totalSec / 60);
    return {
      expired: false,
      hours:   Math.floor(totalSec / 3600),
      minutes: Math.floor((totalSec % 3600) / 60),
      seconds: totalSec % 60,
      imminent: totalMins < 10,
    };
  };

  const [remaining, setRemaining] = useState(calc);

  useEffect(() => {
    if (!expiresAt) return;
    // Pause the 1-second tick when the tab is not visible — saves CPU on idle tabs
    const id = setInterval(() => {
      if (!document.hidden) setRemaining(calc());
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt]); // eslint-disable-line react-hooks/exhaustive-deps

  return remaining;
}

function HotBidCard({ bid }: { bid: HotBid }) {
  const { convertAmount } = useCurrency();
  const heat = bid.bid_count >= 10 ? 'hot' : bid.bid_count >= 5 ? 'warm' : 'new';
  const r = useCountdown(bid.expires_at);
  const isMock = bid.project_id.startsWith('mock-');

  // Competition bar-chart segments (5 bars)
  const barSegments = [0.35, 0.55, 0.75, 0.9, 1.0];
  const filled = heat === 'hot' ? 5 : heat === 'warm' ? 3 : 2;
  const barColor = heat === 'hot' ? '#f97316' : heat === 'warm' ? '#fbbf24' : '#4ade80';

  return (
    <div className="group relative rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
      style={{ background: '#11162b', border: `1px solid ${r?.imminent ? 'rgba(239,68,68,0.5)' : 'rgba(124,58,237,0.25)'}` }}>

      {/* Urgent top line */}
      {r?.imminent && <div className="h-0.5 w-full" style={{ background: '#f59e0b' }} />}

      <div className="p-4 space-y-3">
        {/* Row 1: Category + heat badge + bookmark + open */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', color: '#c4b5fd' }}>
              {bid.category}
            </span>
            {(r?.imminent || heat === 'hot') && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full text-white"
                style={{ background: '#d97706' }}>
                <Zap className="h-3 w-3" /> Urgent
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" className="h-7 w-7 flex items-center justify-center rounded-lg transition-colors"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.5)' }}>
              <Bookmark className="h-3.5 w-3.5" />
            </button>
            <span className="flex items-center gap-1 text-xs font-bold" style={{ color: '#4ade80' }}>
              <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: '#4ade80' }} />
              Open
            </span>
          </div>
        </div>

        {/* Title */}
        <Link to={isMock ? '/freelance' : `/freelance/${bid.project_id}`}>
          <h3 className="font-bold text-sm text-white leading-snug line-clamp-2 hover:text-violet-300 transition-colors">
            {bid.title}
          </h3>
        </Link>

        {/* Client · countdown */}
        <div className="flex items-center gap-3 text-xs flex-wrap" style={{ color: 'rgba(255,255,255,0.45)' }}>
          <span className="flex items-center gap-1">
            <Gavel className="h-3 w-3 shrink-0" style={{ color: 'rgba(167,139,250,0.7)' }} />
            {bid.client_name}
          </span>
          <span className="flex items-center gap-1 shrink-0">{timeAgo(bid.latest_at)}</span>
          {r && !r.expired && (
            <span className="flex items-center gap-1 font-semibold shrink-0" style={{ color: r.imminent ? '#f97316' : 'rgba(255,255,255,0.4)' }}>
              <Timer className="h-3 w-3 shrink-0" />
              {r.hours > 0 ? `${r.hours}h ${r.minutes}m left` : `${r.minutes}m left`}
            </span>
          )}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

        {/* Budget + Joined + Competition */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 items-end">
          {/* Budget */}
          <div>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>BUDGET</p>
            <p className="text-sm font-extrabold text-white tabular-nums leading-snug">
              ₹{convertAmount(bid.budget_min)}
              <span className="font-normal mx-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>–</span>
              ₹{convertAmount(bid.budget_max)}
            </p>
            {heat === 'hot' && (
              <span className="flex items-center gap-1 text-[10px] font-bold mt-1" style={{ color: '#f97316' }}>
                <Flame className="h-3 w-3" /> High demand
              </span>
            )}
          </div>

          {/* Joined */}
          <div>
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>JOINED</p>
            <div className="flex items-center gap-1 mb-0.5">
              <div className="flex -space-x-1.5">
                {Array.from({ length: Math.min(bid.bid_count, 3) }).map((_, i) => (
                  <Avatar key={i} className="h-5 w-5 border" style={{ borderColor: '#11162b' }}>
                    <AvatarImage src={`https://api.dicebear.com/7.x/notionists/svg?seed=${bid.project_id}-${i}`} />
                    <AvatarFallback className="text-[8px]">{i+1}</AvatarFallback>
                  </Avatar>
                ))}
                {bid.bid_count > 3 && (
                  <div className="h-5 w-5 rounded-full flex items-center justify-center text-[8px] font-bold"
                    style={{ background: 'rgba(124,58,237,0.5)', color: '#c4b5fd', border: '1px solid #11162b' }}>
                    +{bid.bid_count - 3}
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm font-extrabold text-white tabular-nums">{bid.bid_count} <span className="text-[10px] font-normal" style={{ color: 'rgba(255,255,255,0.4)' }}>Bidders</span></p>
          </div>

          {/* Competition bars */}
          <div className="text-right">
            <p className="text-[9px] uppercase tracking-widest font-bold mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>Competition</p>
            <p className="text-[10px] font-semibold mb-1.5" style={{ color: barColor }}>
              {heat === 'hot' ? 'Very competitive' : heat === 'warm' ? 'Competitive' : 'Low'}
            </p>
            <div className="flex items-end justify-end gap-0.5">
              {barSegments.map((h, i) => (
                <div key={i} className="w-1.5 rounded-sm"
                  style={{ height: `${h * 18}px`, background: i < filled ? barColor : 'rgba(255,255,255,0.12)' }} />
              ))}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />

        {/* CTA buttons */}
        <div className="flex items-center gap-2">
          <Link to={isMock ? '/freelance' : `/freelance/${bid.project_id}`} className="flex-1">
            <button type="button"
              className="w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-opacity hover:opacity-80"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
              More Details <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </Link>
          <Link to="/pricing" className="flex-1">
            <button type="button"
              className="w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 text-white transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#a855f7)' }}>
              <Lock className="h-3.5 w-3.5" /> Subscribe to Bid
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HotBidSection() {
  const [bids, setBids] = useState<HotBid[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHotBids = useCallback(async () => {
    try {
      const nowISO = new Date().toISOString();
      const { data: projects } = await supabase
        .from('freelance_projects')
        .select('id, title, category, budget_min, budget_max, expires_at, profiles!client_id(company_name, full_name)')
        .eq('status', 'open')
        .or(`expires_at.is.null,expires_at.gte.${nowISO}`)
        .order('created_at', { ascending: false })
        .limit(20);

      if (!projects || projects.length === 0) { setBids(MOCK_HOT_BIDS); setLoading(false); return; }

      const projectIds = projects.map((p: Record<string, unknown>) => p.id as string);
      const { data: bidsData } = await supabase
        .from('freelance_bids')
        .select('project_id, proposed_price, created_at')
        .in('project_id', projectIds)
        .order('created_at', { ascending: false });

      if (!bidsData || bidsData.length === 0) { setBids(MOCK_HOT_BIDS); setLoading(false); return; }

      type BidRecord = { project_id: string; proposed_price: number; created_at: string };
      const bidMap = new Map<string, BidRecord[]>();
      for (const b of bidsData as BidRecord[]) {
        if (!bidMap.has(b.project_id)) bidMap.set(b.project_id, []);
        bidMap.get(b.project_id)!.push(b);
      }

      const hot: HotBid[] = (projects as Record<string, unknown>[])
        .filter(p => bidMap.has(p.id as string) && bidMap.get(p.id as string)!.length > 0)
        .map(p => {
          const projectBids = bidMap.get(p.id as string)!;
          const latest = projectBids[0];
          const prof = p.profiles as Record<string, string> | null;
          return {
            project_id: p.id as string,
            title: p.title as string,
            category: p.category as string,
            budget_min: (p.budget_min as number) || 0,
            budget_max: (p.budget_max as number) || 0,
            expires_at: p.expires_at as string | null,
            bid_count: projectBids.length,
            latest_bid: latest.proposed_price,
            latest_at: latest.created_at,
            client_name: prof?.company_name || prof?.full_name || 'Client',
          };
        })
        .sort((a, b) => b.bid_count - a.bid_count)
        .slice(0, 6);

      // Fall back to mock data if no real bids found
      setBids(hot.length > 0 ? hot : MOCK_HOT_BIDS);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => { fetchHotBids(); }, [fetchHotBids]);

  // Live auto-refresh: re-fetch whenever projects or bids change
  useRealtimeChannel('hot-bids', [
    { event: 'INSERT', table: 'freelance_projects', callback: () => fetchHotBids() },
    { event: 'UPDATE', table: 'freelance_projects', callback: () => fetchHotBids() },
    { event: 'DELETE', table: 'freelance_projects', callback: () => fetchHotBids() },
    { event: 'INSERT', table: 'freelance_bids',    callback: () => fetchHotBids() },
  ]);

  if (!loading && bids.length === 0) {
    return (
      <div style={{ background: '#0d0820' }}>
        <section className="mx-auto w-full max-w-screen-xl px-6 md:px-10 py-8">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: 'rgba(239,68,68,0.15)' }}>
                <Flame className="h-5 w-5" style={{ color: '#f87171' }} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  Hot Bids
                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }}>
                    <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: '#f87171' }} />LIVE
                  </span>
                </h2>
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Most competitive freelance projects right now</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl py-12 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)' }}>
            <Flame className="h-8 w-8 mx-auto mb-3" style={{ color: 'rgba(255,255,255,0.15)' }} />
            <p className="text-sm font-medium text-white">No active bids yet</p>
            <p className="text-xs mt-1 mb-4" style={{ color: 'rgba(255,255,255,0.35)' }}>Post a freelance project to start receiving bids</p>
            <Link to="/freelance/post">
              <button type="button" className="h-9 px-5 rounded-xl text-xs font-bold text-white inline-flex items-center gap-1.5"
                style={{ background: 'rgba(124,58,237,0.3)', border: '1px solid rgba(124,58,237,0.5)' }}>
                <Gavel className="h-3.5 w-3.5" /> Post a Project
              </button>
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div style={{ background: '#0d0820' }}>
      <section className="mx-auto w-full max-w-screen-xl px-6 md:px-10 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: 'rgba(239,68,68,0.15)' }}>
              <Flame className="h-5 w-5" style={{ color: '#f87171', fill: 'rgba(248,113,113,0.4)' }} />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                Hot Bids
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)' }}>
                  <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ background: '#f87171' }} /> LIVE
                </span>
              </h2>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Most competitive freelance projects right now</p>
            </div>
          </div>
          <Link to="/freelance" className="hidden md:flex items-center gap-1 text-sm font-semibold hover:opacity-80 transition-opacity"
            style={{ color: '#a78bfa' }}>
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="rounded-2xl p-4 space-y-3 animate-pulse" style={{ background: '#11162b' }}>
                  <div className="flex gap-2"><div className="h-6 w-24 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }} /><div className="h-6 w-16 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }} /></div>
                  <div className="h-5 w-4/5 rounded" style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <div className="h-16 w-full rounded-xl" style={{ background: 'rgba(255,255,255,0.08)' }} />
                </div>
              ))
            : bids.map(bid => <HotBidCard key={bid.project_id} bid={bid} />)
          }
        </div>

        {/* Mobile CTA */}
        <div className="mt-5 flex md:hidden">
          <Link to="/freelance" className="w-full">
            <button type="button" className="w-full h-10 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90"
              style={{ background: 'rgba(124,58,237,0.3)', border: '1px solid rgba(124,58,237,0.5)' }}>
              View all open bids <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
}
