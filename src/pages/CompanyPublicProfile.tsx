import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import PageMeta from '@/components/common/PageMeta';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Building2, MapPin, Globe, Users, Star, Calendar, Briefcase,
  CheckCircle, Plus, ChevronRight, BadgeCheck, ArrowLeft,
  Filter, Search, UserPlus, ExternalLink, MoreHorizontal,
  Clock,
} from 'lucide-react';
import { DUMMY_COMPANY_PROFILES, DUMMY_JOBS } from '@/lib/dummyData';
import LazyImage from '@/components/ui/LazyImage';

interface Review {
  id: string;
  rating: number;
  pros: string | null;
  cons: string | null;
  advice: string | null;
  is_anonymous: boolean;
  created_at: string;
  profiles?: { full_name: string | null } | null;
}

interface CompanyData {
  id: string;
  slug: string;
  banner_url: string | null;
  logo_url: string | null;
  tagline: string | null;
  description: string | null;
  culture_highlights: string | null;
  perks: string[] | null;
  gallery_urls: string[] | null;
  industry: string | null;
  website: string | null;
  location: string | null;
  employee_count: number | null;
  founded_year: number | null;
  employer_id: string;
  profiles: { company_name: string | null } | null;
}

type TabId = 'about' | 'jobs' | 'reviews';

function StarRating({ rating, interactive = false, onChange }: {
  rating: number; interactive?: boolean; onChange?: (r: number) => void;
}) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`h-4 w-4 transition-colors ${s <= (interactive ? (hovered || rating) : Math.round(rating)) ? 'fill-yellow-400 text-yellow-400' : 'text-white/20'} ${interactive ? 'cursor-pointer' : ''}`}
          onMouseEnter={() => interactive && setHovered(s)}
          onMouseLeave={() => interactive && setHovered(0)}
          onClick={() => interactive && onChange?.(s)}
        />
      ))}
    </div>
  );
}

function formatSalary(n: number | null) {
  if (!n) return null;
  if (n >= 10000000) return '₹' + (n / 10000000).toFixed(0) + ' Cr';
  if (n >= 100000) return '₹' + (n / 100000).toFixed(0) + ' L';
  return '₹' + n.toLocaleString('en-IN');
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days < 7) return 'This Week';
  if (days < 30) return 'This Month';
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export default function CompanyPublicProfile() {
  const { slug } = useParams<{ slug: string }>();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [openJobs, setOpenJobs] = useState<{ id: string; slug: string | null; title: string; location: string | null; salary_min: number | null; salary_max: number | null; employment_type: string | null; category: string | null; experience_level: string | null; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('about');
  const [jobSearch, setJobSearch] = useState('');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 0, pros: '', cons: '', advice: '' });
  const [submitting, setSubmitting] = useState(false);
  const [following, setFollowing] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let ignore = false;
    (async () => {
      const [cpRes] = await Promise.all([
        supabase.from('company_profiles').select('*, profiles!employer_id(company_name)').eq('slug', slug).single(),
      ]);

      if (!ignore && cpRes.data) {
        setCompany(cpRes.data as unknown as CompanyData);
        const [revRes, jobsRes] = await Promise.all([
          supabase.from('company_reviews').select('id, rating, pros, cons, advice, is_anonymous, created_at').eq('company_profile_id', cpRes.data.id).order('created_at', { ascending: false }),
          supabase.from('jobs').select('id, slug, title, location, salary_min, salary_max, employment_type, category, experience_level, created_at').eq('employer_id', cpRes.data.employer_id).eq('status', 'active').limit(20),
        ]);
        if (revRes.data) setReviews(revRes.data as Review[]);
        if (jobsRes.data) setOpenJobs(jobsRes.data as typeof openJobs);
      } else if (!ignore && DUMMY_COMPANY_PROFILES[slug as string]) {
        setCompany(DUMMY_COMPANY_PROFILES[slug as string]);
        setOpenJobs(DUMMY_JOBS.slice(0, 5).map(j => ({ ...j, salary_max: null, employment_type: 'Full-time', category: 'Engineering', experience_level: 'Mid', created_at: new Date().toISOString() })));
        setReviews([{ id: 'rev-1', rating: 5, pros: 'Great work-life balance and amazing colleagues.', cons: 'Can be fast-paced at times.', advice: 'Keep up the good work.', is_anonymous: false, created_at: new Date().toISOString(), profiles: { full_name: 'Former Employee' } }]);
      }
      if (!ignore) setLoading(false);
    })();
    return () => { ignore = true; };
  }, [slug]);

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const handleSubmitReview = async () => {
    if (!company || !user || reviewForm.rating === 0) { toast.error('Please select a star rating'); return; }
    setSubmitting(true);
    const { error } = await supabase.from('company_reviews').upsert({
      company_profile_id: company.id, reviewer_id: user.id,
      rating: reviewForm.rating, pros: reviewForm.pros || null, cons: reviewForm.cons || null,
      advice: reviewForm.advice || null, is_anonymous: true,
    }, { onConflict: 'company_profile_id,reviewer_id' });
    setSubmitting(false);
    if (error) { toast.error('Failed to submit review'); return; }
    toast.success('Review submitted!');
    setReviewOpen(false);
    setReviewForm({ rating: 0, pros: '', cons: '', advice: '' });
    const revRes = await supabase.from('company_reviews').select('id, rating, pros, cons, advice, is_anonymous, created_at').eq('company_profile_id', company.id).order('created_at', { ascending: false });
    if (revRes.data) setReviews(revRes.data as Review[]);
  };

  const filteredJobs = openJobs.filter(j =>
    !jobSearch || j.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
    (j.location ?? '').toLowerCase().includes(jobSearch.toLowerCase()) ||
    (j.category ?? '').toLowerCase().includes(jobSearch.toLowerCase())
  );

  const TABS: { id: TabId; label: string; count?: number }[] = [
    { id: 'about', label: 'About' },
    { id: 'jobs', label: 'Open Positions', count: openJobs.length },
    { id: 'reviews', label: 'Reviews', count: reviews.length },
  ];

  if (loading) return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(175deg, hsl(255 30% 4%), hsl(265 35% 7%))' }}>
      <Skeleton className="h-44 w-full bg-white/5" />
      <div className="mx-auto max-w-2xl px-4 py-6 space-y-4">
        <Skeleton className="h-16 w-16 rounded-2xl bg-white/5" />
        <Skeleton className="h-7 w-40 bg-white/5" />
        <Skeleton className="h-24 w-full bg-white/5" />
      </div>
    </div>
  );

  if (!company) return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-3" style={{ background: 'hsl(255 30% 4%)' }}>
      <Building2 className="h-12 w-12 text-white/20" />
      <p className="font-semibold text-white/50">Company not found</p>
      <Link to="/companies"><Button variant="outline" size="sm">Browse Companies</Button></Link>
    </div>
  );

  const companyName = company.profiles?.company_name ?? 'Company';
  const initial = companyName.charAt(0).toUpperCase();

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden"
      style={{ background: 'linear-gradient(175deg, hsl(255 30% 4%) 0%, hsl(265 35% 7%) 60%, hsl(268 45% 10%) 100%)' }}
    >
      <PageMeta
        title={`${companyName} | 360JobAI`}
        description={company.tagline ?? `Explore ${companyName}'s profile, open jobs, reviews, and culture on 360JobAI.`}
        keywords={`${companyName}, company profile, jobs at ${companyName}, employer reviews India`}
      />

      {/* Fixed ambient orb */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute rounded-full" style={{ width: 600, height: 600, top: -150, left: '50%', transform: 'translateX(-50%)', background: 'radial-gradient(circle, hsl(270 80% 55% / 0.08), transparent 65%)', filter: 'blur(70px)' }} />
      </div>

      <div className="relative z-10 mx-auto max-w-2xl flex flex-col">

        {/* ── Banner ───────────────────────────────────────────────────────── */}
        <div className="relative h-44 w-full overflow-hidden" style={{ background: 'linear-gradient(135deg, hsl(265 45% 14%), hsl(270 60% 20%))' }}>
          {company.banner_url && (
            <LazyImage src={company.banner_url} alt="" className="w-full h-full object-cover opacity-70" />
          )}
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 40%, hsl(255 30% 4%) 100%)' }} />
          {/* Back button */}
          <button
            onClick={() => navigate(-1)}
            className="absolute top-4 left-4 flex h-9 w-9 items-center justify-center rounded-full transition-colors"
            style={{ background: 'hsl(0 0% 0% / 0.45)', border: '1px solid hsl(0 0% 100% / 0.15)' }}
          >
            <ArrowLeft className="h-4 w-4 text-white" />
          </button>
        </div>

        {/* ── Profile header ────────────────────────────────────────────────── */}
        <div className="px-4 -mt-8 flex flex-col gap-4">
          {/* Logo */}
          <div
            className="h-20 w-20 rounded-2xl flex items-center justify-center overflow-hidden font-extrabold text-2xl text-white shadow-2xl"
            style={{
              background: company.logo_url ? 'hsl(265 25% 9%)' : 'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
              border: '3px solid hsl(255 30% 5%)',
              boxShadow: '0 8px 32px hsl(0 0% 0% / 0.6)',
            }}
          >
            {company.logo_url
              ? <LazyImage src={company.logo_url} alt={companyName} className="w-full h-full object-contain p-1.5" />
              : initial}
          </div>

          {/* Name + tagline + actions */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold text-white leading-tight">{companyName}</h1>
              <BadgeCheck className="h-5 w-5 text-purple-400 shrink-0" />
            </div>
            {company.tagline && <p className="text-sm text-white/55 text-pretty">{company.tagline}</p>}
            {company.website && (
              <a
                href={company.website} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-white/45 hover:text-purple-300 transition-colors w-fit mt-0.5"
              >
                <Globe className="h-3.5 w-3.5" />
                Visit Website
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Follow button */}
          <button
            onClick={() => { setFollowing(f => !f); following ? toast.info('Unfollowed') : toast.success('Following!'); }}
            className="flex items-center justify-center gap-2 w-full h-11 rounded-xl font-bold text-sm text-white transition-all duration-200 active:scale-[0.98]"
            style={following ? {
              background: 'hsl(270 80% 55% / 0.15)',
              border: '1px solid hsl(270 80% 60% / 0.5)',
              color: 'hsl(270 80% 75%)',
            } : {
              background: 'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
              boxShadow: '0 4px 16px hsl(270 80% 55% / 0.35)',
            }}
          >
            {following
              ? <><CheckCircle className="h-4 w-4" /> Following</>
              : <><UserPlus className="h-4 w-4" /> Follow</>}
          </button>

          {/* Stats grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: <Briefcase className="h-4 w-4 text-purple-400" />, label: 'Open Roles', value: openJobs.length.toString() },
              { icon: <Users className="h-4 w-4 text-purple-400" />, label: 'Employees', value: company.employee_count ? (company.employee_count >= 1000 ? (company.employee_count / 1000).toFixed(0) + 'K+' : company.employee_count.toString()) : 'N/A' },
              { icon: <Calendar className="h-4 w-4 text-purple-400" />, label: 'Founded', value: company.founded_year?.toString() ?? 'N/A' },
              { icon: <MapPin className="h-4 w-4 text-purple-400" />, label: 'Headquarters', value: company.location ?? 'N/A' },
            ].map((stat, i) => (
              <div
                key={i}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5"
                style={{ background: 'hsl(0 0% 100% / 0.04)', border: '1px solid hsl(270 50% 25% / 0.35)' }}
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ background: 'hsl(270 80% 55% / 0.14)' }}>
                  {stat.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-white/40">{stat.label}</p>
                  <p className="text-sm font-bold text-white leading-tight truncate">{stat.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Tabs ─────────────────────────────────────────────────────────── */}
        <div
          className="flex gap-0 mt-5 mx-4 rounded-xl p-1"
          style={{ background: 'hsl(0 0% 100% / 0.04)', border: '1px solid hsl(270 50% 25% / 0.30)' }}
        >
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg text-xs font-semibold transition-all duration-200"
              style={activeTab === tab.id ? {
                background: 'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))',
                color: 'white',
                boxShadow: '0 2px 12px hsl(270 80% 55% / 0.35)',
              } : { color: 'hsl(0 0% 100% / 0.45)' }}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span
                  className="flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-extrabold"
                  style={activeTab === tab.id
                    ? { background: 'hsl(0 0% 100% / 0.25)', color: 'white' }
                    : { background: 'hsl(270 80% 55% / 0.25)', color: 'hsl(270 80% 80%)' }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Tab content ──────────────────────────────────────────────────── */}
        <div className="px-4 py-5 flex flex-col gap-5">
          <AnimatePresence mode="wait">
            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <motion.div key="about" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="flex flex-col gap-5">
                {company.description && (
                  <div className="flex flex-col gap-2">
                    <h2 className="text-base font-bold text-white">About {companyName}</h2>
                    <div className="w-8 h-0.5 rounded-full" style={{ background: 'linear-gradient(90deg, hsl(270 80% 60%), hsl(285 85% 70%))' }} />
                    <p className="text-sm text-white/55 leading-relaxed text-pretty">{company.description}</p>
                  </div>
                )}
                {/* Tags */}
                {company.perks && company.perks.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {company.perks.map(p => (
                      <div
                        key={p}
                        className="flex items-center gap-1.5 rounded-full px-3 py-1.5"
                        style={{ background: 'hsl(0 0% 100% / 0.05)', border: '1px solid hsl(270 50% 25% / 0.40)' }}
                      >
                        <CheckCircle className="h-3 w-3 text-purple-400 shrink-0" />
                        <span className="text-xs text-white/65">{p}</span>
                      </div>
                    ))}
                  </div>
                )}
                {/* Culture */}
                {company.culture_highlights && (
                  <div className="rounded-2xl p-4 flex flex-col gap-2" style={{ background: 'hsl(0 0% 100% / 0.03)', border: '1px solid hsl(270 50% 25% / 0.30)' }}>
                    <h3 className="text-sm font-bold text-white">Culture &amp; Values</h3>
                    <p className="text-xs text-white/50 leading-relaxed text-pretty">{company.culture_highlights}</p>
                  </div>
                )}
                {/* Gallery */}
                {company.gallery_urls && company.gallery_urls.length > 0 && (
                  <div className="grid grid-cols-2 gap-1.5">
                    {company.gallery_urls.slice(0, 4).map((url, i) => (
                      <div key={i} className="aspect-square rounded-xl overflow-hidden bg-white/5">
                        <LazyImage src={url} alt={`${companyName} photo ${i + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* JOBS TAB */}
            {activeTab === 'jobs' && (
              <motion.div key="jobs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="flex flex-col gap-4">
                {/* Search + filter row */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/30" />
                    <Input
                      placeholder="Search jobs, roles or keywords…"
                      value={jobSearch}
                      onChange={e => setJobSearch(e.target.value)}
                      className="pl-9 h-10 rounded-xl text-sm text-white placeholder:text-white/30"
                      style={{ background: 'hsl(0 0% 100% / 0.05)', border: '1px solid hsl(270 50% 25% / 0.40)' }}
                    />
                  </div>
                  <button
                    className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0"
                    style={{ background: 'hsl(0 0% 100% / 0.05)', border: '1px solid hsl(270 50% 25% / 0.40)' }}
                  >
                    <Filter className="h-4 w-4 text-purple-300" />
                  </button>
                </div>

                {/* Job cards */}
                {filteredJobs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-white/30">
                    <Briefcase className="h-10 w-10" />
                    <p className="text-sm text-white/45">No open positions right now</p>
                  </div>
                ) : filteredJobs.map((j, i) => (
                  <motion.div
                    key={j.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <Link to={`/jobs/${j.slug || j.id}`} className="group block">
                      <div
                        className="rounded-2xl p-4 flex flex-col gap-3 transition-all duration-200 group-hover:-translate-y-0.5"
                        style={{
                          background: 'linear-gradient(160deg, hsl(260 22% 7%), hsl(265 28% 11%))',
                          border: '1px solid hsl(270 50% 25% / 0.40)',
                          boxShadow: '0 4px 20px hsl(0 0% 0% / 0.40)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          {/* Job icon */}
                          <div className="flex items-start gap-3">
                            <div className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl" style={{ background: 'hsl(270 80% 55% / 0.15)', border: '1px solid hsl(270 80% 60% / 0.30)' }}>
                              <Briefcase className="h-4 w-4 text-purple-400" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="text-sm font-bold text-white leading-tight">{j.title}</h3>
                                {i === 0 && (
                                  <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wide">New</span>
                                )}
                              </div>
                              {j.location && (
                                <p className="text-xs text-white/45 flex items-center gap-1 mt-0.5">
                                  <MapPin className="h-3 w-3 shrink-0" />{j.location}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button className="flex h-7 w-7 items-center justify-center rounded-full" style={{ background: 'hsl(0 0% 100% / 0.06)' }}>
                              <MoreHorizontal className="h-3.5 w-3.5 text-white/40" />
                            </button>
                            <ChevronRight className="h-4 w-4 text-white/30 group-hover:text-purple-400 transition-colors" />
                          </div>
                        </div>

                        {/* Salary */}
                        {j.salary_min && (
                          <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                            <span className="text-white/50 text-xs">💰</span>
                            {formatSalary(j.salary_min)}{j.salary_max ? ` – ${formatSalary(j.salary_max)}` : ''}
                          </div>
                        )}

                        {/* Tags row */}
                        <div className="flex flex-wrap gap-1.5">
                          {j.category && (
                            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white/60" style={{ background: 'hsl(0 0% 100% / 0.07)', border: '1px solid hsl(0 0% 100% / 0.10)' }}>{j.category}</span>
                          )}
                          {j.experience_level && (
                            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold text-white/60" style={{ background: 'hsl(0 0% 100% / 0.07)', border: '1px solid hsl(0 0% 100% / 0.10)' }}>{j.experience_level}</span>
                          )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between text-[11px] text-white/35">
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(j.created_at)}</span>
                          {j.employment_type && (
                            <span className="flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-purple-400" />
                              {j.employment_type}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}

                {/* Talent network CTA */}
                <div
                  className="rounded-2xl p-5 flex flex-col gap-4"
                  style={{ background: 'linear-gradient(160deg, hsl(260 40% 10%), hsl(268 50% 16%))', border: '1px solid hsl(270 60% 30% / 0.45)' }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: 'hsl(270 80% 55% / 0.18)', border: '1px solid hsl(270 80% 60% / 0.35)' }}>
                      <Briefcase className="h-5 w-5 text-purple-300" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Don't see the right role?</p>
                      <p className="text-xs text-white/50 mt-0.5">Join our talent network and get notified about new openings.</p>
                    </div>
                  </div>
                  <button
                    className="w-full flex items-center justify-center gap-2 h-11 rounded-xl font-bold text-sm text-white transition-all active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, hsl(270 80% 55%), hsl(285 85% 65%))', boxShadow: '0 4px 16px hsl(270 80% 55% / 0.35)' }}
                    onClick={() => toast.success('Added to talent network!')}
                  >
                    Join Talent Network
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }} className="flex flex-col gap-4">
                {/* Rating summary */}
                {reviews.length > 0 && (
                  <div className="flex items-center gap-4 rounded-2xl p-4" style={{ background: 'hsl(0 0% 100% / 0.04)', border: '1px solid hsl(270 50% 25% / 0.30)' }}>
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <span className="text-4xl font-extrabold text-white">{avgRating.toFixed(1)}</span>
                      <StarRating rating={avgRating} />
                      <span className="text-[10px] text-white/35">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                      {[5, 4, 3, 2, 1].map(s => {
                        const count = reviews.filter(r => Math.round(r.rating) === s).length;
                        const pct = reviews.length ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={s} className="flex items-center gap-2">
                            <span className="text-[10px] text-white/40 w-2 shrink-0">{s}</span>
                            <div className="flex-1 h-1.5 rounded-full bg-white/8 overflow-hidden">
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, hsl(270 80% 60%), hsl(285 85% 70%))' }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Write review button */}
                {user && profile?.role === 'job_seeker' && (
                  <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
                    <DialogTrigger asChild>
                      <button
                        className="flex items-center justify-center gap-2 w-full h-10 rounded-xl text-sm font-semibold text-purple-300 transition-all"
                        style={{ background: 'hsl(270 80% 55% / 0.12)', border: '1px solid hsl(270 80% 60% / 0.35)' }}
                      >
                        <Plus className="h-4 w-4" /> Write a Review
                      </button>
                    </DialogTrigger>
                    <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                      <DialogHeader><DialogTitle>Write a Review</DialogTitle></DialogHeader>
                      <div className="space-y-4 pt-2">
                        <div className="space-y-1.5"><Label>Overall Rating *</Label><StarRating rating={reviewForm.rating} interactive onChange={r => setReviewForm(f => ({ ...f, rating: r }))} /></div>
                        <div className="space-y-1.5"><Label>Pros</Label><Textarea placeholder="What's great about working here?" value={reviewForm.pros} onChange={e => setReviewForm(f => ({ ...f, pros: e.target.value }))} rows={2} /></div>
                        <div className="space-y-1.5"><Label>Cons</Label><Textarea placeholder="What could be improved?" value={reviewForm.cons} onChange={e => setReviewForm(f => ({ ...f, cons: e.target.value }))} rows={2} /></div>
                        <div className="space-y-1.5"><Label>Advice to Management</Label><Textarea placeholder="Any advice for leadership?" value={reviewForm.advice} onChange={e => setReviewForm(f => ({ ...f, advice: e.target.value }))} rows={2} /></div>
                        <p className="text-xs text-muted-foreground">Review will be posted anonymously.</p>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button>
                          <Button onClick={handleSubmitReview} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Review'}</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}

                {/* Review list */}
                {reviews.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-white/30">
                    <Star className="h-10 w-10" />
                    <p className="text-sm text-white/45">No reviews yet. Be the first!</p>
                  </div>
                ) : reviews.map(r => (
                  <div
                    key={r.id}
                    className="rounded-2xl p-4 flex flex-col gap-2.5"
                    style={{ background: 'hsl(0 0% 100% / 0.03)', border: '1px solid hsl(270 50% 25% / 0.30)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StarRating rating={r.rating} />
                      <span className="text-[10px] text-white/30">Anonymous · {new Date(r.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</span>
                    </div>
                    {r.pros && <p className="text-xs text-green-400/80"><span className="font-semibold">Pros:</span> {r.pros}</p>}
                    {r.cons && <p className="text-xs text-red-400/70"><span className="font-semibold">Cons:</span> {r.cons}</p>}
                    {r.advice && <p className="text-xs text-white/40"><span className="font-semibold">Advice:</span> {r.advice}</p>}
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
