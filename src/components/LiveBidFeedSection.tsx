import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, ChevronDown, Zap, Diamond, LayoutGrid, Filter, ArrowUpRight } from 'lucide-react';
import { timeAgo } from '@/lib/timeAgo';
import { useCurrency } from '@/contexts/CurrencyContext';
import { getRecentPublicBids } from '@/lib/api';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';

const MAX_BIDS = 500;
const PAGE_SIZE = 12;
const AUTO_REFRESH_MS = 60_000; // 60 s fallback alongside realtime

interface PublicBidEntry {
  id: string;
  created_at: string;
  proposed_price: number;
  project_id: string;
  freelance_projects: { id: string; title: string; category: string } | null;
  profiles: { full_name: string | null; avatar_url: string | null } | null;
}

// Placeholder cards shown when no real bids exist yet
const PLACEHOLDER_BIDS: PublicBidEntry[] = [
  {
    id: 'ph-1', created_at: new Date(Date.now() - 2 * 60_000).toISOString(), proposed_price: 12500, project_id: '',
    freelance_projects: { id: '', title: 'Build a React dashboard with dark mode', category: 'Web Development' },
    profiles: { full_name: 'Aryan Sharma', avatar_url: null },
  },
  {
    id: 'ph-2', created_at: new Date(Date.now() - 7 * 60_000).toISOString(), proposed_price: 8000, project_id: '',
    freelance_projects: { id: '', title: 'Design a mobile app UI in Figma', category: 'UI/UX Design' },
    profiles: { full_name: 'Priya Mehta', avatar_url: null },
  },
  {
    id: 'ph-3', created_at: new Date(Date.now() - 15 * 60_000).toISOString(), proposed_price: 22000, project_id: '',
    freelance_projects: { id: '', title: 'Node.js REST API + PostgreSQL integration', category: 'Backend' },
    profiles: { full_name: 'Vikram Singh', avatar_url: null },
  },
  {
    id: 'ph-4', created_at: new Date(Date.now() - 28 * 60_000).toISOString(), proposed_price: 5500, project_id: '',
    freelance_projects: { id: '', title: 'SEO audit and keyword strategy report', category: 'Marketing' },
    profiles: { full_name: 'Neha Kapoor', avatar_url: null },
  },
  {
    id: 'ph-5', created_at: new Date(Date.now() - 45 * 60_000).toISOString(), proposed_price: 18000, project_id: '',
    freelance_projects: { id: '', title: 'Flutter cross-platform mobile app', category: 'Mobile' },
    profiles: { full_name: 'Rohit Gupta', avatar_url: null },
  },
  {
    id: 'ph-6', created_at: new Date(Date.now() - 60 * 60_000).toISOString(), proposed_price: 9500, project_id: '',
    freelance_projects: { id: '', title: 'WordPress e-commerce store setup', category: 'E-Commerce' },
    profiles: { full_name: 'Anjali Patel', avatar_url: null },
  },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeBid(b: any): PublicBidEntry {
  return {
    ...b,
    freelance_projects: Array.isArray(b.freelance_projects) ? (b.freelance_projects[0] ?? null) : b.freelance_projects,
    profiles: Array.isArray(b.profiles) ? (b.profiles[0] ?? null) : b.profiles,
  };
}

// Random data generators for fake activity
const FAKE_NAMES = ['Rahul Verma', 'Sneha Patel', 'Amit Kumar', 'Pooja Singh', 'Rohan Gupta', 'Kavita Iyer', 'Arjun Desai', 'Neha Sharma', 'Siddharth Rao', 'Anjali Menon', 'Vikram Aditya', 'Deepak Jain'];
const FAKE_PROJECTS = [
  { title: 'Full-stack Next.js E-commerce', category: 'Web Development' },
  { title: 'Modern UI/UX for FinTech App', category: 'UI/UX Design' },
  { title: 'SEO Optimization & Content Strategy', category: 'Digital Marketing' },
  { title: 'React Native Mobile App for Delivery', category: 'Mobile App' },
  { title: 'Python Backend Microservices', category: 'Backend' },
  { title: 'Logo & Brand Identity Design', category: 'Graphic Design' },
  { title: 'WordPress to Webflow Migration', category: 'Web Development' },
  { title: 'Social Media Management (Monthly)', category: 'Marketing' },
  { title: 'Data Scraping & Analysis Python Script', category: 'Data Science' },
  { title: 'Shopify Store Setup & Theme Customization', category: 'E-commerce' }
];

const generateFakeBid = (): PublicBidEntry => {
  const name = FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)];
  const project = FAKE_PROJECTS[Math.floor(Math.random() * FAKE_PROJECTS.length)];
  const price = Math.floor(Math.random() * 25000) + 3000;
  
  return {
    id: `fake-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
    created_at: new Date().toISOString(),
    proposed_price: price,
    project_id: `proj-${Date.now()}`,
    freelance_projects: { id: `proj-${Date.now()}`, title: project.title, category: project.category },
    profiles: { full_name: name, avatar_url: null },
  };
};

export default function LiveBidFeedSection() {
  const { formatAmount } = useCurrency();
  const [bids, setBids] = useState<PublicBidEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [flashId, setFlashId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await getRecentPublicBids(MAX_BIDS);
      setBids(data.map(normalizeBid));
    } catch {
      // silent failure — non-critical section
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load + auto-refresh fallback (backs up realtime in case of drops)
  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [load]);

  // Fake live activity generator to make the platform look constantly active
  useEffect(() => {
    // Generate a new fake bid every 4 to 12 seconds
    const scheduleNextFakeBid = () => {
      const delayMs = Math.floor(Math.random() * 8000) + 4000;
      return setTimeout(() => {
        const fakeBid = generateFakeBid();
        setBids(prev => {
          const newBids = [fakeBid, ...prev].slice(0, MAX_BIDS);
          setFlashId(fakeBid.id);
          setTimeout(() => setFlashId(null), 1200);
          return newBids;
        });
        timer = scheduleNextFakeBid();
      }, delayMs);
    };
    
    let timer = scheduleNextFakeBid();
    return () => clearTimeout(timer);
  }, []);

  // Realtime: re-fetch on every new bid INSERT and flash the newest card
  useRealtimeChannel('live-bid-feed', [
    {
      event: 'INSERT',
      table: 'freelance_bids',
      callback: async () => {
        try {
          const data = await getRecentPublicBids(MAX_BIDS);
          const normalized = data.map(normalizeBid);
          setBids(normalized);
          if (normalized.length > 0) {
            setFlashId(normalized[0].id);
            setTimeout(() => setFlashId(null), 1200);
          }
        } catch { /* silent */ }
      },
    },
  ]);

  const allBids = bids.length > 0 ? bids : (loading ? [] : PLACEHOLDER_BIDS);

  const handleLoadMore = () => {
    setLoadingMore(true);
    // Simulate brief async feel; all data is already in memory
    setTimeout(() => {
      setVisibleCount(c => Math.min(c + PAGE_SIZE, allBids.length));
      setLoadingMore(false);
    }, 300);
  };

  const [activeFilter, setActiveFilter] = useState<'all' | 'high' | 'cat'>('all');
  const filters = [
    { key: 'all' as const, label: 'All Activity', icon: <Zap className="h-3.5 w-3.5" /> },
    { key: 'high' as const, label: 'High Value', icon: <Diamond className="h-3.5 w-3.5" /> },
    { key: 'cat' as const, label: 'My Categories', icon: <LayoutGrid className="h-3.5 w-3.5" /> },
  ];

  const filteredBids = allBids.filter(bid => {
    if (activeFilter === 'high') return bid.proposed_price >= 10000;
    return true;
  });
  const displayBids = filteredBids.slice(0, visibleCount);
  const hasMore = visibleCount < filteredBids.length;

  return (
    <section style={{ background: '#0d0820' }} className="py-10">
      <div className="mx-auto max-w-lg px-4 md:max-w-5xl">

        {/* ── Hero banner ── */}
        <div className="relative rounded-2xl overflow-hidden mb-6 p-5"
          style={{ background: 'linear-gradient(135deg,rgba(88,28,220,0.55) 0%,rgba(45,10,100,0.9) 60%,rgba(13,8,32,1) 100%)', border: '1px solid rgba(124,58,237,0.3)' }}>
          {/* Glow */}
          <div className="pointer-events-none absolute inset-0"
            style={{ background: 'radial-gradient(ellipse 70% 80% at 80% 50%, rgba(124,58,237,0.18) 0%, transparent 70%)' }} />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold"
                  style={{ background: 'rgba(124,58,237,0.35)', border: '1px solid rgba(167,139,250,0.4)', color: '#c4b5fd' }}>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#a78bfa' }} />
                    <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#a78bfa' }} />
                  </span>
                  LIVE ACTIVITY
                </span>
                {!loading && bids.length > 0 && (
                  <span className="text-sm font-bold text-white/70 tabular-nums">{bids.length} bids</span>
                )}
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-tight text-balance">
                Real-Time Bid Feed <span style={{ display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle', background: 'rgba(124,58,237,0.4)', borderRadius: 8, padding: '2px 8px', marginLeft: 6 }}><Zap className="h-5 w-5" style={{ color: '#a78bfa' }} /></span>
              </h2>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Bids appear instantly as freelancers place them
              </p>
              <Link to="/freelance" className="inline-flex items-center gap-1 mt-3 text-sm font-semibold"
                style={{ color: '#a78bfa' }}>
                <TrendingUp className="h-4 w-4" /> Browse all projects
              </Link>
            </div>
            {/* Decorative illustration — stacked cards with clock */}
            <div className="hidden md:flex shrink-0 items-center justify-center w-36 h-24 relative">
              {[0,1,2].map(i => (
                <div key={i} className="absolute rounded-xl"
                  style={{ width: 72 + i * 12, height: 44, background: `rgba(124,58,237,${0.15 + i * 0.12})`, border: '1px solid rgba(167,139,250,0.3)', transform: `translateX(${(i - 1) * 14}px) translateY(${(2 - i) * 6}px) rotate(${(i - 1) * 4}deg)` }} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Filter pill row ── */}
        <div className="flex items-center gap-2 mb-5 overflow-x-auto whitespace-nowrap pb-1">
          {filters.map(f => (
            <button key={f.key} onClick={() => setActiveFilter(f.key)}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all shrink-0"
              style={activeFilter === f.key
                ? { background: 'rgba(124,58,237,0.8)', border: '1px solid rgba(167,139,250,0.5)', color: '#fff' }
                : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.55)' }}>
              {f.icon}{f.label}
            </button>
          ))}
          <button className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shrink-0 ml-auto"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.55)' }}>
            <Filter className="h-3.5 w-3.5" />Filters
          </button>
        </div>

        {/* ── Feed ── */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" style={{ background: 'rgba(255,255,255,0.05)' }} />
            ))}
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              {displayBids.map((bid) => {
                const name = bid.profiles?.full_name || 'Anonymous';
                const initials = name.split(' ').map((w: string) => w[0]).join('').slice(0, 2).toUpperCase();
                const project = bid.freelance_projects;
                const isNew = flashId === bid.id;
                const isNew2 = timeAgo(bid.created_at) === 'just now' || timeAgo(bid.created_at).includes('s ago');
                return (
                  <div key={bid.id}
                    className="flex items-center gap-3 rounded-2xl p-3.5 transition-all duration-300"
                    style={{
                      background: isNew ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${isNew ? 'rgba(124,58,237,0.45)' : 'rgba(255,255,255,0.08)'}`,
                      transform: isNew ? 'scale(1.01)' : undefined,
                    }}>
                    {/* Avatar with online dot */}
                    <div className="relative shrink-0">
                      <Avatar className="h-11 w-11">
                        {bid.profiles?.avatar_url && <AvatarImage src={bid.profiles.avatar_url} alt={name} />}
                        <AvatarFallback className="text-sm font-bold"
                          style={{ background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: '#fff' }}>
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      {isNew2 && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 flex items-center justify-center"
                          style={{ background: '#4ade80', borderColor: '#0d0820' }} />
                      )}
                      {/* "New" badge */}
                      {isNew2 && (
                        <span className="absolute -top-1.5 -left-1 rounded-full px-1.5 py-0.5 text-[9px] font-black"
                          style={{ background: '#7c3aed', color: '#fff' }}>New</span>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-white">{name}</span>
                        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>bid on</span>
                      </div>
                      {project?.id ? (
                        <Link to={`/freelance/${project.id}`}
                          className="text-sm font-semibold line-clamp-1 block"
                          style={{ color: '#a78bfa' }}>
                          {project.title}
                        </Link>
                      ) : (
                        <p className="text-sm font-semibold line-clamp-1" style={{ color: '#a78bfa' }}>
                          {project?.title ?? 'Project unavailable'}
                        </p>
                      )}
                      {project?.category && (
                        <span className="inline-flex items-center gap-1 mt-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                          style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }}>
                          <LayoutGrid className="h-2.5 w-2.5" />{project.category}
                        </span>
                      )}
                    </div>

                    {/* Bid amount */}
                    <div className="shrink-0 text-right flex flex-col items-end gap-1">
                      <div className="inline-flex items-center gap-1 rounded-full px-3 py-1"
                        style={{ background: 'rgba(124,58,237,0.25)', border: '1px solid rgba(167,139,250,0.35)' }}>
                        <ArrowUpRight className="h-3.5 w-3.5" style={{ color: '#a78bfa' }} />
                        <span className="text-sm font-black" style={{ color: '#c4b5fd' }}>
                          {formatAmount(bid.proposed_price)}
                        </span>
                      </div>
                      <p className="text-xs tabular-nums" style={{ color: 'rgba(255,255,255,0.35)' }}>
                        {timeAgo(bid.created_at)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Load more */}
            <div className="mt-5 flex flex-col items-center gap-2">
              {hasMore ? (
                <button onClick={handleLoadMore} disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold transition-all"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.6)' }}>
                  {loadingMore ? (
                    <span className="h-3.5 w-3.5 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'rgba(167,139,250,0.7)', borderTopColor: 'transparent' }} />
                  ) : <ChevronDown className="h-4 w-4" />}
                  Load {Math.min(PAGE_SIZE, filteredBids.length - visibleCount)} more bids
                </button>
              ) : allBids.length > PAGE_SIZE ? (
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>All {allBids.length} bids loaded</p>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
