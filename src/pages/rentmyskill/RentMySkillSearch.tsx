import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Search, MapPin, Wifi, Star, Filter, X,
  SlidersHorizontal, ChevronDown, ChevronLeft, ChevronRight,
  Briefcase, Zap, Flame, CheckCircle2, Users, TrendingUp, ArrowLeft,
  Heart, Crown,
} from 'lucide-react';
import { getSkills, getCategories, getBoostedSkills } from '@/lib/rentmyskill';
import type { RmsSkill, RmsCategory, SkillFilters } from '@/lib/rentmyskill';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { motion, AnimatePresence } from 'framer-motion';
import { useSubscription } from '@/hooks/useSubscription';

// ── Avatar gradient palette ────────────────────────────────────────────────────
const AVATAR_GRAD = [
  'linear-gradient(135deg,#7c3aed,#a855f7)',
  'linear-gradient(135deg,#2563eb,#06b6d4)',
  'linear-gradient(135deg,#059669,#10b981)',
  'linear-gradient(135deg,#ea580c,#f59e0b)',
  'linear-gradient(135deg,#db2777,#ec4899)',
  'linear-gradient(135deg,#6366f1,#8b5cf6)',
];

// ── Dark provider card (horizontal) ───────────────────────────────────────────
function ProviderCard({ skill, index = 0, sponsored = false }: { skill: RmsSkill; index?: number; sponsored?: boolean }) {
  const isSpotlight = skill.boost_plan === 'spotlight';
  const isPremium   = skill.boost_plan === 'premium';
  const g = index % 6;

  return (
    <Link to={`/rent-my-skill/provider/${skill.id}`}>
      <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
        <div className={`group rounded-2xl border p-4 md:p-5 transition-all duration-200 cursor-pointer
          ${isSpotlight || sponsored
            ? 'border-yellow-500/45 bg-[rgba(245,158,11,0.05)] shadow-[0_0_0_1px_rgba(245,158,11,0.12),0_6px_24px_rgba(0,0,0,0.5)]'
            : 'border-white/10 bg-white/[0.04] hover:border-primary/40 hover:bg-white/[0.07] shadow-[0_4px_20px_rgba(0,0,0,0.4)]'
          }`}
        >
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div
              className="h-12 w-12 rounded-xl flex items-center justify-center font-bold text-base text-white shrink-0 shadow-lg"
              style={{ background: isSpotlight || sponsored ? 'linear-gradient(135deg,#f59e0b,#ea580c)' : AVATAR_GRAD[g] }}
            >
              {skill.profiles?.full_name?.[0]?.toUpperCase() ?? 'P'}
            </div>

            {/* Body */}
            <div className="flex-1 min-w-0">
              {/* Name row */}
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="font-semibold text-sm text-white truncate max-w-[160px]">
                      {skill.profiles?.full_name ?? 'Provider'}
                    </p>
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: '#a78bfa' }} />
                    {skill.is_available_now && (
                      <span className="flex items-center gap-1 text-[10px] font-bold" style={{ color: '#4ade80' }}>
                        <span className="h-1.5 w-1.5 rounded-full animate-pulse shrink-0" style={{ background: '#4ade80' }} />
                        Online
                      </span>
                    )}
                    {isSpotlight && (
                      <Badge className="text-[9px] px-1.5 py-0 gap-0.5 border font-bold"
                        style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', borderColor: 'rgba(245,158,11,0.3)' }}>
                        <Star className="h-2 w-2 fill-current" />Featured
                      </Badge>
                    )}
                    {isPremium && !isSpotlight && (
                      <Badge className="text-[9px] px-1.5 py-0 gap-0.5 border font-bold"
                        style={{ background: 'rgba(251,146,60,0.15)', color: '#fb923c', borderColor: 'rgba(251,146,60,0.3)' }}>
                        <Flame className="h-2 w-2" />Hot
                      </Badge>
                    )}
                    {sponsored && !isSpotlight && !isPremium && (
                      <Badge className="text-[9px] px-1.5 py-0 gap-0.5 border font-bold"
                        style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', borderColor: 'rgba(167,139,250,0.3)' }}>
                        <Zap className="h-2 w-2" />Boosted
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs mt-0.5 line-clamp-1" style={{ color: 'rgba(255,255,255,0.45)' }}>{skill.title}</p>
                </div>

                {/* Price */}
                <div className="text-right shrink-0">
                  <p className="text-base font-black leading-none" style={{ color: '#a78bfa' }}>
                    {skill.hourly_price
                      ? <>₹{skill.hourly_price.toLocaleString()}<span className="text-[11px] font-normal" style={{ color: 'rgba(255,255,255,0.35)' }}>/hr</span></>
                      : skill.daily_price
                      ? <>₹{skill.daily_price.toLocaleString()}<span className="text-[11px] font-normal" style={{ color: 'rgba(255,255,255,0.35)' }}>/day</span></>
                      : skill.project_price
                      ? <>₹{skill.project_price.toLocaleString()}<span className="text-[11px] font-normal" style={{ color: 'rgba(255,255,255,0.35)' }}>/proj</span></>
                      : '—'}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.3)' }}>Starting from</p>
                </div>
              </div>

              {/* Tags */}
              {skill.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {skill.tags.slice(0, 4).map(tag => (
                    <span key={tag} className="text-[10px] rounded-md px-2 py-0.5"
                      style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Meta + CTA row */}
              <div className="flex items-center justify-between flex-wrap gap-x-4 gap-y-1 mt-3">
                <div className="flex items-center gap-3 flex-wrap text-xs">
                  <span className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} className={`h-3 w-3 text-yellow-400 ${skill.total_reviews > 0 && i <= Math.round(skill.avg_rating) ? 'fill-current' : 'opacity-20'}`} />
                    ))}
                    {skill.total_reviews > 0 ? (
                      <>
                        <span className="ml-1 font-bold text-white">{skill.avg_rating.toFixed(1)}</span>
                        <span className="ml-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>({skill.total_reviews})</span>
                      </>
                    ) : (
                      <span className="ml-1 text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>No ratings yet</span>
                    )}
                  </span>
                  {skill.location && (
                    <span className="flex items-center gap-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      <MapPin className="h-3 w-3 shrink-0" />{skill.location}
                    </span>
                  )}
                  {skill.is_online && (
                    <span className="flex items-center gap-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      <Wifi className="h-3 w-3 shrink-0" />Online
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button type="button" className="h-7 w-7 rounded-full flex items-center justify-center transition-colors"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                    onClick={e => e.preventDefault()}>
                    <Heart className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.35)' }} />
                  </button>
                  <button type="button"
                    className="h-8 px-4 rounded-xl text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: isSpotlight || sponsored ? 'linear-gradient(135deg,#f59e0b,#ea580c)' : 'hsl(var(--primary))' }}>
                    View Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// ── Dark filter panel (sidebar + sheet) ───────────────────────────────────────
function FilterPanel({
  categories, filters, setFilters, onClear,
}: {
  categories: RmsCategory[];
  filters: SkillFilters;
  setFilters: (f: SkillFilters) => void;
  onClear: () => void;
}) {
  const toggle = (key: 'is_online' | 'is_offline' | 'is_available_now') =>
    setFilters({ ...filters, [key]: filters[key] ? undefined : true, page: 1 });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="font-bold text-sm flex items-center gap-2 text-white">
          <SlidersHorizontal className="h-4 w-4" style={{ color: '#a78bfa' }} /> Filters
        </p>
        <button type="button" onClick={onClear}
          className="flex items-center gap-1 text-xs font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.4)' }}>
          <X className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />

      {/* Category */}
      <div className="space-y-2.5">
        <Label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Category</Label>
        <Select
          value={filters.category_id ?? 'all'}
          onValueChange={v => setFilters({ ...filters, category_id: v === 'all' ? undefined : v, page: 1 })}
        >
          <SelectTrigger className="h-9 text-sm border rounded-xl"
            style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)', color: 'white' }}>
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Availability */}
      <div className="space-y-2.5">
        <Label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Availability</Label>
        <button type="button" onClick={() => toggle('is_available_now')}
          className="w-full flex items-center gap-2.5 text-xs rounded-xl px-3 py-2.5 border transition-all font-medium"
          style={filters.is_available_now
            ? { background: 'rgba(74,222,128,0.1)', borderColor: 'rgba(74,222,128,0.4)', color: '#4ade80' }
            : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
          }>
          <span className="h-2 w-2 rounded-full shrink-0"
            style={{ background: filters.is_available_now ? '#4ade80' : 'rgba(255,255,255,0.25)' }} />
          Available Now
          {filters.is_available_now && <span className="ml-auto text-[10px] font-black">✓</span>}
        </button>
      </div>

      {/* Work mode */}
      <div className="space-y-2.5">
        <Label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Work Mode</Label>
        <div className="space-y-2">
          {[
            { key: 'is_online' as const,  label: 'Online / Remote', icon: <Wifi className="h-3.5 w-3.5 shrink-0" /> },
            { key: 'is_offline' as const, label: 'On-site / Offline', icon: <MapPin className="h-3.5 w-3.5 shrink-0" /> },
          ].map(opt => (
            <button key={opt.key} type="button" onClick={() => toggle(opt.key)}
              className="w-full flex items-center gap-2.5 text-xs rounded-xl px-3 py-2.5 border transition-all font-medium"
              style={filters[opt.key]
                ? { background: 'rgba(167,139,250,0.12)', borderColor: 'rgba(167,139,250,0.4)', color: '#a78bfa' }
                : { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }
              }>
              {opt.icon}{opt.label}
              {filters[opt.key] && <span className="ml-auto text-[10px] font-black">✓</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Min rating */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Min Rating</Label>
          <span className="text-xs font-black" style={{ color: '#a78bfa' }}>{filters.min_rating ?? 0}★+</span>
        </div>
        <Slider min={0} max={5} step={0.5}
          value={[filters.min_rating ?? 0]}
          onValueChange={([v]) => setFilters({ ...filters, min_rating: v > 0 ? v : undefined, page: 1 })}
          className="w-full" />
        <div className="flex justify-between text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
          <span>Any</span><span>5★</span>
        </div>
      </div>

      {/* Max price */}
      <div className="space-y-2.5">
        <Label className="text-[10px] font-bold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>Max Price (₹/hr)</Label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium" style={{ color: 'rgba(255,255,255,0.4)' }}>₹</span>
          <Input type="number" placeholder="e.g. 5000"
            value={filters.max_price ?? ''}
            onChange={e => setFilters({ ...filters, max_price: e.target.value ? Number(e.target.value) : undefined, page: 1 })}
            className="h-9 text-sm pl-6 rounded-xl border"
            style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)', color: 'white' }} />
        </div>
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function RentMySkillSearch() {
  const navigate    = useNavigate();
  const [params]    = useSearchParams();
  const { sub }     = useSubscription();
  const hasSub      = !!sub;
  const createTo    = hasSub ? '/rent-my-skill/create' : '/pricing';

  const [filters, setFilters] = useState<SkillFilters>({
    search: params.get('q') ?? '',
    category_id: params.get('category') ?? undefined,
    page: 1, page_size: 12,
  });
  const [skills, setSkills]             = useState<RmsSkill[]>([]);
  const [boostedSkills, setBoostedSkills] = useState<RmsSkill[]>([]);
  const [total, setTotal]               = useState(0);
  const [loading, setLoading]           = useState(false);
  const [categories, setCategories]     = useState<RmsCategory[]>([]);
  // draft search text — only committed on Search button / Enter
  const [searchDraft, setSearchDraft]   = useState(params.get('q') ?? '');

  const isFirstPage     = (filters.page ?? 1) === 1;
  const hasActiveFilter = !!(filters.search || filters.category_id || filters.is_online
    || filters.is_offline || filters.is_available_now || filters.min_price
    || filters.max_price || filters.min_rating || filters.location);

  const commitSearch = () => setFilters(f => ({ ...f, search: searchDraft, page: 1 }));

  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);

  useEffect(() => {
    if (isFirstPage && !hasActiveFilter) {
      getBoostedSkills(3).then(setBoostedSkills).catch(() => {});
    } else {
      setBoostedSkills([]);
    }
  }, [isFirstPage, hasActiveFilter]);

  const doFetch = useCallback(() => {
    setLoading(true);
    getSkills(filters)
      .then(r => { setSkills(r.skills); setTotal(r.count); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { doFetch(); }, [doFetch]);

  const clearFilters = () => { setSearchDraft(''); setFilters({ page: 1, page_size: 12 }); };
  const totalPages  = Math.ceil(total / (filters.page_size ?? 12));
  const currentPage = filters.page ?? 1;

  // Active filter chips
  const activeChips: { label: string; onRemove: () => void }[] = [
    ...(filters.category_id     ? [{ label: categories.find(c => c.id === filters.category_id)?.name ?? 'Category', onRemove: () => setFilters({ ...filters, category_id: undefined, page: 1 }) }] : []),
    ...(filters.is_available_now ? [{ label: 'Available Now', onRemove: () => setFilters({ ...filters, is_available_now: undefined, page: 1 }) }] : []),
    ...(filters.is_online       ? [{ label: 'Online',   onRemove: () => setFilters({ ...filters, is_online: undefined,  page: 1 }) }] : []),
    ...(filters.is_offline      ? [{ label: 'On-site',  onRemove: () => setFilters({ ...filters, is_offline: undefined, page: 1 }) }] : []),
    ...(filters.min_rating      ? [{ label: `${filters.min_rating}★+`, onRemove: () => setFilters({ ...filters, min_rating: undefined, page: 1 }) }] : []),
    ...(filters.max_price       ? [{ label: `≤₹${filters.max_price}/hr`, onRemove: () => setFilters({ ...filters, max_price: undefined, page: 1 }) }] : []),
    ...(filters.location        ? [{ label: filters.location, onRemove: () => setFilters({ ...filters, location: undefined, page: 1 }) }] : []),
  ];

  const filterPanel = (
    <FilterPanel categories={categories} filters={filters} setFilters={setFilters} onClear={clearFilters} />
  );

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(160deg,#0b0618 0%,#10082a 50%,#0b0618 100%)' }}>

      {/* ── STICKY SEARCH HEADER ─────────────────────────────────────────── */}
      <div className="sticky top-0 z-20 border-b"
        style={{ background: 'rgba(11,6,24,0.92)', backdropFilter: 'blur(16px)', borderColor: 'rgba(255,255,255,0.08)' }}>
        <div className="mx-auto max-w-6xl px-4 py-3">

          {/* Back + title row */}
          <div className="flex items-center gap-3 mb-3">
            <button type="button" onClick={() => navigate(-1)}
              className="flex items-center gap-1.5 text-xs transition-colors shrink-0"
              style={{ color: 'rgba(255,255,255,0.45)' }}>
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            <span style={{ color: 'rgba(255,255,255,0.15)' }}>|</span>
            <p className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Browse Skill Providers
            </p>
          </div>

          {/* Search bar row */}
          <div className="flex gap-2 flex-wrap items-center">
            {/* Main search field */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: 'rgba(255,255,255,0.35)' }} />
              <input
                value={searchDraft}
                onChange={e => setSearchDraft(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && commitSearch()}
                placeholder="Search skill, service or provider…"
                className="w-full h-11 pl-10 pr-4 text-sm rounded-2xl outline-none transition-all"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: 'white',
                }}
              />
            </div>

            {/* Location */}
            <div className="relative w-36 shrink-0">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                style={{ color: 'rgba(255,255,255,0.35)' }} />
              <input
                value={filters.location ?? ''}
                onChange={e => setFilters({ ...filters, location: e.target.value || undefined, page: 1 })}
                placeholder="Location"
                className="w-full h-11 pl-9 pr-3 text-sm rounded-2xl outline-none"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: 'white',
                }}
              />
            </div>

            {/* Search button */}
            <button type="button" onClick={commitSearch}
              className="h-11 px-5 rounded-2xl text-sm font-bold text-white flex items-center gap-2 shrink-0 transition-opacity hover:opacity-90"
              style={{ background: 'hsl(var(--primary))' }}>
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Mobile filter sheet trigger */}
            <Sheet>
              <SheetTrigger asChild>
                <button type="button"
                  className="md:hidden h-11 px-4 rounded-2xl flex items-center gap-2 text-sm font-semibold shrink-0 transition-all"
                  style={{
                    background: hasActiveFilter ? 'rgba(167,139,250,0.15)' : 'rgba(255,255,255,0.06)',
                    border: `1px solid ${hasActiveFilter ? 'rgba(167,139,250,0.4)' : 'rgba(255,255,255,0.12)'}`,
                    color: hasActiveFilter ? '#a78bfa' : 'rgba(255,255,255,0.6)',
                  }}>
                  <Filter className="h-4 w-4" />
                  Filters
                  {hasActiveFilter && <span className="h-2 w-2 rounded-full shrink-0" style={{ background: '#a78bfa' }} />}
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 overflow-y-auto"
                style={{ background: '#130a2e', borderColor: 'rgba(255,255,255,0.1)' }}>
                <SheetHeader className="mb-6">
                  <SheetTitle className="text-white">Filters</SheetTitle>
                </SheetHeader>
                {filterPanel}
              </SheetContent>
            </Sheet>
          </div>

          {/* ── INLINE FILTER STRIP (desktop) ─────────────────────────── */}
          <div className="hidden md:flex items-center gap-2 mt-3 flex-wrap">

            {/* Category pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button type="button"
                onClick={() => setFilters({ ...filters, category_id: undefined, page: 1 })}
                className="h-7 px-3 rounded-full text-[11px] font-semibold transition-all"
                style={!filters.category_id
                  ? { background: 'hsl(var(--primary))', color: 'white' }
                  : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }
                }>All</button>
              {categories.slice(0, 7).map(cat => (
                <button key={cat.id} type="button"
                  onClick={() => setFilters({ ...filters, category_id: cat.id === filters.category_id ? undefined : cat.id, page: 1 })}
                  className="h-7 px-3 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap"
                  style={filters.category_id === cat.id
                    ? { background: 'hsl(var(--primary))', color: 'white' }
                    : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }
                  }>{cat.name}</button>
              ))}
              {categories.length > 7 && (
                <Select value={filters.category_id && categories.findIndex(c => c.id === filters.category_id) >= 7 ? filters.category_id : 'more'}
                  onValueChange={v => v !== 'more' && setFilters({ ...filters, category_id: v, page: 1 })}>
                  <SelectTrigger className="h-7 px-3 rounded-full text-[11px] font-semibold border w-auto gap-1"
                    style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }}>
                    More <ChevronDown className="h-3 w-3" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(7).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-5 shrink-0" style={{ background: 'rgba(255,255,255,0.1)' }} />

            {/* Availability toggle */}
            <button type="button"
              onClick={() => setFilters({ ...filters, is_available_now: filters.is_available_now ? undefined : true, page: 1 })}
              className="h-7 px-3 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all"
              style={filters.is_available_now
                ? { background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.4)', color: '#4ade80' }
                : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }
              }>
              <span className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ background: filters.is_available_now ? '#4ade80' : 'rgba(255,255,255,0.25)' }} />
              Available Now
            </button>

            {/* Online toggle */}
            <button type="button"
              onClick={() => setFilters({ ...filters, is_online: filters.is_online ? undefined : true, page: 1 })}
              className="h-7 px-3 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all"
              style={filters.is_online
                ? { background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.4)', color: '#a78bfa' }
                : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }
              }>
              <Wifi className="h-3 w-3" /> Online
            </button>

            {/* On-site toggle */}
            <button type="button"
              onClick={() => setFilters({ ...filters, is_offline: filters.is_offline ? undefined : true, page: 1 })}
              className="h-7 px-3 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-all"
              style={filters.is_offline
                ? { background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.4)', color: '#a78bfa' }
                : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.55)' }
              }>
              <MapPin className="h-3 w-3" /> On-site
            </button>

            {/* Divider */}
            <div className="w-px h-5 shrink-0" style={{ background: 'rgba(255,255,255,0.1)' }} />

            {/* Price range compact */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold" style={{ color: 'rgba(255,255,255,0.4)' }}>Max ₹/hr:</span>
              <div className="relative">
                <input type="number" placeholder="Any"
                  value={filters.max_price ?? ''}
                  onChange={e => setFilters({ ...filters, max_price: e.target.value ? Number(e.target.value) : undefined, page: 1 })}
                  className="h-7 w-24 rounded-full pl-3 pr-2 text-[11px] outline-none"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: filters.max_price ? '1px solid rgba(167,139,250,0.4)' : '1px solid rgba(255,255,255,0.1)',
                    color: filters.max_price ? '#a78bfa' : 'rgba(255,255,255,0.55)',
                  }} />
              </div>
            </div>

            {/* Rating filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold" style={{ color: 'rgba(255,255,255,0.4)' }}>Min ★:</span>
              <div className="flex gap-1">
                {[0, 3, 4, 4.5].map(v => (
                  <button key={v} type="button"
                    onClick={() => setFilters({ ...filters, min_rating: v > 0 ? v : undefined, page: 1 })}
                    className="h-7 px-2.5 rounded-full text-[11px] font-semibold transition-all"
                    style={(filters.min_rating ?? 0) === v
                      ? { background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.4)', color: '#a78bfa' }
                      : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.45)' }
                    }>{v === 0 ? 'Any' : `${v}★`}</button>
                ))}
              </div>
            </div>

            {/* Clear all */}
            {hasActiveFilter && (
              <button type="button" onClick={clearFilters}
                className="h-7 px-3 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all ml-auto"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                <X className="h-3 w-3" /> Clear all
              </button>
            )}
          </div>

          {/* Active chips row (mobile) */}
          <AnimatePresence>
            {activeChips.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-1.5 mt-2.5 md:hidden overflow-hidden"
              >
                {activeChips.map(chip => (
                  <button key={chip.label} type="button" onClick={chip.onRemove}
                    className="inline-flex items-center gap-1 text-[11px] rounded-full px-2.5 py-1 font-medium"
                    style={{ background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.3)', color: '#a78bfa' }}>
                    {chip.label} <X className="h-3 w-3" />
                  </button>
                ))}
                <button type="button" onClick={clearFilters}
                  className="text-[11px] px-1 py-1 transition-colors"
                  style={{ color: 'rgba(255,255,255,0.4)' }}>
                  Clear all
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="flex gap-6">

          {/* ── Desktop filter sidebar ────────────────────────────────── */}
          <aside className="hidden md:block w-56 shrink-0">
            <div className="sticky top-[160px] rounded-2xl border p-5"
              style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}>
              {filterPanel}
            </div>
          </aside>

          {/* ── Results column ────────────────────────────────────────── */}
          <div className="flex-1 min-w-0">

            {/* Sponsored strip */}
            <AnimatePresence>
              {boostedSkills.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Zap className="h-3.5 w-3.5" style={{ color: '#a78bfa' }} />
                    <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>
                      Sponsored
                    </span>
                  </div>
                  <div className="space-y-3">
                    {boostedSkills.map((s, i) => <ProviderCard key={s.id} skill={s} index={i} sponsored />)}
                  </div>
                  <div className="mt-5 mb-5" style={{ height: 1, background: 'rgba(255,255,255,0.07)' }} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Count + page-size row */}
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
              <div className="flex items-center gap-2">
                {loading
                  ? <p className="text-sm animate-pulse" style={{ color: 'rgba(255,255,255,0.4)' }}>Searching…</p>
                  : <>
                      <Users className="h-4 w-4" style={{ color: 'rgba(255,255,255,0.35)' }} />
                      <p className="text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                        <span className="font-bold text-white">{total.toLocaleString()}</span>
                        {' '}result{total !== 1 ? 's' : ''} found
                      </p>
                    </>
                }
              </div>
              <Select value={`${filters.page_size}`}
                onValueChange={v => setFilters({ ...filters, page_size: Number(v), page: 1 })}>
                <SelectTrigger className="h-8 w-[110px] text-xs rounded-xl border"
                  style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="12">12 / page</SelectItem>
                  <SelectItem value="24">24 / page</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Results */}
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-[120px] rounded-2xl animate-pulse"
                    style={{ background: 'rgba(255,255,255,0.04)' }} />
                ))}
              </div>
            ) : skills.length === 0 ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="text-center py-28 rounded-2xl border"
                style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.07)', borderStyle: 'dashed' }}>
                <div className="h-14 w-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <Briefcase className="h-7 w-7" style={{ color: 'rgba(255,255,255,0.25)' }} />
                </div>
                <p className="font-bold text-base text-white mb-1">No skill providers found</p>
                <p className="text-sm mb-5 max-w-xs mx-auto" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  Try different keywords, remove filters or broaden your search.
                </p>
                <button type="button" onClick={clearFilters}
                  className="h-10 px-6 rounded-xl text-sm font-bold text-white border transition-colors"
                  style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.12)' }}>
                  Clear Filters
                </button>
              </motion.div>
            ) : (
              <>
                <div className="space-y-3">
                  <AnimatePresence mode="popLayout">
                    {skills.map((s, i) => <ProviderCard key={s.id} skill={s} index={i} />)}
                  </AnimatePresence>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-1.5 mt-8">
                    <button type="button"
                      className="h-8 w-8 rounded-xl flex items-center justify-center text-white disabled:opacity-30 transition-colors border"
                      style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.1)' }}
                      disabled={currentPage === 1}
                      onClick={() => setFilters({ ...filters, page: currentPage - 1 })}>
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const page = i + 1;
                      return (
                        <button key={page} type="button"
                          className="h-8 w-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all"
                          style={currentPage === page
                            ? { background: 'hsl(var(--primary))', color: 'white' }
                            : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }
                          }
                          onClick={() => setFilters({ ...filters, page })}>
                          {page}
                        </button>
                      );
                    })}
                    {totalPages > 7 && (
                      <>
                        <span className="text-sm px-1" style={{ color: 'rgba(255,255,255,0.3)' }}>…</span>
                        <button type="button"
                          className="h-8 w-8 rounded-xl flex items-center justify-center text-xs font-bold transition-all"
                          style={currentPage === totalPages
                            ? { background: 'hsl(var(--primary))', color: 'white' }
                            : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }
                          }
                          onClick={() => setFilters({ ...filters, page: totalPages })}>
                          {totalPages}
                        </button>
                      </>
                    )}
                    <button type="button"
                      className="h-8 w-8 rounded-xl flex items-center justify-center text-white disabled:opacity-30 transition-colors border"
                      style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.1)' }}
                      disabled={currentPage === totalPages}
                      onClick={() => setFilters({ ...filters, page: currentPage + 1 })}>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}

                <div className="mt-5 text-center">
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                    Showing {((currentPage - 1) * (filters.page_size ?? 12)) + 1}–{Math.min(currentPage * (filters.page_size ?? 12), total)} of {total.toLocaleString()} providers
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── FOOTER CTA ────────────────────────────────────────────────────── */}
      <div className="border-t mt-8" style={{ background: 'rgba(255,255,255,0.02)', borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'rgba(167,139,250,0.15)' }}>
              <Crown className="h-5 w-5" style={{ color: '#fbbf24' }} />
            </div>
            <div>
              <p className="font-bold text-sm text-white">Are you a skilled professional?</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>
                List your skill and start earning. Zero commission.
              </p>
            </div>
          </div>
          <Link to={createTo}>
            <Button className="gap-2 rounded-xl font-bold shrink-0 h-10"
              style={{ background: 'white', color: '#1e1033' }}>
              <TrendingUp className="h-4 w-4" />
              {hasSub ? 'Create Skill Profile' : 'Subscribe to List Skills'}
            </Button>
          </Link>
        </div>
      </div>

    </div>
  );
}
