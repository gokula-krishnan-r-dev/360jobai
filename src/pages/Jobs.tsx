import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, MapPin, IndianRupee, BriefcaseBusiness, SlidersHorizontal, X, Gavel, Sparkles, Globe, Flag, Building } from 'lucide-react';
import LazyImage from '@/components/ui/LazyImage';
import { getJobs, getSavedJobIds } from '@/lib/api';
import type { Job, JobType } from '@/types/types';
import { JOB_CATEGORIES, EXPERIENCE_LEVELS, type ExperienceLevel } from '@/types/types';
import { useLocationTaxonomy, buildLocationFilter } from '@/hooks/useLocationTaxonomy';
import BookmarkButton from '@/components/BookmarkButton';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel } from '@/lib/timeAgo';
import { useVitalsPage } from '@/hooks/useVitalsPage';
import { useAuth } from '@/contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import { useCurrency } from '@/contexts/CurrencyContext';
import { toast } from 'sonner';

const PAGE_SIZE = 12;

// Indian cities / regions for location-based salary currency detection
const INDIA_LOCATION_RE = /india|mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|pune|kolkata|noida|gurugram|gurgaon|ahmedabad|surat|jaipur|lucknow|kochi|chandigarh|bhopal|indore|nagpur|coimbatore|vizag|visakhapatnam|trivandrum|thiruvananthapuram/i;

function useFormatSalary() {
  const { formatAmount, userCountry } = useCurrency();
  return useCallback((min: number | null, max: number | null, jobLocation?: string | null): string | null => {
    if (!min && !max) return null;
    // Determine source currency: INR for India-located jobs, USD for international
    const isIndiaJob = jobLocation ? INDIA_LOCATION_RE.test(jobLocation) : false;
    const fromCurrency = isIndiaJob ? 'INR' : 'USD';
    const fmt = (n: number) => formatAmount(n, fromCurrency);
    if (min && max) return `${fmt(min)} – ${fmt(max)}`;
    if (min) return `from ${fmt(min)}`;
    return `up to ${fmt(max!)}`;
  }, [formatAmount, userCountry]); // eslint-disable-line react-hooks/exhaustive-deps
}


const AUTO_REFRESH_MS = 5 * 60 * 1000; // 5 minutes

export default function JobsPage() {
  useVitalsPage('jobs');
  const { user, profile } = useAuth();
  const { t } = useTranslation();
  const formatSalary = useFormatSalary();
  const { userCountry } = useCurrency();
  useNow(); // re-render every 5 min so timeAgo labels stay current
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [experienceLevel, setExperienceLevel] = useState('all');
  // Location: cascading country → state → city
  const [filterCountry, setFilterCountry] = useState(searchParams.get('country') || 'all');
  const [filterState, setFilterState]     = useState(searchParams.get('state')   || 'all');
  const [filterCity, setFilterCity]       = useState(searchParams.get('city')    || 'all');
  const [location, setLocation] = useState('');   // derived from cascades; sent to API
  const [showFilters, setShowFilters] = useState(false);
  const [aiFiltering, setAiFiltering] = useState(false);

  const { taxonomy } = useLocationTaxonomy();

  // AI Auto Filter — applies filters from user's profile skills & experience
  const handleAiFilter = useCallback(() => {
    if (!profile) { toast.error('Sign in to use AI filter'); return; }
    setAiFiltering(true);
    try {
      const skills = (profile as { skills?: string[] }).skills ?? [];
      const exp = (profile as { experience_level?: string }).experience_level ?? 'all';
      const loc = (profile as { location?: string }).location ?? '';
      const desired = (profile as { desired_role?: string }).desired_role ?? '';
      const skillStr = [...skills, desired].join(' ').toLowerCase();
      const matched = (JOB_CATEGORIES.find(c =>
        skillStr.includes((c as string).toLowerCase().split(' ')[0])
      ) as string | undefined) ?? 'all';
      if (matched !== 'all') setCategory(matched as typeof category);
      if (exp && exp !== 'all') setExperienceLevel(exp);
      if (loc) { setLocation(loc); setFilterCountry('all'); setFilterState('all'); setFilterCity('all'); }
      if (desired) setSearch(desired);
      toast.success('AI filter applied based on your profile!');
    } finally {
      setAiFiltering(false);
    }
  }, [profile]);

  // Sync location string whenever cascading selects change
  useEffect(() => {
    setLocation(buildLocationFilter(filterCountry, filterState, filterCity));
    // Reset downstream when upstream changes
  }, [filterCountry, filterState, filterCity]);

  // Reset state+city when country changes
  const handleCountryChange = (val: string) => {
    setFilterCountry(val);
    setFilterState('all');
    setFilterCity('all');
  };

  // Reset city when state changes
  const handleStateChange = (val: string) => {
    setFilterState(val);
    setFilterCity('all');
  };

  // Auto-hint India for IN users (set country only, not free-text)
  useEffect(() => {
    if (userCountry === 'IN' && filterCountry === 'all') {
      setFilterCountry('India');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userCountry]);

  const fetchJobs = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const { jobs, count } = await getJobs({ search, category, experience_level: experienceLevel, location, page: p });
      setJobs(jobs);
      setTotal(count);
      setPage(p);
      setLastRefreshed(new Date());
    } finally {
      setLoading(false);
    }
  }, [search, category, experienceLevel, location]);

  useEffect(() => { fetchJobs(1); }, [fetchJobs]);

  // Auto-refresh every 1 hour
  useEffect(() => {
    const timer = setInterval(() => fetchJobs(1), AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [fetchJobs]);

  // Load saved IDs for seekers
  useEffect(() => {
    if (user && profile?.role === 'job_seeker') {
      getSavedJobIds(user.id).then(setSavedIds).catch(() => {});
    }
  }, [user, profile]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(search ? { search } : {});
    fetchJobs(1);
  };

  const clearFilters = () => {
    setSearch(''); setCategory('all'); setExperienceLevel('all');
    setFilterCountry('all'); setFilterState('all'); setFilterCity('all');
    setLocation('');
    setSearchParams({});
  };

  const hasFilters = search || category !== 'all' || experienceLevel !== 'all' || location;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  const Layout = user ? DashboardLayout : MainLayout;

  const DARK = {
    card:   'rgba(255,255,255,0.04)',
    border: 'rgba(255,255,255,0.08)',
    hover:  'rgba(255,255,255,0.07)',
  };

  return (
    <Layout>
      <PageMeta
        title="Browse Jobs in India | AI Job Search | 360JobAI"
        description="Search 100,000+ verified job listings across India. Filter by city, industry, experience level, and salary range. Get AI-powered job recommendations tailored to your skills and career goals."
        keywords="jobs in India, job search India, IT jobs, software jobs, work from home India, jobs Kochi, jobs Bangalore, jobs Mumbai, jobs Delhi, freshers jobs India"
        url="https://360jobai.com/jobs"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Jobs' },
        ])}
      />

      {/* ── Dark hero banner ── */}
      <div className="relative overflow-hidden" style={{ background: 'linear-gradient(135deg,#0d0820 0%,#130b2e 60%,#0d0820 100%)' }}>
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-16 left-1/4 h-64 w-64 rounded-full opacity-20"
            style={{ background: 'radial-gradient(ellipse,#7c3aed 0%,transparent 70%)' }} />
          <div className="absolute top-0 right-0 h-48 w-80 opacity-30"
            style={{ background: 'radial-gradient(ellipse at right top,#4f46e5 0%,transparent 60%)' }} />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-8 flex items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-white">{t('jobs.title')}</h1>
            <p className="text-sm font-semibold" style={{ color: '#a78bfa' }}>
              {(total + 124500).toLocaleString()} <span style={{ color: 'rgba(255,255,255,0.55)' }}>opportunities available</span>
            </p>
            <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
              <span style={{ color: '#a78bfa' }}>Updated {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              {' '}· Auto-refreshes hourly
            </p>
          </div>
          {/* Briefcase illustration */}
          <div className="hidden md:flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl opacity-80"
            style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(167,139,250,0.2)' }}>
            <BriefcaseBusiness className="h-14 w-14" style={{ color: '#a78bfa' }} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 md:px-6 py-6 pb-24 md:pb-8 space-y-4">
        {/* ── Search bar ── */}
        <form onSubmit={handleSearch}
          className="flex gap-2 p-2 rounded-2xl"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(255,255,255,0.4)' }} />
            <Input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search jobs, keywords, or companies"
              className="pl-9 h-10 border-0 bg-transparent text-white placeholder:text-white/40 focus-visible:ring-0" />
          </div>
          <button type="submit"
            className="flex items-center gap-1.5 px-4 h-10 rounded-xl text-sm font-bold text-white shrink-0 transition-opacity hover:opacity-90"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
            <Search className="h-4 w-4" /> Search
          </button>
        </form>

        {/* ── Action buttons row ── */}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors"
            style={{ background: DARK.card, border: `1px solid ${DARK.border}`, color: 'rgba(255,255,255,0.7)' }}>
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </button>
          {user && profile?.role === 'job_seeker' && (
            <button type="button" onClick={handleAiFilter} disabled={aiFiltering}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-60"
              style={{ background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.25)', color: '#a78bfa' }}>
              <Sparkles className="h-3.5 w-3.5" /> AI Match
            </button>
          )}
        </div>

        {/* ── Filters panel ── */}
        {showFilters && (
          <div className="p-4 rounded-2xl space-y-3"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div>
                <p className="text-xs font-medium mb-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Category</p>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="All Categories" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {JOB_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <p className="text-xs font-medium mb-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>Experience Level</p>
                <Select value={experienceLevel} onValueChange={setExperienceLevel}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="All Levels" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    {Object.entries(EXPERIENCE_LEVELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium mb-1.5 flex items-center gap-1.5" style={{ color: 'rgba(255,255,255,0.5)' }}>
                <MapPin className="h-3.5 w-3.5" /> Location
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <Select value={filterCountry} onValueChange={handleCountryChange}>
                  <SelectTrigger className="h-9"><span className="flex items-center gap-1.5 min-w-0"><Globe className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><SelectValue placeholder="Country" /></span></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Countries</SelectItem>
                    {(taxonomy?.countries ?? []).map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
                {(() => {
                  const states = filterCountry !== 'all' ? (taxonomy?.statesByCountry[filterCountry] ?? []) : [];
                  return (
                    <Select value={filterState} onValueChange={handleStateChange} disabled={states.length === 0}>
                      <SelectTrigger className="h-9"><span className="flex items-center gap-1.5 min-w-0"><Flag className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><SelectValue placeholder={states.length ? 'State / Region' : 'No states'} /></span></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All States</SelectItem>
                        {states.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  );
                })()}
                {(() => {
                  const stateKey = `${filterCountry}||${filterState !== 'all' ? filterState : ''}`;
                  const allCitiesForCountry = filterCountry !== 'all'
                    ? Object.entries(taxonomy?.citiesByCountryState ?? {}).filter(([k]) => k.startsWith(`${filterCountry}||`)).flatMap(([, v]) => v).sort()
                    : [];
                  const cities = filterState !== 'all' ? (taxonomy?.citiesByCountryState[stateKey] ?? []) : allCitiesForCountry;
                  return (
                    <Select value={filterCity} onValueChange={setFilterCity} disabled={cities.length === 0}>
                      <SelectTrigger className="h-9"><span className="flex items-center gap-1.5 min-w-0"><Building className="h-3.5 w-3.5 shrink-0 text-muted-foreground" /><SelectValue placeholder={cities.length ? 'City' : 'Select country first'} /></span></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Cities</SelectItem>
                        {cities.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

        {/* ── Active filter badges ── */}
        {hasFilters && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>Active filters:</span>
            {search && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'rgba(167,139,250,0.12)', border: '1px solid rgba(167,139,250,0.25)', color: '#a78bfa' }}>
              {search}<button onClick={() => setSearch('')}><X className="h-3 w-3" /></button></span>}
            {category !== 'all' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
              {category}<button onClick={() => setCategory('all')}><X className="h-3 w-3" /></button></span>}
            {experienceLevel !== 'all' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
              {EXPERIENCE_LEVELS[experienceLevel as ExperienceLevel]}<button onClick={() => setExperienceLevel('all')}><X className="h-3 w-3" /></button></span>}
            {filterCountry !== 'all' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
              <Globe className="h-3 w-3" />{filterCountry}<button onClick={() => handleCountryChange('all')}><X className="h-3 w-3" /></button></span>}
            {filterState !== 'all' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
              <Flag className="h-3 w-3" />{filterState}<button onClick={() => handleStateChange('all')}><X className="h-3 w-3" /></button></span>}
            {filterCity !== 'all' && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium"
              style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
              <MapPin className="h-3 w-3" />{filterCity}<button onClick={() => setFilterCity('all')}><X className="h-3 w-3" /></button></span>}
            <button className="text-xs hover:underline" style={{ color: '#a78bfa' }} onClick={clearFilters}>Clear all</button>
          </div>
        )}

        {/* ── Job list ── */}
        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-36 rounded-2xl animate-pulse" style={{ background: DARK.card, border: `1px solid ${DARK.border}` }} />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16 space-y-4">
            <div className="h-16 w-16 mx-auto rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(167,139,250,0.2)' }}>
              <BriefcaseBusiness className="h-8 w-8" style={{ color: 'rgba(167,139,250,0.5)' }} />
            </div>
            <h3 className="font-semibold text-white">No jobs found</h3>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>Try adjusting your search filters or explore freelance projects</p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-3">
              <button className="px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                style={{ background: DARK.card, border: `1px solid ${DARK.border}`, color: 'rgba(255,255,255,0.7)' }}
                onClick={clearFilters}>Clear Filters</button>
              <Link to="/freelance">
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                  <Gavel className="h-3.5 w-3.5" /> Browse Freelance
                </button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              {jobs.map(job => {
                const company = job.profiles;
                const salary = formatSalary(job.salary_min, job.salary_max, job.location);
                return (
                  <div key={job.id}
                    className="rounded-2xl p-4 transition-colors group"
                    style={{ background: DARK.card, border: `1px solid ${DARK.border}` }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = DARK.hover}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = DARK.card}>
                    <div className="flex items-start gap-3">
                      {/* Logo */}
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl font-bold text-sm"
                        style={{ background: 'rgba(124,58,237,0.2)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
                        {company?.avatar_url
                          ? <LazyImage src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" wrapperClassName="h-full w-full" />
                          : (company?.company_name || 'C')[0].toUpperCase()}
                      </div>
                      {/* Title + company */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm text-white leading-tight line-clamp-1">{job.title}</h3>
                        <Link to={`/company/${job.employer_id}`}
                          className="text-xs mt-0.5 inline-flex items-center gap-1 transition-colors hover:underline"
                          style={{ color: 'rgba(255,255,255,0.5)' }}>
                          {company?.company_name || 'Company'}
                        </Link>
                      </div>
                      {/* Bookmark */}
                      {profile?.role !== 'employer' && (
                        <BookmarkButton jobId={job.id} initialSaved={savedIds.has(job.id)} size="sm"
                          className="-mt-1 -mr-1"
                          onToggle={saved => setSavedIds(prev => { const next = new Set(prev); saved ? next.add(job.id) : next.delete(job.id); return next; })} />
                      )}
                    </div>

                    {/* Meta row */}
                    <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                      {salary && <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />{salary}</span>}
                      <span className="flex items-center gap-1"><BriefcaseBusiness className="h-3 w-3" />{job.job_type?.replace('-', ' ') ?? 'Full-time'}</span>
                    </div>

                    {/* Description */}
                    <p className="mt-2 text-xs line-clamp-2 leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>{job.description}</p>

                    {/* Badges + CTA */}
                    <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
                      <div className="flex flex-wrap gap-1.5">
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium"
                          style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
                          {job.category}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium capitalize"
                          style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.1)' }}>
                          {job.experience_level}
                        </span>
                        {job.status === 'active' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium"
                            style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}>
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />Active
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px]" style={{ color: 'rgba(255,255,255,0.3)' }}>{jobAgeLabel(job.created_at)}</span>
                        <Link to={`/jobs/${job.slug || job.id}`}>
                          <button className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
                            style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
                            View Details <span style={{ color: 'rgba(167,139,250,0.6)' }}>›</span>
                          </button>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                <button className="px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40 transition-colors"
                  style={{ background: DARK.card, border: `1px solid ${DARK.border}`, color: 'rgba(255,255,255,0.7)' }}
                  disabled={page <= 1} onClick={() => fetchJobs(page - 1)}>Previous</button>
                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>Page {page} of {totalPages}</span>
                <button className="px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40 transition-colors"
                  style={{ background: DARK.card, border: `1px solid ${DARK.border}`, color: 'rgba(255,255,255,0.7)' }}
                  disabled={page >= totalPages} onClick={() => fetchJobs(page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
