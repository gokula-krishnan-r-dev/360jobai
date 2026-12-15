// removed: @refresh reset — was force-clearing component state on every hot-reload
import React, { useEffect, useMemo, useRef, useState, lazy } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FlipNumber from '@/components/ui/FlipNumber';
import MainLayout from '@/components/layouts/MainLayout';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd, buildFaqPageJsonLd, buildHowToJsonLd, buildOrganizationJsonLd, buildWebSiteJsonLd } from '@/lib/seo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Search, BriefcaseBusiness, Bot, Users, TrendingUp,
  MapPin, IndianRupee, ArrowRight, CheckCircle,
  Globe, Building2, Plus, Zap, Timer, X, Flame,
  RefreshCw, Eye, UploadCloud, FileText, Sparkles,
  Star, Shield, BarChart2, Rocket, ChevronRight, Clock,
} from 'lucide-react';
import { useVitalsPage } from '@/hooks/useVitalsPage';
import { useTypewriter } from '@/hooks/useTypewriter';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel } from '@/lib/timeAgo';
import { getJobs, getSavedJobIds } from '@/lib/api';
import { trackRegisterClick } from '@/lib/gtag';
import { supabase } from '@/db/supabase';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
import type { Job } from '@/types/types';
import LazyImage from '@/components/ui/LazyImage';
import LiveActivityTicker from '@/components/LiveActivityTicker';
import BookmarkButton from '@/components/BookmarkButton';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import JobAlertSubscription from '@/components/JobAlertSubscription';
import LazySection from '@/components/common/LazySection';
import {
  LiveBiddingSkeleton,
  HotBidSkeleton,
  MicroTaskFeedSkeleton,
  LiveBidFeedSkeleton,
  BrowseCompaniesSkeleton,
  RmsLiveFeedSkeleton,
  FeaturedJobsSkeleton,
  TrendingJobsSkeleton,
  TopBiddingEarnersSkeleton,
  JobAlertSkeleton,
  SiteReviewsSkeleton,
} from '@/components/common/HomeSectionSkeletons';
import {
  BASE_PROFESSIONALS, BASE_JOBS_EVER, BASE_PLACEMENTS, BASE_BIDDERS,
  SEED_VISITORS_ONLINE, SEED_APPLICATIONS_TODAY, SEED_RESUMES_UPLOADED, SEED_JOINING_NOW,
} from '@/lib/platformStats';
// micro tasks removed

const HotBidSection = lazy(() => import('@/components/HotBidSection'));
const FeaturedJobs = lazy(() => import('@/components/FeaturedJobs'));
const LiveBiddingSection = lazy(() => import('@/components/LiveBiddingSection'));
const BrowseCompanies = lazy(() => import('@/components/BrowseCompanies'));
const SiteReviews = lazy(() => import('@/components/SiteReviews'));
const TopBiddingEarners = lazy(() => import('@/components/TopBiddingEarners'));
const TrendingJobs = lazy(() => import('@/components/TrendingJobs'));
const LiveBidFeedSection = lazy(() => import('@/components/LiveBidFeedSection'));
const MicroTaskFeedSection = lazy(() => import('@/components/MicroTaskFeedSection'));
const RmsLiveFeedSection = lazy(() => import('@/components/RmsLiveFeedSection'));



const FEATURED_CATEGORIES: { name: string; icon: string; color: string; count: string }[] = [
  { name: 'Technology',           icon: '💻', color: 'bg-primary/10 text-primary border-primary/30',          count: '12,400+' },
  { name: 'Finance',              icon: '💰', color: 'bg-success/10 text-success border-success/30',        count: '4,200+' },
  { name: 'Healthcare',           icon: '🏥', color: 'bg-destructive/10 text-destructive border-destructive/30',              count: '3,800+' },
  { name: 'Marketing',            icon: '📣', color: 'bg-orange-500/10 text-orange-600 border-orange-200',     count: '5,100+' },
  { name: 'Design',               icon: '🎨', color: 'bg-purple-500/10 text-primary border-primary/20',     count: '2,900+' },
  { name: 'Data & Analytics',     icon: '📊', color: 'bg-cyan-500/10 text-muted-foreground border-cyan-200',           count: '3,500+' },
  { name: 'Engineering',          icon: '⚙️', color: 'bg-slate-500/10 text-foreground/80 border-border',        count: '6,700+' },
  { name: 'Sales',                icon: '🤝', color: 'bg-yellow-500/10 text-warning border-yellow-200',     count: '4,800+' },
  { name: 'Education',            icon: '📚', color: 'bg-teal-500/10 text-muted-foreground border-teal-200',           count: '2,100+' },
  { name: 'Legal',                icon: '⚖️', color: 'bg-indigo-500/10 text-primary border-primary/20',     count: '1,400+' },
  { name: 'Operations',           icon: '🏭', color: 'bg-gray-500/10 text-foreground/80 border-border',           count: '3,200+' },
  { name: 'Customer Support',     icon: '🎧', color: 'bg-pink-500/10 text-pink-600 border-pink-200',           count: '2,700+' },
  { name: 'Human Resources',      icon: '👥', color: 'bg-rose-500/10 text-rose-600 border-rose-200',           count: '1,900+' },
  { name: 'Product Management',   icon: '🗂️', color: 'bg-violet-500/10 text-violet-600 border-violet-200',    count: '2,300+' },
  { name: 'Cybersecurity',        icon: '🔐', color: 'bg-success/10 text-success border-success/30',  count: '1,600+' },
  { name: 'Cloud & DevOps',       icon: '☁️', color: 'bg-sky-500/10 text-sky-700 border-sky-200',             count: '2,800+' },
  { name: 'Artificial Intelligence', icon: '🤖', color: 'bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-200', count: '3,100+' },
  { name: 'Media & Communication',icon: '📡', color: 'bg-warning/10 text-warning border-warning/30',        count: '1,800+' },
  { name: 'Real Estate',          icon: '🏠', color: 'bg-lime-500/10 text-lime-700 border-lime-200',           count: '1,200+' },
  { name: 'Supply Chain',         icon: '🚚', color: 'bg-stone-500/10 text-stone-700 border-stone-200',        count: '1,500+' },
  { name: 'Retail & E-commerce',  icon: '🛒', color: 'bg-orange-400/10 text-orange-700 border-orange-200',    count: '2,400+' },
  { name: 'Consulting',           icon: '📋', color: 'bg-primary/70/10 text-primary border-primary/30',           count: '1,700+' },
  { name: 'Manufacturing',        icon: '🔩', color: 'bg-zinc-500/10 text-zinc-700 border-zinc-200',           count: '2,000+' },
  { name: 'Research & Science',   icon: '🔬', color: 'bg-green-400/10 text-success border-success/30',        count: '1,100+' },
  { name: 'Hospitality & Travel', icon: '✈️', color: 'bg-teal-400/10 text-muted-foreground border-teal-200',          count: '1,300+' },
  { name: 'Non-Profit & NGO',     icon: '🌍', color: 'bg-cyan-400/10 text-muted-foreground border-cyan-200',           count: '800+' },
  { name: 'Architecture',         icon: '🏛️', color: 'bg-yellow-400/10 text-warning border-yellow-200',   count: '700+' },
  { name: 'Automotive',           icon: '🚗', color: 'bg-destructive/80/10 text-destructive border-destructive/30',              count: '900+' },
  { name: 'Telecommunications',   icon: '📶', color: 'bg-purple-400/10 text-primary border-primary/20',     count: '1,000+' },
  { name: 'Content & Writing',    icon: '✍️', color: 'bg-pink-400/10 text-pink-700 border-pink-200',          count: '2,200+' },
];


function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `up to ${fmt(max!)}`;
}

const JobCard = React.memo(function JobCard({ job, savedIds, onToggleSave }: { job: Job; savedIds: Set<string>; onToggleSave: (id: string, saved: boolean) => void }) {
  const company = job.profiles;
  const salary = formatSalary(job.salary_min, job.salary_max);
  const age = jobAgeLabel(job.created_at);
  return (
    <div className="group relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 hover:border-primary/50 hover:shadow-hover transition-all duration-200 overflow-hidden">
      {/* Subtle glow on hover */}
      <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'radial-gradient(ellipse at top left, hsl(192 100% 50% / 0.05), transparent 70%)' }} />
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary/10 text-primary font-bold text-sm ring-1 ring-border group-hover:ring-primary/30 transition-all">
          {company?.avatar_url
            ? <LazyImage src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" wrapperClassName="h-full w-full" />
            : (company?.company_name || 'C')[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm leading-tight text-balance line-clamp-2 group-hover:text-primary transition-colors">{job.title}</h3>
          <p className="text-xs text-muted-foreground mt-0.5 truncate flex items-center gap-1">
            <Building2 className="h-3 w-3 shrink-0" />
            <Link to={`/company/${job.employer_id}`} className="hover:text-primary transition-colors truncate">
              {company?.company_name || 'Company'}
            </Link>
          </p>
        </div>
        <BookmarkButton jobId={job.id} initialSaved={savedIds.has(job.id)} size="sm" className="-mt-1 -mr-1" onToggle={saved => onToggleSave(job.id, saved)} />
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-primary/60" />{job.location}</span>
        {salary && <span className="flex items-center gap-1 text-success font-medium"><IndianRupee className="h-3 w-3" />{salary}</span>}
      </div>
      <div className="flex items-center justify-between mt-auto pt-1">
        <div className="flex flex-wrap gap-1">
          <Badge variant="secondary" className="text-xs rounded-lg">{job.category}</Badge>
          <Badge variant="outline" className="text-xs capitalize rounded-lg">{job.experience_level}</Badge>
        </div>
        <Link to={`/jobs/${job.slug || job.id}`}>
          <Button size="sm" className="h-7 text-xs px-3 rounded-lg gap-1">Apply <ArrowRight className="h-3 w-3" /></Button>
        </Link>
      </div>
      {age && <p className="text-[10px] text-muted-foreground/60 -mt-1">{age}</p>}
    </div>
  );
});

/* Auto-scrolling job ticker */
function LiveTicker({ jobs }: { jobs: Job[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  if (!jobs.length) return null;
  const items = [...jobs, ...jobs]; // duplicate for seamless loop
  return (
    <div className="relative overflow-hidden select-none" aria-hidden="true">
      <div
        ref={trackRef}
        className="flex gap-3 whitespace-nowrap"
        style={{ animation: 'ticker-scroll 40s linear infinite' }}
        onMouseEnter={e => (e.currentTarget.style.animationPlayState = 'paused')}
        onMouseLeave={e => (e.currentTarget.style.animationPlayState = 'running')}
      >
        {items.map((job, i) => (
          <Link
            key={`${job.id}-${i}`}
            to={`/jobs/${job.slug || job.id}`}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs shrink-0 transition-colors"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.75)' }}
          >
            <span className="h-1.5 w-1.5 rounded-full shrink-0 animate-pulse" style={{ background: '#4ade80' }} />
            <span className="font-semibold text-white">{job.title}</span>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>·</span>
            <span className="flex items-center gap-1" style={{ color: 'rgba(255,255,255,0.45)' }}>
              <MapPin className="h-2.5 w-2.5" />{job.location}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  useVitalsPage('homepage');
  const { user, profile } = useAuth();
  const now = useNow();
  const role = useTypewriter({
    words: [
      'Developer', 'Designer', 'Data Scientist', 'DevOps Engineer',
      'Product Manager', 'Content Writer', 'Freelancer', 'Marketing Expert',
      'UI/UX Designer', 'Full Stack Engineer',
    ],
    typeSpeed: 65,
    deleteSpeed: 38,
    pauseAfterType: 1800,
    pauseAfterDelete: 350,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [tickerJobs, setTickerJobs] = useState<Job[]>([]);
  const [totalJobs, setTotalJobs] = useState<number | null>(null);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [jobsError, setJobsError] = useState(false);
  // Start from the shared seed so it's non-zero on first render and matches other pages
  const [joiningNow, setJoiningNow] = useState(SEED_JOINING_NOW);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [trendingCategories, setTrendingCategories] = useState<Set<string>>(new Set());
  const [totalBidders, setTotalBidders] = useState<number | null>(null);
  const [newJobsFlash, setNewJobsFlash] = useState(false);
  const prevJobCount = useRef<number | null>(null);

  // Live feed state — real-time job stream + joiners
  const [liveJobFeed, setLiveJobFeed] = useState<(Job & { isNew?: boolean })[]>([]);
  const [newJobsThisSession, setNewJobsThisSession] = useState(0);
  const feedInitialized = useRef(false);
  const [liveJoiners, setLiveJoiners] = useState<{ id: string; name: string; role: string; time: Date }[]>([]);

  // Live activity counters — seeded from shared platform constants so all pages
  // show consistent numbers. Only the per-session delta (starting at 0) is local.
  const [liveVisitors,     setLiveVisitors]     = useState(() => SEED_VISITORS_ONLINE);
  const [liveUploads,      setLiveUploads]      = useState(() => SEED_RESUMES_UPLOADED);
  const [liveApplications, setLiveApplications] = useState(() => SEED_APPLICATIONS_TODAY);

  // Single consolidated interval (every 3 s) instead of 3 separate timers.
  // Pauses automatically when the tab is hidden to save CPU/battery.
  useEffect(() => {
    let tick = 0;
    const timer = setInterval(() => {
      if (document.hidden) return;      // pause when tab not visible
      tick++;
      setLiveVisitors(v => v + Math.floor(Math.random() * 3) + 1);
      if (tick % 2 === 0) setLiveApplications(v => v + Math.floor(Math.random() * 2) + 1);
      if (tick % 3 === 0) setLiveUploads(v => v + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, []);
  const navigate = useNavigate();

  const loadJobs = async () => {
    try {
      const { jobs, count } = await getJobs({ page: 1 });
      setJobsError(false);
      setAllJobs(jobs);
      setTickerJobs(jobs);
      const newCount = count ?? jobs.length;
      // Flash indicator when new jobs arrive after first load
      if (prevJobCount.current !== null && newCount > prevJobCount.current) {
        setNewJobsFlash(true);
        setTimeout(() => setNewJobsFlash(false), 4000);
        toast.success(`${newCount - prevJobCount.current} new job${newCount - prevJobCount.current !== 1 ? 's' : ''} just posted!`, { duration: 4000 });
      }
      prevJobCount.current = newCount;
      setTotalJobs(count);
      setLastUpdated(new Date());
      // Seed live feed on first load
      if (!feedInitialized.current) {
        feedInitialized.current = true;
        setLiveJobFeed(jobs.slice(0, 20).map(j => ({ ...j, isNew: false })));
      }
      // Derive "joining now" from jobs posted in the last 24h
      const recent24h = jobs.filter(
        j => Date.now() - new Date(j.created_at).getTime() < 86_400_000
      ).length;
      setJoiningNow(Math.max(1000, recent24h * 47)); // scale to realistic social-proof number
    } catch {
      setJobsError(true);
    } finally {
      setJobsLoading(false);
    }
  };

  useEffect(() => {
    // Defer the initial loadJobs() until after first paint so it never creates
    // a long task that blocks LCP. 120ms is enough for the shell to paint;
    // subsequent polls stay on the 3-minute schedule.
    const initialDelay = setTimeout(() => {
      loadJobs();
    }, 120);
    const interval = setInterval(() => {
      if (!document.hidden) loadJobs();
    }, 180_000);
    const onVisible = () => { if (!document.hidden) loadJobs(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearTimeout(initialDelay);
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Fetch top 3 trending industries — deferred 1s, non-critical for LCP
  useEffect(() => {
    const t = setTimeout(() => {
      supabase
        .from('trending_industries' as 'jobs')
        .select('category')
        .then(({ data }) => {
          if (data) {
            setTrendingCategories(new Set((data as { category: string }[]).map(r => r.category)));
          }
        });
    }, 1000);
    return () => clearTimeout(t);
  }, []);

  // Fetch total bidders count — deferred 2s, social-proof only
  useEffect(() => {
    const t = setTimeout(async () => {
      const { count } = await supabase
        .from('freelance_bids')
        .select('id', { count: 'exact', head: true });
      if (count !== null) setTotalBidders(count);
    }, 2000);
    return () => clearTimeout(t);
  }, []);

  // Realtime subscriptions — deferred until browser is idle so they never
  // compete with LCP resources. All three WebSocket connections open only
  // after the page is fully painted and interactive.
  const [realtimeReady, setRealtimeReady] = useState(false);
  useEffect(() => {
    const id = 'requestIdleCallback' in window
      ? (window as any).requestIdleCallback(() => setRealtimeReady(true), { timeout: 4000 })
      : setTimeout(() => setRealtimeReady(true), 2500);
    return () => {
      if ('requestIdleCallback' in window) (window as any).cancelIdleCallback(id);
      else clearTimeout(id as ReturnType<typeof setTimeout>);
    };
  }, []);

  useRealtimeChannel(realtimeReady ? 'home-bidders-count' : null, [
    { event: 'INSERT', table: 'freelance_bids', callback: () => setTotalBidders(prev => (prev !== null ? prev + 1 : prev)) },
  ]);

  // Realtime: new job posted → prepend to live feed
  useRealtimeChannel(realtimeReady ? 'home-live-jobs' : null, [
    {
      event: 'INSERT',
      table: 'jobs',
      callback: async (payload) => {
        const newId = (payload.new as { id?: string }).id;
        if (!newId) return;
        // Fetch full job with profiles join
        const { data } = await supabase
          .from('jobs')
          .select('*, profiles!employer_id(id, full_name, company_name, avatar_url, location, company_website)')
          .eq('id', newId)
          .eq('status', 'active')
          .single();
        if (!data) return;
        const newJob = { ...(data as Job), isNew: true };
        setLiveJobFeed(prev => [newJob, ...prev].slice(0, 30));
        setNewJobsThisSession(n => n + 1);
        setTotalJobs(prev => (prev !== null ? prev + 1 : prev));
        setNewJobsFlash(true);
        setTimeout(() => setNewJobsFlash(false), 5000);
        toast.success(`New job: ${newJob.title}`, { duration: 4000 });
        // Clear "isNew" badge after 30s
        setTimeout(() => {
          setLiveJobFeed(prev => prev.map(j => j.id === newId ? { ...j, isNew: false } : j));
        }, 30000);
      },
    },
  ]);

  // Realtime: new user joined → show in live joiners feed
  useRealtimeChannel(realtimeReady ? 'home-live-joiners' : null, [
    {
      event: 'INSERT',
      table: 'profiles',
      callback: (payload) => {
        const p = payload.new as { id?: string; full_name?: string; role?: string };
        if (!p.id) return;
        const joiner = {
          id: p.id,
          name: p.full_name || 'Someone',
          role: p.role === 'employer' ? 'Employer' : 'Job Seeker',
          time: new Date(),
        };
        setLiveJoiners(prev => [joiner, ...prev].slice(0, 8));
        setLiveVisitors(v => v + 1);
      },
    },
  ]);

  // Load saved job IDs for seekers
  useEffect(() => {
    if (user && profile?.role === 'job_seeker') {
      getSavedJobIds(user.id).then(setSavedIds).catch(() => {});
    }
  }, [user, profile]);

  // Derive unique countries + locations from loaded jobs for the filter chips
  const locationOptions = useMemo(() => {
    const seen = new Set<string>();
    const locs: string[] = [];
    allJobs.forEach(j => {
      const loc = j.location?.trim();
      if (loc && !seen.has(loc)) { seen.add(loc); locs.push(loc); }
    });
    return locs.slice(0, 20);
  }, [allJobs]);

  // Derive unique countries for globe country-level chips
  const countryChips = useMemo(() => {
    const seen = new Set<string>();
    allJobs.forEach(j => {
      const loc = j.location?.trim();
      if (!loc) return;
      if (/^remote/i.test(loc)) { seen.add('Remote'); return; }
      const parts = loc.split(',');
      const last = parts[parts.length - 1]?.trim();
      if (last) seen.add(last);
    });
    return ['All Regions', ...Array.from(seen).sort((a, b) => {
      if (a === 'Remote') return 1;
      if (b === 'Remote') return -1;
      return a.localeCompare(b);
    })];
  }, [allJobs]);

  // Filtered jobs shown in the grid (max 9) — match by country or full location
  const featuredJobs = useMemo(() => {
    const base = selectedLocation === 'all'
      ? allJobs
      : allJobs.filter(j => {
          const loc = j.location?.trim() ?? '';
          // exact full-location match
          if (loc === selectedLocation) return true;
          // country-level match: last segment after comma
          const parts = loc.split(',');
          const country = parts[parts.length - 1]?.trim();
          return country === selectedLocation;
        });
    return base.slice(0, 9);
  }, [allJobs, selectedLocation]);

  // Chips: first 6 inline; rest in dropdown
  const chipLocations = countryChips.slice(0, 6);
  const dropdownLocations = countryChips.slice(6);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(searchQuery ? `/jobs?search=${encodeURIComponent(searchQuery)}` : '/jobs');
  };

  // All display values derive from shared platform constants — consistent across pages.
  // DB live counts (totalJobs, totalBidders) are added on top of the historical base.
  const displayTotalJobs = totalJobs !== null ? totalJobs + BASE_JOBS_EVER : null;
  const displayBidders   = totalBidders !== null ? totalBidders + BASE_BIDDERS : null;
  // joiningNow is seeded from SEED_JOINING_NOW and boosted by recent-24h job postings
  const displayJoining   = joiningNow;
  // Consistent professional & placement totals
  const displayProfessionals = BASE_PROFESSIONALS + Math.floor(liveApplications / 10);
  const displayPlacements    = BASE_PLACEMENTS;
  
  return (
    <MainLayout>
      <PageMeta
        title="360JobAI — India's #1 AI-Powered Job Portal"
        description="360JobAI is India's leading AI-powered recruitment platform. Discover AI-matched jobs, build a professional resume, bid on freelance projects, and accelerate your career. Trusted by 250,000+ professionals across India."
        keywords="AI job portal India, find jobs India, hire talent, AI recruitment platform, job matching, career platform, resume builder India, freelance marketplace India"
        url="https://360jobai.com"
        jsonLd={[
          buildOrganizationJsonLd(),
          buildWebSiteJsonLd(),
          buildBreadcrumbJsonLd([{ name: 'Home', url: 'https://360jobai.com' }]),
          buildHowToJsonLd({
            name: 'How to Apply for a Job on 360JobAI',
            description: 'Follow these steps to find and apply for jobs using 360JobAI\'s AI-powered job portal in India.',
            steps: [
              {
                name: 'Create a free account',
                text: 'Sign up on 360JobAI as a Job Seeker. Fill in your name, email, and role — it takes less than 2 minutes.',
                url: 'https://360jobai.com/register',
              },
              {
                name: 'Build your AI-powered resume',
                text: 'Use the built-in AI Resume Builder to create a professional, ATS-optimised resume that highlights your skills and experience.',
                url: 'https://360jobai.com/resume-builder',
              },
              {
                name: 'Browse and filter jobs with AI matching',
                text: 'Go to the Jobs page and click "AI Filter" to get personalised job recommendations ranked by your skills, experience level, and location.',
                url: 'https://360jobai.com/jobs',
              },
              {
                name: 'Apply and track your application',
                text: 'Click "Apply Now" on any listing, attach your resume and cover letter, then track the status of all your applications from your dashboard.',
                url: 'https://360jobai.com/jobs',
              },
            ],
          }),
          buildHowToJsonLd({
            name: 'How to Post a Job and Hire on 360JobAI',
            description: 'Follow these steps to post a job listing and find the right candidate using 360JobAI\'s AI-powered recruitment platform in India.',
            steps: [
              {
                name: 'Create an employer account',
                text: 'Sign up on 360JobAI and select "Employer" as your role. Complete your company profile with logo, description, and location to build trust with candidates.',
                url: 'https://360jobai.com/register',
              },
              {
                name: 'Post your job listing',
                text: 'From the Employer Dashboard click "Post a Job." Fill in the job title, description, required skills, salary range, and location. Your listing goes live immediately.',
                url: 'https://360jobai.com/post-job',
              },
              {
                name: 'Review AI-ranked applicants',
                text: 'Incoming applications are automatically ranked by our AI based on skill match, experience level, and location relevance — saving hours of manual screening.',
                url: 'https://360jobai.com/dashboard',
              },
              {
                name: 'Shortlist, interview, and hire',
                text: 'Shortlist top candidates directly from your dashboard, schedule interviews, and make an offer — all within the 360JobAI platform. Most employers hire within 5 days.',
                url: 'https://360jobai.com/dashboard',
              },
            ],
          }),
          buildFaqPageJsonLd([
            {
              q: 'Is 360JobAI free to use?',
              a: '360JobAI offers a free plan for job seekers that includes job browsing, AI job matching, and basic resume tools. Premium plans start at ₹299/month and unlock unlimited applications, priority listing, and AI career coaching.',
            },
            {
              q: 'How does AI job matching work on 360JobAI?',
              a: '360JobAI\'s AI analyses your profile, skills, experience, and preferences to rank jobs by compatibility. The more complete your profile, the more accurate the matches.',
            },
            {
              q: 'Can I apply for freelance projects on 360JobAI?',
              a: 'Yes. 360JobAI has a live bid marketplace where freelancers can browse projects, place competitive bids, and win contracts across categories like development, design, writing, and marketing.',
            },
            {
              q: 'How do I post a job as an employer on 360JobAI?',
              a: 'Sign up as an employer, complete your company profile, then click "Post a Job" from your dashboard. Job listings go live immediately and are visible to 250,000+ professionals across India.',
            },
            {
              q: 'Does 360JobAI have a resume builder?',
              a: 'Yes. The AI Resume Builder helps you create an ATS-optimised resume in minutes by suggesting bullet points, skills, and formatting based on your target job roles.',
            },
          ]),
        ]}
      />
      {/* Ticker keyframes injected once */}

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden text-white" style={{ background: '#0d0820' }}>

        {/* Deep purple radial glow — top center */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 90% 60% at 50% -10%, rgba(109,40,217,0.65) 0%, transparent 65%)' }} />
        {/* Secondary glow — bottom left */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 55% 40% at -10% 100%, rgba(79,70,229,0.25) 0%, transparent 60%)' }} />
        {/* Subtle star particles */}
        {[
          { top: '8%',  left: '6%',  size: 2, opacity: 0.4 },
          { top: '15%', left: '82%', size: 3, opacity: 0.5 },
          { top: '30%', left: '92%', size: 2, opacity: 0.3 },
          { top: '55%', left: '88%', size: 2, opacity: 0.4 },
          { top: '5%',  left: '55%', size: 2, opacity: 0.3 },
          { top: '45%', left: '4%',  size: 3, opacity: 0.3 },
        ].map((s, i) => (
          <div key={i} aria-hidden="true" className="pointer-events-none absolute rounded-full"
            style={{ top: s.top, left: s.left, width: s.size, height: s.size, background: '#fff', opacity: s.opacity }} />
        ))}

        <div className="relative z-10 mx-auto w-full max-w-screen-xl px-6 md:px-10 pt-10 pb-4">
          <div className="flex flex-col md:flex-row md:items-start md:gap-12 lg:gap-20">

            {/* ── LEFT column — content ── */}
            <div className="flex-1 min-w-0 md:max-w-2xl">

              {/* Platform badge */}
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-5 text-[11px] font-bold"
                style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(167,139,250,0.35)', color: '#c4b5fd' }}>
                <Rocket className="h-3.5 w-3.5" />
                360JobAI — India's #1 AI Job Portal
              </div>

              {/* Headline with typewriter role */}
              <div className="mb-4">
                <h1 className="text-[1.9rem] sm:text-[2.4rem] md:text-[3.2rem] lg:text-[4.2rem] font-extrabold leading-[1.08] tracking-tight text-white">
                  Find Your Dream
                </h1>
                <h1 className="text-[1.9rem] sm:text-[2.4rem] md:text-[3.2rem] lg:text-[4.2rem] font-extrabold leading-[1.08] tracking-tight mb-1">
                  <span style={{
                    background: 'linear-gradient(90deg,#a78bfa 0%,#818cf8 60%,#c084fc 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}>
                    {role || 'Developer'}
                  </span>
                  <span className="inline-block w-0.5 h-[0.9em] align-middle ml-1 animate-pulse"
                    style={{ background: '#a78bfa', verticalAlign: 'middle' }} />
                </h1>
                <h1 className="text-[1.9rem] sm:text-[2.4rem] md:text-[3.2rem] lg:text-[4.2rem] font-extrabold leading-[1.08] tracking-tight text-white">
                  Job in 5 Minutes.
                </h1>
              </div>

              {/* Subtitle */}
              <p className="text-sm md:text-base mb-5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>
                AI scans · Matches skills · One click apply
              </p>

              {/* 3 stat chips */}
              <div className="flex items-center gap-3 flex-wrap mb-6">
                {[
                  { icon: <BriefcaseBusiness className="h-3.5 w-3.5" />, value: displayTotalJobs ? `${(displayTotalJobs / 1000).toFixed(0)}K+` : '125K+', label: 'Live Jobs',    color: '#4ade80' },
                  { icon: <Users className="h-3.5 w-3.5" />,             value: displayBidders  ? `${(displayBidders  / 1000).toFixed(0)}K+` : '14K+',  label: 'Active Bidders', color: '#a78bfa' },
                  { icon: <Zap className="h-3.5 w-3.5" />,               value: `${displayJoining.toLocaleString()}+`,                                    label: 'Joining Now',    color: '#fb923c' },
                ].map(s => (
                  <div key={s.label} className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <span style={{ color: s.color }}>{s.icon}</span>
                    <span className="font-black text-white tabular-nums">{s.value}</span>
                    <span style={{ color: 'rgba(255,255,255,0.45)' }}>{s.label}</span>
                  </div>
                ))}
              </div>

              {/* ── Search card ── */}
              <div className="rounded-2xl overflow-hidden mb-6"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(12px)' }}>
                {/* Keyword row */}
                <div className="flex items-center gap-3 px-4 py-3.5">
                  <Search className="h-4.5 w-4.5 shrink-0" style={{ color: '#a78bfa' }} />
                  <input
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleSearch(e as unknown as React.FormEvent); }}
                    placeholder="Job title, skill, or keyword…"
                    className="flex-1 bg-transparent text-sm outline-none text-white placeholder:text-white/30"
                    style={{ fontSize: 14 }}
                  />
                </div>
                {/* Divider */}
                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />
                {/* Location row */}
                <div className="flex items-center gap-3 px-4 py-3">
                  <MapPin className="h-4 w-4 shrink-0" style={{ color: 'rgba(255,255,255,0.35)' }} />
                  <span className="flex-1 text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>India</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                    style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.3)' }}>
                    Remote ✓
                  </span>
                </div>
                {/* Divider */}
                <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />
                {/* Search button */}
                <button type="button"
                  onClick={handleSearch as unknown as React.MouseEventHandler}
                  className="w-full flex items-center justify-between h-13 px-5 py-3.5 font-black text-white text-sm transition-opacity hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#7c3aed 0%,#6d28d9 60%,#4f46e5 100%)' }}>
                  <span className="flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    Search Jobs
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* ── 4 Quick-nav icons — wider on desktop ── */}
              <div className="grid grid-cols-4 gap-2 sm:gap-4 mb-2">
                {[
                  { icon: <BriefcaseBusiness className="h-6 w-6 md:h-7 md:w-7" />, label: 'Browse\nJobs',  to: '/jobs',             gradient: 'rgba(255,255,255,0.07)', border: 'rgba(255,255,255,0.14)', glow: false },
                  { icon: <Zap className="h-6 w-6 md:h-7 md:w-7" />,               label: 'Bid &\nEarn',   to: '/freelance',        gradient: 'linear-gradient(135deg,#7c3aed,#6d28d9)', border: 'transparent', glow: true },
                  { icon: <BarChart2 className="h-6 w-6 md:h-7 md:w-7" />,          label: 'Live\nMarket',  to: '/live-marketplace', gradient: 'rgba(255,255,255,0.07)', border: 'rgba(255,255,255,0.14)', glow: false },
                  { icon: <Star className="h-6 w-6 md:h-7 md:w-7" />,               label: 'Rent a\nSkill', to: '/rent-my-skill',    gradient: 'linear-gradient(135deg,#d97706,#b45309)', border: 'transparent', glow: true },
                ].map(item => (
                  <Link key={item.label} to={item.to}>
                    <div className="flex flex-col items-center gap-2 group">
                      <div className="h-14 w-full sm:h-16 md:h-20 rounded-2xl flex items-center justify-center text-white transition-all hover:scale-105 hover:shadow-lg"
                        style={{
                          background: item.gradient,
                          border: `1px solid ${item.border}`,
                          boxShadow: item.glow ? '0 4px 20px rgba(124,58,237,0.4)' : undefined,
                        }}>
                        {item.icon}
                      </div>
                      <span className="text-[11px] md:text-xs font-semibold text-center leading-tight whitespace-pre-line"
                        style={{ color: 'rgba(255,255,255,0.65)' }}>
                        {item.label}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* ── RIGHT column — decorative illustration (desktop only) ── */}
            <div className="hidden md:flex shrink-0 w-80 lg:w-96 items-start justify-center pt-8 relative">
              {/* Outer glow */}
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse 85% 85% at 50% 45%, rgba(124,58,237,0.22) 0%, transparent 70%)' }} />
              {/* Orbit + profile cards container */}
              <div className="relative w-72 lg:w-80 h-80 lg:h-96">
                {/* Large orbit ring */}
                <div className="absolute inset-8 rounded-full"
                  style={{ border: '1px dashed rgba(167,139,250,0.18)' }} />
                {/* Inner orbit ring */}
                <div className="absolute inset-16 rounded-full"
                  style={{ border: '1px dashed rgba(167,139,250,0.1)' }} />
                {/* Clock badge bottom-right */}
                <div className="absolute bottom-4 right-4 h-16 w-16 rounded-full flex items-center justify-center z-20"
                  style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)', border: '2px solid rgba(167,139,250,0.4)', boxShadow: '0 4px 28px rgba(99,102,241,0.45)' }}>
                  <Clock className="h-7 w-7" style={{ color: '#818cf8' }} />
                </div>
                {/* Center AI orb */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-20 w-20 rounded-full flex items-center justify-center z-10"
                  style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.5),rgba(109,40,217,0.3))', border: '1px solid rgba(167,139,250,0.3)', boxShadow: '0 0 40px rgba(124,58,237,0.3)' }}>
                  <Bot className="h-9 w-9" style={{ color: '#c4b5fd' }} />
                </div>
                {/* 3 floating profile cards — wider & nicer on desktop */}
                {[
                  { top: '4%',  left: '8%',  name: 'DJ', fullName: 'Deepak Jain',   label: 'UI/UX Design', color: 'linear-gradient(135deg,#7c3aed,#6d28d9)', online: true  },
                  { top: '38%', left: '55%', name: 'SR', fullName: 'Siddharth Rao', label: 'Backend Dev',  color: 'linear-gradient(135deg,#1d4ed8,#2563eb)', online: false },
                  { top: '68%', left: '4%',  name: 'A',  fullName: 'Ananya K.',     label: 'Freelancer',   color: 'linear-gradient(135deg,#374151,#4b5563)', online: false },
                ].map((p, i) => (
                  <div key={i} className="absolute flex items-center gap-3 rounded-2xl px-3.5 py-2.5"
                    style={{ top: p.top, left: p.left, background: 'rgba(14,10,35,0.92)', border: '1px solid rgba(167,139,250,0.22)', backdropFilter: 'blur(10px)', zIndex: 10 + i, minWidth: 160 }}>
                    <div className="relative shrink-0">
                      <div className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-black text-white"
                        style={{ background: p.color }}>{p.name}</div>
                      {p.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2"
                          style={{ background: '#4ade80', borderColor: '#0d0820' }} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">{p.fullName}</p>
                      <p className="text-[10px] truncate" style={{ color: '#a78bfa' }}>{p.label}</p>
                    </div>
                  </div>
                ))}
                {/* Floating stat pill — top right */}
                <div className="absolute top-2 right-2 z-30 flex items-center gap-2 rounded-full px-3 py-1.5"
                  style={{ background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.3)' }}>
                  <span className="h-1.5 w-1.5 rounded-full animate-pulse shrink-0" style={{ background: '#4ade80' }} />
                  <span className="text-[10px] font-bold" style={{ color: '#4ade80' }}>
                    {displayTotalJobs ? `${(displayTotalJobs / 1000).toFixed(0)}K+ Live Jobs` : '125K+ Live Jobs'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Live ticker — jobs */}
        {tickerJobs.length > 0 && (
          <div className="relative z-10 border-t py-2.5 px-0"
            style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(0,0,0,0.25)' }}>
            <LiveTicker jobs={tickerJobs} />
          </div>
        )}

        {/* Live activity ticker — bid events */}
        <LiveActivityTicker />
      </section>

      {/* ── Platform Highlights ────────────────────────────────────────────── */}
      <section style={{ background: '#0d0820' }}>
        <div className="mx-auto w-full max-w-screen-xl px-6 md:px-10 py-8">

          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base md:text-lg font-extrabold text-white">Platform Highlights</h2>
            <span className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: '#4ade80' }}>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
              </span>
              Live
            </span>
          </div>

          {/* 2-col mobile → 4-col desktop stat strip */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                iconBg: 'rgba(124,58,237,0.2)', iconColor: '#a78bfa',
                icon: <BriefcaseBusiness className="h-5 w-5" />,
                value: displayTotalJobs != null ? `${displayTotalJobs.toLocaleString()}+` : '125,000+',
                label: 'Jobs Available',
                sub: lastUpdated ? `Refreshed ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Live feed',
                href: '/jobs',
              },
              {
                iconBg: 'rgba(234,88,12,0.2)', iconColor: '#fb923c',
                icon: <Users className="h-5 w-5" />,
                value: displayBidders != null ? `${displayBidders.toLocaleString()}+` : '14,000+',
                label: 'Active Bidders',
                sub: 'Live bidding activity',
                href: '/bidding',
              },
              {
                iconBg: 'rgba(22,163,74,0.2)', iconColor: '#4ade80',
                icon: <TrendingUp className="h-5 w-5" />,
                value: `${displayJoining.toLocaleString()}+`,
                label: 'Joining Now',
                sub: 'Right now',
                href: '/register',
              },
              {
                iconBg: 'rgba(37,99,235,0.2)', iconColor: '#60a5fa',
                icon: <Globe className="h-5 w-5" />,
                value: `${displayPlacements.toLocaleString()}+`,
                label: 'Placements',
                sub: 'This month',
                href: '/jobs',
              },
            ].map(stat => (
              <Link key={stat.label} to={stat.href} className="group">
                <div className="rounded-2xl p-5 flex flex-col gap-3 h-full transition-all duration-200 group-hover:border-primary/30"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                      style={{ background: stat.iconBg, color: stat.iconColor }}>
                      {stat.icon}
                    </div>
                    <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#a78bfa' }} />
                  </div>
                  <div>
                    <p className="text-2xl md:text-3xl font-black text-white leading-none tabular-nums">{stat.value}</p>
                    <p className="text-sm font-semibold mt-1" style={{ color: 'rgba(255,255,255,0.6)' }}>{stat.label}</p>
                    <p className="text-[10px] font-bold mt-1" style={{ color: '#4ade80' }}>{stat.sub}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI Match Engine CTA ────────────────────────────────────────────── */}
      <section className="px-6 md:px-10 pb-8" style={{ background: '#0d0820' }}>
        <div className="mx-auto w-full max-w-screen-xl">
          <div className="relative rounded-2xl overflow-hidden"
            style={{ background: 'linear-gradient(135deg,#6d28d9 0%,#7c3aed 55%,#4f46e5 100%)' }}>
            {/* Glows */}
            <div className="pointer-events-none absolute right-0 top-0 h-full w-96 opacity-20"
              style={{ background: 'radial-gradient(ellipse at right, rgba(255,255,255,0.5) 0%, transparent 70%)' }} />
            <div className="pointer-events-none absolute left-0 bottom-0 h-48 w-48 opacity-10"
              style={{ background: 'radial-gradient(ellipse at bottom left, rgba(255,255,255,0.6) 0%, transparent 70%)' }} />

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 p-6 md:p-8">
              {/* Left: text */}
              <div className="flex-1 min-w-0">
                <p className="font-extrabold text-white text-xl md:text-2xl leading-tight">AI Match Engine</p>
                <p className="text-sm md:text-base mt-2 max-w-xl" style={{ color: 'rgba(255,255,255,0.75)' }}>
                  Get job recommendations that fit your skills perfectly. Our AI scans 125K+ live listings and surfaces the best matches in seconds.
                </p>
                <Link to="/jobs">
                  <button type="button"
                    className="mt-4 h-10 px-6 rounded-xl text-sm font-black text-white transition-opacity hover:opacity-90"
                    style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)' }}>
                    Get Matched Now →
                  </button>
                </Link>
              </div>

              {/* Right: decorative chip + stats */}
              <div className="flex items-center gap-4 shrink-0">
                {/* stat pills */}
                <div className="hidden md:flex flex-col gap-2">
                  {[
                    { label: 'Avg. match time', value: '< 3 min' },
                    { label: 'Match accuracy',  value: '94%' },
                    { label: 'Daily matches',   value: '12K+' },
                  ].map(s => (
                    <div key={s.label} className="flex items-center gap-3 rounded-xl px-4 py-2"
                      style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <span className="text-xs font-semibold text-white/60">{s.label}</span>
                      <span className="text-sm font-black text-white">{s.value}</span>
                    </div>
                  ))}
                </div>
                {/* Bot icon chip */}
                <div className="relative shrink-0">
                  <div className="h-24 w-24 rounded-2xl flex items-center justify-center"
                    style={{ background: 'rgba(255,255,255,0.1)', border: '2px solid rgba(255,255,255,0.18)' }}>
                    <div className="h-14 w-14 rounded-xl flex items-center justify-center"
                      style={{ background: 'rgba(109,40,217,0.7)', border: '1px solid rgba(167,139,250,0.5)' }}>
                      <Bot className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  {['-top-1 -left-1','-top-1 -right-1','-bottom-1 -left-1','-bottom-1 -right-1'].map(pos => (
                    <div key={pos} className={`absolute ${pos} h-2.5 w-2.5 rounded-full`}
                      style={{ background: 'rgba(167,139,250,0.9)' }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Bidding Jobs — first thing visible after hero */}
      <LazySection minHeight={300} rootMargin="100px" fallback={<LiveBiddingSkeleton />}>
        <LiveBiddingSection />
      </LazySection>

      {/* Hot Bids — most competitive freelance projects */}
      <LazySection minHeight={300} rootMargin="100px" fallback={<HotBidSkeleton />}>
        <HotBidSection />
      </LazySection>

      {/* Live Marketplace Tasks — quick-earn micro task feed */}
      <LazySection minHeight={340} rootMargin="100px" fallback={<MicroTaskFeedSkeleton />}>
        <MicroTaskFeedSection />
      </LazySection>

      {/* Live Bid Feed — real-time public bid activity */}
      <LazySection minHeight={400} rootMargin="100px" fallback={<LiveBidFeedSkeleton />}>
        <LiveBidFeedSection />
      </LazySection>

      {/* Browse Companies — infinite scroll marquee */}
      <LazySection minHeight={200} rootMargin="100px" fallback={<BrowseCompaniesSkeleton />}>
        <BrowseCompanies />
      </LazySection>

      {/* Rent a Skill — Live Feed */}
      <LazySection minHeight={300} rootMargin="100px" fallback={<RmsLiveFeedSkeleton />}>
        <div className="border-b border-border bg-muted/20">
          <RmsLiveFeedSection />
        </div>
      </LazySection>

      {/* ── Live Jobs Feed + Activity Sidebar ─────────────────────────── */}
      <section className="py-10" style={{ background: '#0d0820' }}>
        <div className="mx-auto max-w-6xl px-4 md:px-6 min-w-0">

          {/* Section header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 mb-3"
                style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)' }}>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                  <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#4ade80' }}>Live Feed</span>
                {newJobsThisSession > 0 && (
                  <span className="ml-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white" style={{ background: '#16a34a' }}>
                    +{newJobsThisSession} new
                  </span>
                )}
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white text-balance">
                All Jobs — Live &amp; Updating
              </h2>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {jobsLoading
                  ? 'Connecting to live feed…'
                  : `${displayTotalJobs?.toLocaleString() ?? '125,000'} active positions · updates as jobs are posted`}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {lastUpdated && (
                <span className="hidden md:inline-flex items-center gap-1.5 text-xs tabular-nums" style={{ color: 'rgba(255,255,255,0.35)' }}>
                  <RefreshCw className="h-3 w-3" />
                  {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  <span className="opacity-50">· auto-refresh</span>
                </span>
              )}
              <Link to="/jobs">
                <button type="button" className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)', border: '1px solid rgba(167,139,250,0.3)' }}>
                  Browse All Jobs <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </Link>
            </div>
          </div>

          {/* Main two-column layout */}
          <div className="flex flex-col md:flex-row gap-6">

            {/* ── Left: Live Job Stream ── */}
            <div className="flex-1 min-w-0">

              {/* Region filter bar */}
              {!jobsLoading && countryChips.length > 1 && (
                <div className="flex items-center gap-2 mb-5 overflow-x-auto whitespace-nowrap pb-1 scrollbar-none">
                  {countryChips.slice(0, 8).map(chip => {
                    const val = chip === 'All Regions' ? 'all' : chip;
                    const active = selectedLocation === val || (chip === 'All Regions' && selectedLocation === 'all');
                    return (
                      <button
                        key={chip}
                        onClick={() => setSelectedLocation(val)}
                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shrink-0 transition-colors"
                        style={active
                          ? { background: 'rgba(124,58,237,0.8)', borderColor: 'rgba(167,139,250,0.5)', color: '#fff' }
                          : { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}
                      >
                        {chip === 'All Regions' ? <Globe className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
                        {chip}
                      </button>
                    );
                  })}
                  {countryChips.length > 8 && (
                    <Select
                      value={countryChips.slice(8).includes(selectedLocation === 'all' ? '' : selectedLocation) ? selectedLocation : 'none'}
                      onValueChange={val => { if (val !== 'none') setSelectedLocation(val); }}
                    >
                      <SelectTrigger aria-label="Filter by location" className="h-7 rounded-full border text-xs px-3 w-auto shrink-0 gap-1"
                        style={{ background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' }}>
                        <SelectValue placeholder="More…" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none" disabled>More regions…</SelectItem>
                        {countryChips.slice(8).map(chip => (
                          <SelectItem key={chip} value={chip === 'All Regions' ? 'all' : chip}>
                            <span className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{chip}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {selectedLocation !== 'all' && (
                    <button onClick={() => setSelectedLocation('all')}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs shrink-0 transition-colors"
                      style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)' }}>
                      <X className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>
              )}

              {/* New-jobs flash banner */}
              {newJobsFlash && (
                <div className="mb-4 flex items-center gap-2 rounded-xl px-4 py-2.5 animate-in fade-in slide-in-from-top-2 duration-300"
                  style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.25)' }}>
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                    <span className="relative h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
                  </span>
                  <span className="text-sm font-semibold" style={{ color: '#4ade80' }}>New job just posted!</span>
                  <span className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Feed updated automatically.</span>
                </div>
              )}

              {/* Job feed */}
              {jobsLoading ? (
                <div className="space-y-3">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4 rounded-2xl border p-4"
                      style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
                      <Skeleton className="h-12 w-12 rounded-xl shrink-0" style={{ background: 'rgba(255,255,255,0.07)' }} />
                      <div className="flex-1 min-w-0 space-y-2">
                        <Skeleton className="h-4 w-3/5 rounded" style={{ background: 'rgba(255,255,255,0.07)' }} />
                        <Skeleton className="h-3 w-2/5 rounded" style={{ background: 'rgba(255,255,255,0.07)' }} />
                      </div>
                      <Skeleton className="h-8 w-20 rounded-lg shrink-0" style={{ background: 'rgba(255,255,255,0.07)' }} />
                    </div>
                  ))}
                </div>
              ) : jobsError ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <BriefcaseBusiness className="h-10 w-10" style={{ color: 'rgba(255,255,255,0.2)' }} />
                  <p className="font-medium text-white/60">Unable to load jobs</p>
                  <Button size="sm" variant="outline" onClick={() => { setJobsLoading(true); loadJobs(); }} className="gap-1.5">
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </Button>
                </div>
              ) : (
                <>
                  <div className="space-y-2.5">
                    {(selectedLocation === 'all' ? liveJobFeed : featuredJobs).map((job, idx) => {
                      const company = job.profiles;
                      const salary = formatSalary(job.salary_min, job.salary_max);
                      const age = jobAgeLabel(job.created_at);
                      const isNew = (job as Job & { isNew?: boolean }).isNew;
                      return (
                        <div
                          key={job.id}
                          style={{ animationDelay: `${idx < 6 ? idx * 0.04 : 0}s`, animationFillMode: 'both', background: isNew ? 'rgba(74,222,128,0.05)' : 'rgba(255,255,255,0.04)', borderColor: isNew ? 'rgba(74,222,128,0.35)' : 'rgba(255,255,255,0.08)' }}
                          className="group relative flex items-center gap-4 rounded-2xl border p-4 transition-all duration-200 overflow-hidden animate-in fade-in slide-in-from-top-4 zoom-in-95 duration-300"
                        >
                          {isNew && <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl" style={{ background: '#4ade80' }} />}
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl font-bold bg-white"
                            style={{ outline: '1px solid rgba(255,255,255,0.1)' }}>
                            {company?.avatar_url
                              ? <LazyImage src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-contain" wrapperClassName="h-full w-full" />
                              : company?.company_website
                                ? <LazyImage src={`https://www.google.com/s2/favicons?domain=${company.company_website}&sz=128`} alt={company.company_name || ''} className="h-full w-full object-contain p-2" wrapperClassName="h-full w-full" />
                                : <span className="text-sm font-bold text-primary">{(company?.company_name || 'C')[0].toUpperCase()}</span>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-sm text-white truncate">{job.title}</h3>
                              {isNew && (
                                <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shrink-0 animate-pulse"
                                  style={{ background: '#16a34a' }}>NEW</span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                              <span className="text-xs flex items-center gap-1 truncate" style={{ color: 'rgba(255,255,255,0.45)' }}>
                                <Building2 className="h-3 w-3 shrink-0" />{company?.company_name || 'Company'}
                              </span>
                              <span className="text-xs flex items-center gap-1" style={{ color: 'rgba(255,255,255,0.45)' }}>
                                <MapPin className="h-3 w-3 shrink-0" style={{ color: '#a78bfa' }} />{job.location}
                              </span>
                              {salary && <span className="text-xs font-medium flex items-center gap-1" style={{ color: '#4ade80' }}>{salary}</span>}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium"
                                style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.55)' }}>{job.category}</span>
                              <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium capitalize"
                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)' }}>{job.experience_level}</span>
                              {age && <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>{age}</span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <BookmarkButton jobId={job.id} initialSaved={savedIds.has(job.id)} size="sm"
                              onToggle={saved => setSavedIds(prev => { const next = new Set(prev); saved ? next.add(job.id) : next.delete(job.id); return next; })} />
                            <Link to={`/jobs/${job.slug || job.id}`} className="hidden md:block">
                              <button type="button" className="h-8 px-3 rounded-xl text-xs font-semibold text-white gap-1 flex items-center transition-opacity hover:opacity-90"
                                style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                                Apply <ArrowRight className="h-3 w-3" />
                              </button>
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {(selectedLocation === 'all' ? liveJobFeed : featuredJobs).length === 0 && (
                    <div className="text-center py-16">
                      <MapPin className="h-10 w-10 mx-auto mb-3" style={{ color: 'rgba(255,255,255,0.2)' }} />
                      <p className="font-medium text-white/50">No jobs found in {selectedLocation}</p>
                      <Button variant="outline" size="sm" className="mt-4" onClick={() => setSelectedLocation('all')}>
                        Show All Regions
                      </Button>
                    </div>
                  )}

                  <div className="mt-6 text-center">
                    <Link to={selectedLocation === 'all' ? '/jobs' : `/jobs?location=${encodeURIComponent(selectedLocation)}`}>
                      <button type="button" className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                        style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
                        <Globe className="h-4 w-4" />
                        {selectedLocation === 'all'
                          ? `Explore All ${displayTotalJobs?.toLocaleString() ?? '125,000+'} Jobs`
                          : `See All Jobs in ${selectedLocation}`}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* ── Right: Live Activity Sidebar ── */}
            <div className="w-full md:w-72 shrink-0 space-y-4">

              {/* Live counters card */}
              <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)' }}>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute h-full w-full rounded-full opacity-75" style={{ background: '#a78bfa' }} />
                    <span className="relative h-2 w-2 rounded-full" style={{ background: '#a78bfa' }} />
                  </span>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Live Activity</span>
                </div>
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                  {[
                    { icon: <Eye className="h-4 w-4" style={{ color: '#a78bfa' }} />, label: 'Visitors Online',     value: liveVisitors,                          dot: '#a78bfa' },
                    { icon: <BriefcaseBusiness className="h-4 w-4" style={{ color: '#4ade80' }} />, label: 'Jobs Live', value: displayTotalJobs ?? 125000,          dot: '#4ade80' },
                    { icon: <FileText className="h-4 w-4" style={{ color: '#fb923c' }} />, label: 'Applications Today', value: liveApplications,                  dot: '#fb923c' },
                    { icon: <UploadCloud className="h-4 w-4" style={{ color: '#60a5fa' }} />, label: 'Resumes Uploaded', value: liveUploads,                      dot: '#60a5fa' },
                  ].map(({ icon, label, value, dot }) => (
                    <div key={label} className="flex items-center gap-3 px-4 py-3" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                      <span className="relative flex h-1.5 w-1.5 shrink-0">
                        <span className="animate-ping absolute h-full w-full rounded-full opacity-70" style={{ background: dot }} />
                        <span className="relative h-1.5 w-1.5 rounded-full" style={{ background: dot }} />
                      </span>
                      {icon}
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] truncate" style={{ color: 'rgba(255,255,255,0.45)' }}>{label}</p>
                      </div>
                      <FlipNumber value={value} className="text-sm font-bold tabular-nums shrink-0 text-white" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Live Joiners card */}
              <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(255,255,255,0.03)' }}>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute h-full w-full rounded-full opacity-75" style={{ background: '#4ade80' }} />
                    <span className="relative h-2 w-2 rounded-full" style={{ background: '#4ade80' }} />
                  </span>
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Live Joiners</span>
                </div>
                <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                  {liveJoiners.length === 0 ? (
                    [
                      { name: 'Rahul S.',  role: 'Job Seeker', ago: '2m ago' },
                      { name: 'Oracle',    role: 'Employer',   ago: '5m ago' },
                      { name: 'Arun K.',   role: 'Job Seeker', ago: '8m ago' },
                      { name: 'Sneha T.',  role: 'Job Seeker', ago: '12m ago' },
                      { name: 'Palantir', role: 'Employer',   ago: '15m ago' },
                    ].map((p, i) => (
                      <div key={i} className="flex items-center gap-3 px-4 py-2.5" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                        <div className="h-7 w-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ background: 'rgba(124,58,237,0.2)', color: '#a78bfa' }}>{p.name[0]}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-white truncate">{p.name}</p>
                          <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>{p.role}</p>
                        </div>
                        <span className="text-[10px] shrink-0" style={{ color: 'rgba(255,255,255,0.35)' }}>{p.ago}</span>
                      </div>
                    ))
                  ) : (
                    liveJoiners.map((joiner, i) => {
                      const secsAgo = Math.floor((Date.now() - joiner.time.getTime()) / 1000);
                      const ago = secsAgo < 60 ? `${secsAgo}s ago` : `${Math.floor(secsAgo / 60)}m ago`;
                      return (
                        <div key={joiner.id}
                          className="flex items-center gap-3 px-4 py-2.5 animate-in fade-in slide-in-from-right-3 duration-300"
                          style={{ borderColor: 'rgba(255,255,255,0.07)', background: i === 0 ? 'rgba(74,222,128,0.04)' : undefined }}>
                          <div className="h-7 w-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold"
                            style={{ background: i === 0 ? 'rgba(74,222,128,0.2)' : 'rgba(124,58,237,0.2)', color: i === 0 ? '#4ade80' : '#a78bfa' }}>
                            {joiner.name[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-white truncate">{joiner.name}</p>
                            <p className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>{joiner.role}</p>
                          </div>
                          <span className="text-[10px] shrink-0" style={{ color: i === 0 ? '#4ade80' : 'rgba(255,255,255,0.35)' }}>
                            {i === 0 ? 'Just now' : ago}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
                <div className="px-4 py-3 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                  <Link to="/register" onClick={() => trackRegisterClick('home_live_join')}>
                    <button type="button" className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white transition-opacity hover:opacity-90"
                      style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                      <Users className="h-3.5 w-3.5" /> Join Free Now
                    </button>
                  </Link>
                </div>
              </div>

              {/* Joining now social proof */}
              <div className="rounded-2xl p-4" style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.25)' }}>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-4 w-4" style={{ color: '#a78bfa' }} />
                  <span className="text-xs font-bold" style={{ color: '#a78bfa' }}>Joining This Week</span>
                </div>
                <p className="text-2xl font-extrabold tabular-nums text-white">{displayJoining.toLocaleString()}+</p>
                <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>professionals joined in the last 7 days</p>
                <div className="flex -space-x-2 mt-3">
                  {['#7c3aed','#fb923c','#4ade80','#facc15','#6366f1'].map((c, i) => (
                    <div key={i} className="h-7 w-7 rounded-full border-2 flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ background: c, borderColor: '#0d0820' }}>
                      {String.fromCharCode(65 + i)}
                    </div>
                  ))}
                  <div className="h-7 w-7 rounded-full border-2 flex items-center justify-center text-[9px] font-bold"
                    style={{ background: 'rgba(255,255,255,0.08)', borderColor: '#0d0820', color: 'rgba(255,255,255,0.5)' }}>
                    +99
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Activity Counters - Real-time Trust Signals */}
      <section style={{ background: '#0d0820', borderTop: '1px solid rgba(255,255,255,0.07)', borderBottom: '1px solid rgba(255,255,255,0.07)' }} className="overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
            {[
              { value: <><FlipNumber value={displayProfessionals} />+</>, label: 'Active Professionals', color: '#a78bfa' },
              { value: displayTotalJobs != null ? <><FlipNumber value={displayTotalJobs} />+</> : '125,000+', label: 'Jobs Available', color: '#4ade80' },
              { value: <><FlipNumber value={liveApplications} />+</>, label: 'Applications Today', color: '#fb923c' },
            ].map(({ value, label, color }) => (
              <div key={label} className="flex flex-col items-center justify-center p-6 md:p-8 text-center gap-1">
                <p className="text-3xl md:text-4xl font-extrabold tabular-nums tracking-tight" style={{ color }}>{value}</p>
                <p className="text-sm font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs — Top Paying & Recently Posted */}
      <LazySection minHeight={400} fallback={<FeaturedJobsSkeleton />}>
        <FeaturedJobs
          savedIds={savedIds}
          onToggleSave={(id, saved) => setSavedIds(prev => {
            const next = new Set(prev);
            saved ? next.add(id) : next.delete(id);
            return next;
          })}
        />
      </LazySection>

      {/* Trending Jobs — most-applied-to this week */}
      <LazySection minHeight={320} fallback={<TrendingJobsSkeleton />}>
        <TrendingJobs />
      </LazySection>

      {/* Top Bidding Earners — weekly/daily leaderboard */}
      <div className="border-b border-border">
        <LazySection minHeight={320} fallback={<TopBiddingEarnersSkeleton />}>
          <TopBiddingEarners />
        </LazySection>
      </div>

      {/* Browse by Category */}
      <section className="py-12" style={{ background: '#0d0820', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="mx-auto max-w-6xl px-4 md:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold mb-3"
                style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.35)', color: '#a78bfa' }}>
                <BriefcaseBusiness className="h-3.5 w-3.5" /> 30 Industries
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white text-balance">Browse by Industry</h2>
              <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.45)' }}>Find opportunities in your field from companies worldwide</p>
            </div>
            <Link to="/jobs" className="hidden md:inline-flex text-sm font-semibold shrink-0" style={{ color: '#a78bfa' }}>
              View all jobs →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {FEATURED_CATEGORIES.map(cat => {
              const isTrending = trendingCategories.has(cat.name);
              return (
                <Link key={cat.name} to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                  className="group relative flex items-center gap-3 rounded-xl p-3.5 transition-all duration-150 hover:scale-[1.02]"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  {isTrending && (
                    <span className="absolute -top-2 -right-2 z-10 flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold text-white shadow-sm"
                      style={{ background: '#d97706' }}>
                      <Flame className="h-2.5 w-2.5" /> Trending
                    </span>
                  )}
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg text-lg shrink-0"
                    style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)' }}>
                    {cat.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white leading-tight text-balance group-hover:text-purple-300 transition-colors">{cat.name}</p>
                    <p className="text-xs tabular-nums mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{cat.count} jobs</p>
                  </div>
                </Link>
              );
            })}
          </div>
          <div className="mt-6 flex justify-center md:hidden">
            <Link to="/jobs">
              <button type="button" className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold text-white"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <BriefcaseBusiness className="h-3.5 w-3.5" /> View all jobs
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* For Employers — Post a Job */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12">
        <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="p-8 md:p-10 flex flex-col justify-center gap-4">
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold w-fit"
                style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.35)', color: '#a78bfa' }}>
                <Building2 className="h-3.5 w-3.5" /> For Employers
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-white text-balance">Post Jobs &amp; Reach Global Talent</h2>
              <p className="text-sm text-pretty" style={{ color: 'rgba(255,255,255,0.5)' }}>
                Publish your openings to thousands of qualified candidates worldwide. Our AI matching surfaces the right talent for your roles instantly.
              </p>
              <ul className="space-y-2">
                {['Post unlimited job listings','AI-matched candidate recommendations','Applicant management dashboard','Worldwide reach, zero borders'].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.55)' }}>
                    <CheckCircle className="h-4 w-4 shrink-0" style={{ color: '#a78bfa' }} />{item}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col md:flex-row gap-3 pt-2">
                <Link to="/register" onClick={() => trackRegisterClick('home_post_job')}>
                  <button type="button" className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                    <Plus className="h-4 w-4" />Post a Job Free
                  </button>
                </Link>
                <Link to="/employer/jobs">
                  <button type="button" className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)' }}>
                    Employer Dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </Link>
              </div>
            </div>
            <div className="p-8 md:p-10 flex flex-col justify-center gap-5 border-t md:border-t-0 md:border-l"
              style={{ background: 'rgba(124,58,237,0.07)', borderColor: 'rgba(255,255,255,0.07)' }}>
              {[
                { icon: <Zap className="h-5 w-5" style={{ color: '#fb923c' }} />,  title: 'Instant Visibility',       desc: 'Jobs go live immediately and appear on the homepage worldwide feed.' },
                { icon: <Users className="h-5 w-5" style={{ color: '#fb923c' }} />, title: 'AI Candidate Matching',    desc: "NVIDIA NIM AI scores every seeker's profile against your job requirements." },
                { icon: <Timer className="h-5 w-5" style={{ color: '#fb923c' }} />, title: 'Manage & Track',           desc: 'Review applicants, update status, and close roles — all from one dashboard.' },
              ].map(item => (
                <div key={item.title} className="flex gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.3)' }}>
                    {item.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs mt-0.5 text-pretty" style={{ color: 'rgba(255,255,255,0.45)' }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* AI Feature Banner */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 pb-12">
        <div className="rounded-2xl p-8 md:p-10"
          style={{ background: 'linear-gradient(135deg,#4f46e5 0%,#7c3aed 50%,#6d28d9 100%)', border: '1px solid rgba(167,139,250,0.3)' }}>
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full"
              style={{ background: 'rgba(255,255,255,0.15)' }}>
              <Bot className="h-8 w-8 text-white" />
            </div>
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-xl md:text-2xl font-extrabold text-white text-balance mb-2">Meet Your AI Career Coach</h2>
              <p className="text-pretty text-sm md:text-base" style={{ color: 'rgba(255,255,255,0.75)' }}>
                Get personalized career advice, resume feedback, interview tips, and job search strategies powered by AI.
              </p>
              <ul className="mt-3 flex flex-wrap justify-center md:justify-start gap-x-4 gap-y-1 text-sm" style={{ color: 'rgba(255,255,255,0.75)' }}>
                {['Resume optimization','Interview prep','Career path planning','Salary insights'].map(item => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle className="h-3.5 w-3.5 shrink-0" style={{ color: '#4ade80' }} /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/chatbot" className="shrink-0">
              <button type="button" className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)' }}>
                <Bot className="h-4 w-4" /> Try AI Chat
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Job Alert Subscription */}
      <LazySection minHeight={180} rootMargin="100px" fallback={<JobAlertSkeleton />}>
        <JobAlertSubscription />
      </LazySection>

      {/* Site Reviews — infinite scroll marquee */}
      <LazySection minHeight={200} rootMargin="100px" fallback={<SiteReviewsSkeleton />}>
        <SiteReviews />
      </LazySection>

      {/* CTA */}
      <section className="py-12" style={{ background: '#0d0820', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <div className="mx-auto max-w-3xl px-4 md:px-6 text-center">
          <h2 className="text-xl md:text-2xl font-extrabold mb-3 text-white text-balance">Ready to Take the Next Step?</h2>
          <p className="mb-6 text-pretty" style={{ color: 'rgba(255,255,255,0.45)' }}>Join thousands of professionals who found their dream job through 360JobAI.</p>
          <div className="flex flex-col md:flex-row gap-3 justify-center">
            <Link to="/register" onClick={() => trackRegisterClick('home_cta_seeker')}>
              <button type="button" className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }}>
                <Users className="h-4 w-4" /> Join as Job Seeker
              </button>
            </Link>
            <Link to="/register" onClick={() => trackRegisterClick('home_cta_employer')}>
              <button type="button" className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
                <BriefcaseBusiness className="h-4 w-4" /> Post a Job
              </button>
            </Link>
          </div>
          <p className="mt-6 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
            Have questions?{' '}
            <Link to="/faq" className="hover:underline font-medium" style={{ color: '#a78bfa' }}>Visit our FAQ →</Link>
          </p>
        </div>
      </section>
    </MainLayout>
  );
}

