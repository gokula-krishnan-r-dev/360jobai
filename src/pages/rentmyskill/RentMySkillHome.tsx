import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Search, Star, MapPin, Wifi, Sparkles, ArrowRight,
  Globe, Smartphone, Palette, PenLine, Megaphone, Video,
  ClipboardList, GraduationCap, Camera, Languages, Calculator,
  Scale, Music, Users, Briefcase, Zap, CheckCircle2, TrendingUp, Flame,
  ShieldCheck, Clock, BadgePercent, Activity, Handshake, Send,
  Heart, Crown, SendHorizonal,
} from 'lucide-react';
import { getCategories, getSkills, getBoostedSkills } from '@/lib/rentmyskill';
import type { RmsCategory, RmsSkill } from '@/lib/rentmyskill';
import { motion, AnimatePresence } from 'framer-motion';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
import { supabase } from '@/db/supabase';
import { BASE_JOBS_EVER, BASE_BIDDERS, BASE_PLACEMENTS, SEED_JOINING_NOW } from '@/lib/platformStats';

// ── Live feed item type ────────────────────────────────────────────────────────
interface FeedItem {
  id: string;
  type: 'booking' | 'enquiry' | 'skill';
  text: string;
  time: Date;
  isNew: boolean;
}

function timeAgo(d: Date) {
  const s = Math.floor((Date.now() - d.getTime()) / 1000);
  if (s < 60)  return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  return `${Math.floor(s / 3600)}h ago`;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Globe: <Globe className="h-5 w-5" />, Smartphone: <Smartphone className="h-5 w-5" />,
  Palette: <Palette className="h-5 w-5" />, PenLine: <PenLine className="h-5 w-5" />,
  Megaphone: <Megaphone className="h-5 w-5" />, Video: <Video className="h-5 w-5" />,
  ClipboardList: <ClipboardList className="h-5 w-5" />, GraduationCap: <GraduationCap className="h-5 w-5" />,
  Camera: <Camera className="h-5 w-5" />, Languages: <Languages className="h-5 w-5" />,
  Calculator: <Calculator className="h-5 w-5" />, Scale: <Scale className="h-5 w-5" />,
  Music: <Music className="h-5 w-5" />, Users: <Users className="h-5 w-5" />,
  Briefcase: <Briefcase className="h-5 w-5" />,
};

// ── Category tile colours ──────────────────────────────────────────────────────
const CAT_COLORS = [
  { bg: 'rgba(124,58,237,0.18)',  icon: '#a78bfa' }, // violet
  { bg: 'rgba(22,163,74,0.18)',   icon: '#4ade80' }, // green
  { bg: 'rgba(234,88,12,0.18)',   icon: '#fb923c' }, // orange
  { bg: 'rgba(37,99,235,0.18)',   icon: '#60a5fa' }, // blue
  { bg: 'rgba(219,39,119,0.18)',  icon: '#f472b6' }, // pink
  { bg: 'rgba(8,145,178,0.18)',   icon: '#22d3ee' }, // cyan
  { bg: 'rgba(217,119,6,0.18)',   icon: '#fbbf24' }, // amber
  { bg: 'rgba(99,102,241,0.18)',  icon: '#818cf8' }, // indigo
];

// ── Compact star rating ────────────────────────────────────────────────────────
function StarRating({ rating, count }: { rating: number; count?: number }) {
  const hasRatings = count == null || count > 0;
  return (
    <span className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`h-3 w-3 text-yellow-400 ${hasRatings && i <= Math.round(rating) ? 'fill-current' : 'opacity-20'}`} />
      ))}
      {hasRatings ? (
        <>
          <span className="ml-1 text-xs font-bold text-white/90">{rating.toFixed(1)}</span>
          {count != null && <span className="text-[11px] text-white/40 ml-0.5">({count})</span>}
        </>
      ) : (
        <span className="ml-1 text-[11px] text-white/40">No ratings yet</span>
      )}
    </span>
  );
}

// ── Provider card — reference-exact dark card ──────────────────────────────────
function ProviderCard({ skill, index = 0, featured = false }: { skill: RmsSkill; index?: number; featured?: boolean }) {
  const isSpotlight = skill.boost_plan === 'spotlight';
  const isPremium   = skill.boost_plan === 'premium';

  const AVATAR_COLORS = [
    'linear-gradient(135deg,#7c3aed,#a855f7)',
    'linear-gradient(135deg,#2563eb,#06b6d4)',
    'linear-gradient(135deg,#059669,#10b981)',
    'linear-gradient(135deg,#ea580c,#f59e0b)',
    'linear-gradient(135deg,#db2777,#ec4899)',
    'linear-gradient(135deg,#6366f1,#8b5cf6)',
  ];
  const av = AVATAR_COLORS[index % 6];

  return (
    <Link to={`/rent-my-skill/provider/${skill.id}`}>
      <motion.div whileHover={{ y: -4, transition: { duration: 0.18 } }}>
        <div className={`rounded-2xl border p-5 transition-all duration-200 cursor-pointer group
          ${isSpotlight || featured
            ? 'border-yellow-500/50 bg-[rgba(245,158,11,0.06)] shadow-[0_0_0_1px_rgba(245,158,11,0.15),0_8px_32px_rgba(0,0,0,0.5)]'
            : 'border-white/10 bg-white/[0.04] hover:border-primary/40 hover:bg-white/[0.07] shadow-[0_4px_24px_rgba(0,0,0,0.4)]'
          }`}
        >
          {/* Header row */}
          <div className="flex items-start gap-3 mb-3">
            {/* Avatar */}
            <div
              className="h-11 w-11 rounded-xl flex items-center justify-center font-bold text-base text-white shrink-0 shadow-lg"
              style={{ background: isSpotlight ? 'linear-gradient(135deg,#f59e0b,#ea580c)' : av }}
            >
              {skill.profiles?.full_name?.[0]?.toUpperCase() ?? 'P'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="font-semibold text-sm text-white truncate max-w-[90px] sm:max-w-[110px]">
                  {skill.profiles?.full_name ?? 'Provider'}
                </p>
                <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                {skill.is_available_now && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />Online
                  </span>
                )}
              </div>
              <p className="text-xs text-white/50 truncate mt-0.5">{skill.title}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(isSpotlight || featured) && (
                <Badge className="text-[9px] px-1.5 py-0 bg-yellow-400/15 text-yellow-400 border-yellow-400/30 font-bold">
                  ● Featured
                </Badge>
              )}
              {isPremium && !isSpotlight && (
                <Badge className="text-[9px] px-1.5 py-0 bg-orange-400/15 text-orange-400 border-orange-400/30 font-bold gap-0.5">
                  <Flame className="h-2 w-2" />Hot
                </Badge>
              )}
              <button type="button" className="h-7 w-7 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-white/40 hover:text-rose-400 transition-colors">
                <Heart className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Tags */}
          {skill.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {skill.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] bg-white/8 border border-white/10 text-white/55 rounded-md px-2 py-0.5">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Rating + location row */}
          <div className="flex items-center gap-3 flex-wrap mb-4">
            <StarRating rating={skill.avg_rating} count={skill.total_reviews} />
            {skill.location && (
              <span className="flex items-center gap-1 text-[11px] text-white/40">
                <MapPin className="h-3 w-3 shrink-0" />{skill.location}
              </span>
            )}
            {skill.is_online && (
              <span className="flex items-center gap-1 text-[11px] text-white/40">
                <Wifi className="h-3 w-3 shrink-0" />Online
              </span>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] text-white/35 mb-0.5">Starting from</p>
              <p className="text-lg font-black text-primary leading-none">
                {skill.hourly_price
                  ? <>₹{skill.hourly_price.toLocaleString()}<span className="text-[11px] font-normal text-white/40">/hr</span></>
                  : skill.project_price
                  ? <>₹{skill.project_price.toLocaleString()}<span className="text-[11px] font-normal text-white/40">/proj</span></>
                  : '—'}
              </p>
            </div>
            <button
              type="button"
              className="h-9 px-4 rounded-xl text-xs font-bold text-white transition-all"
              style={{ background: isSpotlight || featured ? 'linear-gradient(135deg,#f59e0b,#ea580c)' : 'hsl(var(--primary))' }}
            >
              View Profile
            </button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// ── Simple steps row ───────────────────────────────────────────────────────────
function SimpleStep({ n, title, desc, icon }: { n: number; title: string; desc: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4">
      <div className="h-9 w-9 rounded-full flex items-center justify-center shrink-0 text-white font-black text-sm"
        style={{ background: 'hsl(var(--primary))' }}>
        {n}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-xs text-white/50 mt-0.5 leading-relaxed">{desc}</p>
      </div>
      <div className="shrink-0 mt-0.5 text-white/25">{icon}</div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function RentMySkillHome() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<RmsCategory[]>([]);
  const [featured, setFeatured] = useState<RmsSkill[]>([]);
  const [boosted, setBoosted] = useState<RmsSkill[]>([]);

  // ── Live rotating profiles (refresh every 2 min) ───────────────────────────
  const LIVE_REFRESH_MS = 120_000; // 2 minutes
  const [liveProfiles, setLiveProfiles]   = useState<RmsSkill[]>([]);
  const [newProfileIds, setNewProfileIds] = useState<Set<string>>(new Set());
  const [countdown, setCountdown]         = useState(LIVE_REFRESH_MS / 1000);
  const liveInitialized = useRef(false);

  const fetchLiveProfiles = useCallback(async (prevIds: Set<string>) => {
    try {
      const r = await getSkills({ page: 1, page_size: 6 });
      const next = r.skills;
      const incoming = new Set(next.filter(s => !prevIds.has(s.id)).map(s => s.id));
      setLiveProfiles(next);
      setNewProfileIds(incoming);
      // Clear NEW badges after 6 s
      if (incoming.size > 0) {
        setTimeout(() => setNewProfileIds(new Set()), 6000);
      }
      return new Set(next.map(s => s.id));
    } catch {
      return prevIds;
    }
  }, []);

  useEffect(() => {
    if (liveInitialized.current) return;
    liveInitialized.current = true;
    let currentIds = new Set<string>();

    fetchLiveProfiles(currentIds).then(ids => { currentIds = ids; });

    // Countdown tick
    const tickMs = 1000;
    let remaining = LIVE_REFRESH_MS / 1000;
    const ticker = setInterval(() => {
      remaining -= 1;
      setCountdown(remaining);
      if (remaining <= 0) {
        remaining = LIVE_REFRESH_MS / 1000;
        setCountdown(remaining);
        fetchLiveProfiles(currentIds).then(ids => { currentIds = ids; });
      }
    }, tickMs);

    return () => clearInterval(ticker);
  }, [fetchLiveProfiles]);

  // ── Live activity feed ─────────────────────────────────────────────────────
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const feedInitialized = useRef(false);

  useEffect(() => {
    if (feedInitialized.current) return;
    feedInitialized.current = true;

    const seed = async () => {
      const [{ data: bookings }, { data: enquiries }, { data: skills }] = await Promise.all([
        supabase.from('rms_bookings').select('id, created_at, rms_skills(title), profiles!customer_id(full_name)').order('created_at', { ascending: false }).limit(4),
        supabase.from('rms_enquiries').select('id, created_at, rms_skills(title), profiles!customer_id(full_name)').order('created_at', { ascending: false }).limit(3),
        supabase.from('rms_skills').select('id, created_at, title, profiles!provider_id(full_name)').order('created_at', { ascending: false }).limit(3),
      ]);
      const items: FeedItem[] = [];
      (bookings ?? []).forEach((b: Record<string, unknown>) => {
        const customer = (b.profiles as { full_name?: string } | null)?.full_name;
        const title    = (b.rms_skills as { title?: string } | null)?.title;
        if (!customer || !title) return;
        items.push({ id: `b-${b.id}`, type: 'booking', text: `${customer.split(' ')[0]} just hired for "${title}"`, time: new Date(b.created_at as string), isNew: false });
      });
      (enquiries ?? []).forEach((e: Record<string, unknown>) => {
        const customer = (e.profiles as { full_name?: string } | null)?.full_name;
        const title    = (e.rms_skills as { title?: string } | null)?.title;
        if (!customer || !title) return;
        items.push({ id: `e-${e.id}`, type: 'enquiry', text: `${customer.split(' ')[0]} sent an enquiry for "${title}"`, time: new Date(e.created_at as string), isNew: false });
      });
      (skills ?? []).forEach((s: Record<string, unknown>) => {
        const provider = (s.profiles as { full_name?: string } | null)?.full_name;
        if (!provider || !s.title) return;
        items.push({ id: `s-${s.id}`, type: 'skill', text: `${provider.split(' ')[0]} listed a new skill: "${s.title}"`, time: new Date(s.created_at as string), isNew: false });
      });
      items.sort((a, b) => b.time.getTime() - a.time.getTime());
      setFeedItems(items.slice(0, 8));
    };
    seed().catch(() => {});
  }, []);

  useRealtimeChannel('rms-home-bookings', [{
    event: 'INSERT', table: 'rms_bookings',
    callback: async (payload) => {
      const newId = (payload.new as { id?: string }).id;
      if (!newId) return;
      const { data } = await supabase.from('rms_bookings').select('id, created_at, rms_skills(title), profiles!customer_id(full_name)').eq('id', newId).maybeSingle();
      if (!data) return;
      const d = data as Record<string, unknown>;
      const customer = (d.profiles as { full_name?: string } | null)?.full_name;
      const title    = (d.rms_skills as { title?: string } | null)?.title;
      if (!customer || !title) return;
      const item: FeedItem = { id: `b-${newId}`, type: 'booking', text: `${customer.split(' ')[0]} just hired for "${title}"`, time: new Date(), isNew: true };
      setFeedItems(prev => [item, ...prev].slice(0, 10));
      setTimeout(() => setFeedItems(prev => prev.map(f => f.id === item.id ? { ...f, isNew: false } : f)), 8000);
    },
  }]);

  useRealtimeChannel('rms-home-skills', [{
    event: 'INSERT', table: 'rms_skills',
    callback: async (payload) => {
      const newId = (payload.new as { id?: string }).id;
      if (!newId) return;
      const { data } = await supabase.from('rms_skills').select('id, created_at, title, profiles!provider_id(full_name)').eq('id', newId).maybeSingle();
      if (!data) return;
      const d = data as Record<string, unknown>;
      const provider = (d.profiles as { full_name?: string } | null)?.full_name;
      if (!provider || !d.title) return;
      const item: FeedItem = { id: `s-${newId}`, type: 'skill', text: `${provider.split(' ')[0]} listed a new skill: "${d.title}"`, time: new Date(), isNew: true };
      setFeedItems(prev => [item, ...prev].slice(0, 10));
      setTimeout(() => setFeedItems(prev => prev.map(f => f.id === item.id ? { ...f, isNew: false } : f)), 8000);
    },
  }]);

  useRealtimeChannel('rms-home-enquiries', [{
    event: 'INSERT', table: 'rms_enquiries',
    callback: async (payload) => {
      const newId = (payload.new as { id?: string }).id;
      if (!newId) return;
      const { data } = await supabase.from('rms_enquiries').select('id, created_at, rms_skills(title), profiles!customer_id(full_name)').eq('id', newId).maybeSingle();
      if (!data) return;
      const d = data as Record<string, unknown>;
      const customer = (d.profiles as { full_name?: string } | null)?.full_name;
      const title    = (d.rms_skills as { title?: string } | null)?.title;
      if (!customer || !title) return;
      const item: FeedItem = { id: `e-${newId}`, type: 'enquiry', text: `${customer.split(' ')[0]} sent an enquiry for "${title}"`, time: new Date(), isNew: true };
      setFeedItems(prev => [item, ...prev].slice(0, 10));
      setTimeout(() => setFeedItems(prev => prev.map(f => f.id === item.id ? { ...f, isNew: false } : f)), 8000);
    },
  }]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
    getSkills({ page: 1, page_size: 6 }).then(r => setFeatured(r.skills)).catch(() => {});
    getBoostedSkills(6).then(setBoosted).catch(() => {});
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/rent-my-skill/search?q=${encodeURIComponent(search)}`);
  };



  // Platform stats — derived from shared constants so they match Home & other pages
  const jobsAvailable  = BASE_JOBS_EVER   + feedItems.filter(f => f.type === 'skill').length * 3;
  const activeBidders  = BASE_BIDDERS     + feedItems.filter(f => f.type === 'enquiry').length;
  const joiningNow     = SEED_JOINING_NOW + feedItems.filter(f => f.type === 'skill').length;
  const placements     = BASE_PLACEMENTS  + feedItems.filter(f => f.type === 'booking').length * 2;

  return (
    <div className="min-h-screen text-white" style={{ background: '#0d0820' }}>

      {/* ── HERO ──────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-8 pb-6 px-4">
        {/* Radial purple glow */}
        <div className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(120,50,230,0.45) 0%, transparent 70%)' }} />

        <div className="relative z-10 mx-auto max-w-6xl">

          {/* Two-column hero layout on desktop */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:gap-12">

          {/* Left: headline + search */}
          <div className="flex-1 min-w-0">

          {/* Top badge chip */}
          <div className="flex justify-center lg:justify-start mb-6">
            <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[11px] font-bold"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)', color: 'rgba(255,255,255,0.7)' }}>
              <Users className="h-3.5 w-3.5" style={{ color: '#a78bfa' }} />
              250,000+ Professionals · AI Matched
            </span>
          </div>

          {/* Headline */}
          <div className="mb-2">
            <h1 className="text-[2.4rem] md:text-[3rem] lg:text-[3.6rem] font-extrabold leading-[1.1] tracking-tight text-white">
              Find the Right Expert
            </h1>
            <h1 className="text-[2.4rem] md:text-[3rem] lg:text-[3.6rem] font-extrabold leading-[1.1] tracking-tight"
              style={{ color: '#9333ea' }}>
              in 5 Minutes.
            </h1>
          </div>

          {/* Sub-tags */}
          <p className="text-sm mb-7 flex items-center gap-1.5 flex-wrap" style={{ color: 'rgba(255,255,255,0.45)' }}>
            <span>AI scans</span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
            <span>Matches skills</span>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
            <span>One click apply</span>
          </p>

          {/* Search card */}
          <div className="rounded-2xl p-1 mb-6" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            {/* Skill search */}
            <div className="flex items-center gap-3 px-3 py-2.5">
              <Search className="h-4 w-4 shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch(e as unknown as React.FormEvent)}
                placeholder="Skill title, or keyword"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30 text-white"
              />
            </div>
            {/* Divider */}
            <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '0 12px' }} />
            {/* Location */}
            <div className="flex items-center gap-3 px-3 py-2.5">
              <MapPin className="h-4 w-4 shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }} />
              <input
                placeholder="India"
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-white/30 text-white"
              />
              <button type="button" className="h-7 w-7 rounded-full flex items-center justify-center shrink-0"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                <Activity className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.45)' }} />
              </button>
            </div>
            {/* Search button */}
            <button type="button" onClick={handleSearch as unknown as React.MouseEventHandler}
              className="w-full flex items-center justify-between mt-1 h-12 px-5 rounded-xl font-bold text-white text-sm transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
              <span>Search Skills</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* ── 4 QUICK-NAV ICONS ── */}
          <div className="grid grid-cols-4 gap-2 sm:gap-3 mb-2">
            {[
              { icon: <Briefcase className="h-6 w-6" />,  label: 'Browse Skills',  to: '/rent-my-skill/search', bg: 'rgba(255,255,255,0.07)' },
              { icon: <Zap className="h-6 w-6" />,        label: 'Bid & Earn',     to: '/rent-my-skill/create',  bg: '#9333ea' },
              { icon: <Activity className="h-6 w-6" />,   label: 'Live Market',    to: '/rent-my-skill/search', bg: 'rgba(255,255,255,0.07)' },
              { icon: <Star className="h-6 w-6" />,       label: 'Top Rated',      to: '/rent-my-skill/search?sort=rating', bg: '#d97706' },
            ].map(item => (
              <Link key={item.label} to={item.to}>
                <div className="flex flex-col items-center gap-2">
                  <div className="h-14 w-14 rounded-2xl flex items-center justify-center text-white transition-transform hover:scale-105"
                    style={{ background: item.bg, border: item.bg === 'rgba(255,255,255,0.07)' ? '1px solid rgba(255,255,255,0.12)' : 'none' }}>
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-semibold text-center leading-tight" style={{ color: 'rgba(255,255,255,0.6)' }}>
                    {item.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          </div>{/* end left column */}

          {/* Right: desktop-only stat panel */}
          <div className="hidden lg:flex flex-col gap-4 w-80 shrink-0">
            {[
              { icon: <Briefcase className="h-5 w-5" />, iconBg: 'rgba(124,58,237,0.2)', iconColor: '#a78bfa', value: '12,489+', label: 'Skills Available', sub: 'Updated live', subColor: '#4ade80' },
              { icon: <Users className="h-5 w-5" />,     iconBg: 'rgba(234,88,12,0.2)',  iconColor: '#fb923c', value: '3,260+',  label: 'Active Enquiries', sub: 'Live hiring activity', subColor: '#4ade80' },
              { icon: <TrendingUp className="h-5 w-5" />,iconBg: 'rgba(22,163,74,0.2)',  iconColor: '#4ade80', value: '8,900+',  label: 'Placements', sub: 'This month', subColor: '#4ade80' },
            ].map(stat => (
              <div key={stat.label} className="rounded-2xl p-4 flex items-center gap-4"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: stat.iconBg, color: stat.iconColor }}>
                  {stat.icon}
                </div>
                <div>
                  <p className="text-xl font-black text-white leading-none">{stat.value}</p>
                  <p className="text-xs font-semibold mt-0.5" style={{ color: 'rgba(255,255,255,0.6)' }}>{stat.label}</p>
                  <p className="text-[10px] font-bold mt-0.5" style={{ color: stat.subColor }}>{stat.sub}</p>
                </div>
              </div>
            ))}
          </div>
          </div>{/* end two-col flex */}
        </div>{/* end max-w-6xl */}
      </section>

      {/* ── PLATFORM HIGHLIGHTS ───────────────────────────────────────────────── */}
      <section className="px-4 py-6">
        <div className="mx-auto max-w-6xl">
          {/* Header row */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-white">Platform Highlights</h2>
            <span className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: '#4ade80' }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
              </span>
              Live
            </span>
          </div>

          {/* 2×2 stat grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { icon: <Briefcase className="h-5 w-5" />, iconBg: 'rgba(124,58,237,0.2)', iconColor: '#a78bfa', value: `${jobsAvailable.toLocaleString()}+`, label: 'Skills Available', sub: `Refreshed ${String(Math.floor((LIVE_REFRESH_MS / 1000 - countdown) / 60)).padStart(2,'0')}:${String((LIVE_REFRESH_MS / 1000 - countdown) % 60).padStart(2,'0')}`, subColor: '#4ade80' },
              { icon: <Users className="h-5 w-5" />,     iconBg: 'rgba(234,88,12,0.2)',  iconColor: '#fb923c', value: `${activeBidders.toLocaleString()}+`, label: 'Active Enquiries', sub: 'Live hiring activity',  subColor: '#4ade80' },
              { icon: <TrendingUp className="h-5 w-5" />,iconBg: 'rgba(22,163,74,0.2)',  iconColor: '#4ade80', value: `${joiningNow.toLocaleString()}+`,  label: 'Joining Now',    sub: 'Right now',             subColor: '#4ade80' },
              { icon: <Globe className="h-5 w-5" />,     iconBg: 'rgba(37,99,235,0.2)',  iconColor: '#60a5fa', value: `${placements.toLocaleString()}+`,  label: 'Placements',    sub: 'This month',            subColor: '#4ade80' },
            ].map(stat => (
              <div key={stat.label} className="rounded-2xl p-4 flex flex-col gap-2"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center justify-between">
                  <div className="h-9 w-9 rounded-xl flex items-center justify-center"
                    style={{ background: stat.iconBg, color: stat.iconColor }}>
                    {stat.icon}
                  </div>
                  <ArrowRight className="h-4 w-4" style={{ color: 'rgba(255,255,255,0.25)' }} />
                </div>
                <div>
                  <p className="text-xl font-black text-white leading-none">{stat.value}</p>
                  <p className="text-xs font-semibold mt-0.5" style={{ color: 'rgba(255,255,255,0.6)' }}>{stat.label}</p>
                  <p className="text-[10px] font-bold mt-1" style={{ color: stat.subColor }}>{stat.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── POPULAR CATEGORIES ────────────────────────────────────────────────── */}
      <section className="px-4 py-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-white">Popular Categories</h2>
            <Link to="/rent-my-skill/search">
              <span className="text-xs font-semibold flex items-center gap-1" style={{ color: '#a78bfa' }}>
                View All <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          </div>
          {(() => {
            type CatTile = { id: string; name: string; icon: string | null; count?: number };
            const tiles: CatTile[] = categories.length > 0
              ? categories.slice(0, 8).map(c => ({ id: c.id, name: c.name, icon: c.icon }))
              : [
                  { id: '1', name: 'Design',       icon: 'Palette',   count: 1200 },
                  { id: '2', name: 'Writing',       icon: 'PenLine',   count: 950  },
                  { id: '3', name: 'Marketing',     icon: 'Megaphone', count: 1100 },
                  { id: '4', name: 'Web Dev',       icon: 'Globe',     count: 1500 },
                  { id: '5', name: 'Video',         icon: 'Video',     count: 850  },
                  { id: '6', name: 'Admin',         icon: 'Users',     count: 900  },
                  { id: '7', name: 'Finance',       icon: 'Calculator',count: 700  },
                  { id: '8', name: 'Music',         icon: 'Music',     count: 400  },
                ];
            return (
              <div className="grid grid-cols-4 md:grid-cols-8 gap-2 sm:gap-3">
                {tiles.map((cat, idx) => {
                  const c = CAT_COLORS[idx % 8];
                  return (
                    <Link key={cat.id} to={`/rent-my-skill/search?category=${cat.id}`}>
                      <motion.div whileHover={{ y: -2 }} transition={{ duration: 0.15 }}
                        className="flex flex-col items-center text-center gap-1.5 p-3 rounded-2xl cursor-pointer"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                        <div className="h-11 w-11 rounded-xl flex items-center justify-center"
                          style={{ background: c.bg, color: c.icon }}>
                          {ICON_MAP[cat.icon ?? ''] ?? <Briefcase className="h-5 w-5" />}
                        </div>
                        <p className="text-[10px] font-semibold leading-tight text-balance" style={{ color: 'rgba(255,255,255,0.7)' }}>
                          {cat.name}
                        </p>
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── SKILL MATCH ENGINE CTA (mirrors "AI Match Engine" card) ──────────── */}
      <section className="px-4 py-6">
        <div className="mx-auto max-w-6xl">
          <div className="relative rounded-2xl p-5 overflow-hidden flex items-center gap-4"
            style={{ background: 'linear-gradient(135deg,#6d28d9 0%,#7c3aed 60%,#4f46e5 100%)' }}>
            {/* Glow blob */}
            <div className="pointer-events-none absolute right-0 top-0 h-full w-48 opacity-30"
              style={{ background: 'radial-gradient(ellipse at right, rgba(255,255,255,0.3) 0%, transparent 70%)' }} />
            <div className="flex-1 min-w-0 relative z-10">
              <p className="font-extrabold text-white text-base leading-tight">Skill Match Engine</p>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'rgba(255,255,255,0.75)' }}>
                Get skill recommendations that fit your project perfectly.
              </p>
              <Link to="/rent-my-skill/search">
                <button type="button"
                  className="mt-3 h-9 px-5 rounded-xl text-xs font-black text-white transition-opacity hover:opacity-90"
                  style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)' }}>
                  Find My Match Now
                </button>
              </Link>
            </div>
            {/* Decorative AI chip graphic */}
            <div className="relative z-10 shrink-0">
              <div className="h-20 w-20 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.12)', border: '2px solid rgba(255,255,255,0.2)' }}>
                <div className="h-12 w-12 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(124,58,237,0.6)', border: '1px solid rgba(167,139,250,0.5)' }}>
                  <Sparkles className="h-7 w-7 text-white" />
                </div>
              </div>
              {/* Corner pins */}
              {['-top-1 -left-1','-top-1 -right-1','-bottom-1 -left-1','-bottom-1 -right-1'].map(pos => (
                <div key={pos} className={`absolute ${pos} h-2 w-2 rounded-full`}
                  style={{ background: 'rgba(167,139,250,0.8)' }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── POST A JOB FREE BANNER ────────────────────────────────────────────── */}
      <section className="px-4 py-2">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4 rounded-2xl px-4 py-4"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}>
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: 'rgba(167,139,250,0.18)' }}>
                <Zap className="h-4 w-4" style={{ color: '#c4b5fd' }} />
              </div>
              <div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="font-extrabold text-white text-xs">Find the Right Expert in Just Minutes</p>
                  <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full"
                    style={{ background: 'rgba(74,222,128,0.18)', border: '1px solid rgba(74,222,128,0.4)', color: '#4ade80' }}>
                    FREE
                  </span>
                </div>
                <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>Post a job is free · Get matched instantly</p>
              </div>
            </div>
            <Link to="/rent-my-skill/create" className="shrink-0">
              <button type="button"
                className="h-9 px-4 rounded-xl text-[11px] font-black text-white whitespace-nowrap flex items-center gap-1.5"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                Post Free <ArrowRight className="h-3 w-3" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── LIVE PROFILES (refresh every 2 min) ───────────────────────────────── */}
      <section className="px-4 py-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="mx-auto max-w-6xl">

          {/* Section header */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                  <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
                </span>
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: '#4ade80' }}>Live</span>
                <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>· Updates every 2 min</span>
              </div>
              <h2 className="text-base font-extrabold text-white">Latest Skill Profiles</h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative h-8 w-8 flex items-center justify-center">
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 36 36" width="32" height="32">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#a78bfa" strokeWidth="3" strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 14}`}
                    strokeDashoffset={`${2 * Math.PI * 14 * (1 - countdown / (LIVE_REFRESH_MS / 1000))}`}
                    style={{ transition: 'stroke-dashoffset 1s linear' }} />
                </svg>
                <span className="text-[9px] font-black tabular-nums" style={{ color: '#a78bfa' }}>
                  {countdown < 60 ? `${countdown}s` : `${Math.ceil(countdown / 60)}m`}
                </span>
              </div>
              <Link to="/rent-my-skill/search">
                <span className="text-xs font-semibold flex items-center gap-1" style={{ color: '#a78bfa' }}>
                  View All <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </div>
          </div>

          {/* Profile cards — vertical stack on mobile, 2-col on md, 3-col on lg+ */}
          {liveProfiles.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[140px] rounded-2xl animate-pulse"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <AnimatePresence mode="popLayout">
                {liveProfiles.slice(0, 6).map((skill, i) => (
                  <div key={skill.id} className="relative">
                    <AnimatePresence>
                      {newProfileIds.has(skill.id) && (
                        <motion.div key="nb"
                          initial={{ opacity: 0, scale: 0.6, y: -6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.7 }}
                          transition={{ duration: 0.3 }}
                          className="absolute -top-2 -right-2 z-10 text-[9px] font-black px-2 py-0.5 rounded-full shadow-lg"
                          style={{ background: 'linear-gradient(135deg,#4ade80,#22c55e)', color: '#052e16', boxShadow: '0 0 10px rgba(74,222,128,0.5)' }}>
                          NEW
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <motion.div layout
                      initial={{ opacity: 0, scale: 0.96, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -8 }}
                      transition={{ duration: 0.3, delay: i * 0.04 }}>
                      <ProviderCard skill={skill} index={i} featured={skill.boost_plan === 'spotlight'} />
                    </motion.div>
                  </div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Progress bar */}
          <div className="mt-5 flex items-center gap-3">
            <div className="flex-1 h-0.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg,#7c3aed,#a78bfa)' }}
                animate={{ width: `${((LIVE_REFRESH_MS / 1000 - countdown) / (LIVE_REFRESH_MS / 1000)) * 100}%` }}
                transition={{ duration: 1, ease: 'linear' }} />
            </div>
            <span className="text-[10px] font-bold shrink-0" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Refreshing in {countdown}s
            </span>
          </div>
        </div>
      </section>

      {/* ── LIVE ACTIVITY TICKER ──────────────────────────────────────────────── */}
      {feedItems.length > 0 && (
        <section className="px-4 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.015)' }}>
          <div className="mx-auto max-w-6xl flex items-center gap-3">
            <span className="flex items-center gap-1.5 shrink-0 text-[11px] font-bold" style={{ color: '#4ade80' }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
              </span>Live
            </span>
            <div className="flex-1 min-w-0 overflow-hidden">
              <AnimatePresence mode="wait">
                {feedItems.slice(0, 1).map(item => (
                  <motion.p key={item.id}
                    initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                    transition={{ duration: 0.25 }}
                    className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.6)' }}>
                    {item.type === 'booking' && <Handshake className="inline h-3 w-3 mr-1" style={{ color: '#a78bfa' }} />}
                    {item.type === 'enquiry' && <Send className="inline h-3 w-3 mr-1" style={{ color: '#818cf8' }} />}
                    {item.type === 'skill'   && <Sparkles className="inline h-3 w-3 mr-1" style={{ color: '#4ade80' }} />}
                    {item.text}
                    <span className="ml-1.5 text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>{timeAgo(item.time)}</span>
                  </motion.p>
                ))}
              </AnimatePresence>
            </div>
            <Link to="/rent-my-skill/search" className="shrink-0">
              <span className="text-[10px] font-semibold" style={{ color: '#a78bfa' }}>Browse All</span>
            </Link>
          </div>
        </section>
      )}

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────────── */}
      <section className="px-4 py-8 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] font-bold uppercase tracking-widest mb-1 text-center" style={{ color: '#a78bfa' }}>How It Works</p>
          <h2 className="text-base font-extrabold text-white text-center mb-6">Simple Steps</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl p-5 border space-y-4"
              style={{ background: 'rgba(124,58,237,0.07)', borderColor: 'rgba(167,139,250,0.18)' }}>
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#a78bfa' }}>For Customers</p>
              <SimpleStep n={1} title="Post Your Requirement" desc="Tell us what skill you need." icon={<SendHorizonal className="h-4 w-4" />} />
              <SimpleStep n={2} title="Get Matched Instantly"  desc="We match you with the best experts." icon={<Users className="h-4 w-4" />} />
              <SimpleStep n={3} title="Hire & Get It Done"     desc="Collaborate and get the job done." icon={<CheckCircle2 className="h-4 w-4" />} />
            </div>
            <div className="rounded-2xl p-5 border space-y-4"
              style={{ background: 'rgba(99,60,220,0.07)', borderColor: 'rgba(167,139,250,0.15)' }}>
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#818cf8' }}>For Providers</p>
              <SimpleStep n={1} title="List Your Skill"    desc="Create a profile with pricing & availability." icon={<PenLine className="h-4 w-4" />} />
              <SimpleStep n={2} title="Get Discovered"     desc="Clients search and enquire for your service." icon={<Megaphone className="h-4 w-4" />} />
              <SimpleStep n={3} title="Keep 100% Earnings" desc="No commission ever. Every rupee is yours." icon={<TrendingUp className="h-4 w-4" />} />
            </div>
          </div>
        </div>
      </section>

      {/* ── BECOME A PROVIDER CTA ─────────────────────────────────────────────── */}
      <section className="px-4 py-6 pb-12">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-5 rounded-2xl px-5 py-5 border"
            style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.22),rgba(67,56,202,0.16))', borderColor: 'rgba(167,139,250,0.25)' }}>
            <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'rgba(167,139,250,0.2)', border: '1px solid rgba(167,139,250,0.3)' }}>
              <Crown className="h-6 w-6" style={{ color: '#fbbf24' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-white text-sm">Become a Skill Provider</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Earn 100% · No commission. Ever.</p>
            </div>
            <Link to="/rent-my-skill/create" className="shrink-0">
              <Button size="sm" className="h-9 px-5 rounded-xl font-bold text-xs"
                style={{ background: 'white', color: '#1e1033' }}>
                Join Now
              </Button>
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
