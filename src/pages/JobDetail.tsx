import React, { useEffect, useState } from 'react';
import { useVitalsPage } from '@/hooks/useVitalsPage';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, IndianRupee, Calendar, BriefcaseBusiness, ArrowLeft, Globe, Building2, Sparkles, Zap } from 'lucide-react';
import { getJobById, applyToJob, checkAlreadyApplied, getMyResume, getSavedJobIds, trackReferralClick, recordJobView } from '@/lib/api';
import { trackJobApply, trackViewJob } from '@/lib/gtag';
import BookmarkButton from '@/components/BookmarkButton';
import CoverLetterDialog from '@/components/CoverLetterDialog';
import type { Job, Resume } from '@/types/types';
import { EXPERIENCE_LEVELS, type ExperienceLevel } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import PageMeta from '@/components/common/PageMeta';
import AIMatchWidget from '@/components/AIMatchWidget';
import SubscriptionPaywall from '@/components/SubscriptionPaywall';
import { useSubscription } from '@/hooks/useSubscription';
import { useCurrency } from '@/contexts/CurrencyContext';
import { buildJobPostingJsonLd, buildBreadcrumbJsonLd } from '@/lib/seo';

function useFormatJobSalary() {
  const { formatAmount } = useCurrency();
  return (min: number | null, max: number | null, jobLocation?: string | null): string => {
    if (!min && !max) return 'Not specified';
    // Detect if job salary is in INR (Indian location) or USD (international)
    const isIndia = jobLocation
      ? /india|mumbai|delhi|bangalore|hyderabad|chennai|pune|kolkata|noida|gurugram|bengaluru/i.test(jobLocation)
      : false;
    const fromCurrency = isIndia ? 'INR' : 'USD';
    const fmt = (n: number) => formatAmount(n, fromCurrency);
    if (min && max) return `${fmt(min)} – ${fmt(max)} / yr`;
    if (min) return `${fmt(min)}+ / yr`;
    return `up to ${fmt(max!)} / yr`;
  };
}

export default function JobDetailPage() {
  useVitalsPage('job-detail');
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const subStatus = useSubscription();
  const formatJobSalary = useFormatJobSalary();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [quickApplying, setQuickApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resume, setResume] = useState<Resume | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [coverLetterOpen, setCoverLetterOpen] = useState(false);

  // Track referral click when visiting via ?ref=CODE
  useEffect(() => {
    const ref = searchParams.get('ref');
    if (!ref || !id) return;
    // Store for conversion tracking on signup
    localStorage.setItem('referral_code', ref);
    if (id) localStorage.setItem('referral_job_id', id);
    trackReferralClick(ref, id).catch(() => {/* non-blocking */});
  }, [id, searchParams]);

  useEffect(() => {
    if (!id) return;
    // Record a view (non-blocking, upsert deduplicates per user)
    recordJobView(id).catch(() => {});
    Promise.all([
      getJobById(id),
      user && profile?.role === 'job_seeker' ? checkAlreadyApplied(id, user.id) : Promise.resolve(false),
      user && profile?.role === 'job_seeker' ? getMyResume(user.id) : Promise.resolve(null),
      user && profile?.role === 'job_seeker' ? getSavedJobIds(user.id) : Promise.resolve(new Set<string>()),
    ]).then(([j, alreadyApplied, r, savedSet]) => {
      setJob(j);
      setApplied(alreadyApplied);
      setResume(r);
      if (j) {
        setIsSaved((savedSet as Set<string>).has(j.id));
        trackViewJob(j.id, j.title);
      }
    }).finally(() => setLoading(false));
  }, [id, user, profile]);

  const handleApply = async () => {
    if (!user) { navigate('/login'); return; }
    if (subStatus.loading) {
      return;
    } else {
      if (profile?.role === 'job_seeker' && !subStatus.sub) {
        toast.error('Only subscription paid member can apply for jobs.');
        navigate('/pricing');
        return;
      }
    }
    setApplying(true);
    try {
      await applyToJob(id!, resume?.id ?? null, coverLetter, user.id);
      trackJobApply(id!, job?.title);
      setApplied(true);
      setDialogOpen(false);
      toast.success('Application submitted successfully!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to apply';
      toast.error(msg.includes('unique') ? 'You already applied to this job' : msg);
    } finally {
      setApplying(false);
    }
  };

  const handleQuickApply = async () => {
    if (!user) { navigate('/login'); return; }
    if (subStatus.loading) {
      return;
    } else {
      if (profile?.role === 'job_seeker' && !subStatus.sub) {
        toast.error('Only subscription paid member can apply for jobs.');
        navigate('/pricing');
        return;
      }
    }
    setQuickApplying(true);
    try {
      await applyToJob(id!, resume?.id ?? null, '', user.id);
      trackJobApply(id!, job?.title);
      setApplied(true);
      toast.success('Quick apply successful!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to apply';
      toast.error(msg.includes('unique') ? 'You already applied to this job' : msg);
    } finally {
      setQuickApplying(false);
    }
  };

  if (loading) return (
    <MainLayout>
      <div className="mx-auto max-w-4xl px-4 md:px-6 py-8 space-y-4">
        <Skeleton className="h-8 w-48 bg-muted" />
        <Skeleton className="h-64 bg-muted" />
      </div>
    </MainLayout>
  );

  if (!job) return (
    <MainLayout>
      <div className="mx-auto max-w-4xl px-4 md:px-6 py-8 text-center">
        <h2 className="text-xl font-semibold mb-2">Job not found</h2>
        <Link to="/jobs"><Button variant="outline">Browse Jobs</Button></Link>
      </div>
    </MainLayout>
  );

  const company = job.profiles;
  const isOwner = user?.id === job.employer_id;

  const DARK = {
    card:   'rgba(255,255,255,0.04)',
    border: 'rgba(255,255,255,0.08)',
    deep:   'rgba(13,8,32,0.85)',
  };

  return (
    <MainLayout>
      <PageMeta
        title={job ? `${job.title} at ${job.profiles?.company_name ?? 'Company'} | 360JobAI` : 'Job Details | 360JobAI'}
        description={job ? `Apply for ${job.title} at ${job.profiles?.company_name ?? 'Company'} in ${job.location}. ${job.description?.slice(0, 120) ?? ''}` : 'View job details and apply on 360JobAI.'}
        keywords={job ? `${job.title}, ${job.profiles?.company_name ?? ''}, jobs in ${job.location}, ${job.category} jobs India, ${job.experience_level} jobs, apply jobs India, 360JobAI` : undefined}
        url={`https://360jobai.com/jobs/${job?.slug || job?.id || ''}`}
        jsonLd={[
          buildJobPostingJsonLd(job),
          buildBreadcrumbJsonLd([
            { name: 'Home', url: 'https://360jobai.com' },
            { name: 'Jobs', url: 'https://360jobai.com/jobs' },
            { name: job.title },
          ]),
        ]}
      />

      {/* Add bottom padding for sticky bar + BottomNav on mobile */}
      <div className="mx-auto max-w-2xl px-4 md:px-6 py-6 pb-36 md:pb-20 space-y-4">
        {/* Back nav */}
        <button className="flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{ color: 'rgba(255,255,255,0.5)' }}
          onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {/* ── Job header card ── */}
        <div className="rounded-2xl p-5 space-y-4"
          style={{ background: DARK.card, border: `1px solid ${DARK.border}` }}>
          <div className="flex items-start gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl font-bold text-xl"
              style={{ background: 'rgba(124,58,237,0.2)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
              {company?.avatar_url
                ? <img src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" />
                : (company?.company_name || 'C')[0].toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-black text-white text-balance">{job.title}</h1>
              <Link to={`/company/${job.employer_id}`}
                className="text-sm mt-0.5 inline-flex items-center gap-1 hover:underline"
                style={{ color: 'rgba(255,255,255,0.5)' }}>
                {company?.company_name || 'Company'}
                {company && <span className="text-primary">✓</span>}
              </Link>
            </div>
            {profile?.role !== 'employer' && (
              <BookmarkButton jobId={job.id} initialSaved={isSaved} size="default" onToggle={setIsSaved} />
            )}
          </div>

          {/* Location / salary / date row */}
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{job.location}</span>
            <span className="flex items-center gap-1.5"><IndianRupee className="h-4 w-4" />{formatJobSalary(job.salary_min, job.salary_max, job.location)}</span>
            <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{new Date(job.created_at).toLocaleDateString()}</span>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold"
              style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
              {job.category}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.1)' }}>
              {job.experience_level}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
              style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.65)', border: '1px solid rgba(255,255,255,0.1)' }}>
              {EXPERIENCE_LEVELS[job.experience_level as ExperienceLevel]}
            </span>
            {job.job_type && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold capitalize"
                style={{ background: job.job_type === 'contract' ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.06)', color: job.job_type === 'contract' ? '#f59e0b' : 'rgba(255,255,255,0.65)', border: job.job_type === 'contract' ? '1px solid rgba(245,158,11,0.25)' : '1px solid rgba(255,255,255,0.1)' }}>
                {job.job_type.replace('-', ' ')}
              </span>
            )}
            {job.status === 'active' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold"
                style={{ background: 'rgba(52,211,153,0.1)', color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />Active
              </span>
            )}
          </div>
        </div>

        {/* ── Job Description ── */}
        <div className="rounded-2xl p-5 space-y-3"
          style={{ background: DARK.card, border: `1px solid ${DARK.border}` }}>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="w-1 h-4 rounded-full shrink-0" style={{ background: '#7c3aed' }} />
            Job Description
          </h2>
          <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'rgba(255,255,255,0.6)' }}>{job.description}</p>
        </div>

        {/* ── Requirements ── */}
        {job.requirements && (
          <div className="rounded-2xl p-5 space-y-3"
            style={{ background: DARK.card, border: `1px solid ${DARK.border}` }}>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-1 h-4 rounded-full shrink-0" style={{ background: '#a78bfa' }} />
              Requirements
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'rgba(255,255,255,0.6)' }}>{job.requirements}</p>
          </div>
        )}

        {/* ── AI Match Score ── */}
        {job && profile?.role === 'job_seeker' && (
          <AIMatchWidget job={job} />
        )}

        {/* ── Job Details grid ── */}
        <div className="rounded-2xl p-5 space-y-4"
          style={{ background: DARK.card, border: `1px solid ${DARK.border}` }}>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <BriefcaseBusiness className="h-4 w-4" style={{ color: '#a78bfa' }} />
            Job Details
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { icon: <Calendar className="h-4 w-4" />, label: 'Posted On', value: new Date(job.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '/') },
              { icon: <BriefcaseBusiness className="h-4 w-4" />, label: 'Job Type', value: (job.job_type ?? 'Full-time').replace('-', ' '), capitalize: true },
              { icon: <Globe className="h-4 w-4" />, label: 'Department', value: job.category ?? 'Engineering' },
              { icon: <Building2 className="h-4 w-4" />, label: 'Vacancies', value: '2' },
            ].map(item => (
              <div key={item.label} className="rounded-xl p-3 space-y-1 text-center"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="flex items-center justify-center gap-1.5 text-xs mb-1.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  <span style={{ color: 'rgba(167,139,250,0.6)' }}>{item.icon}</span>{item.label}
                </div>
                <p className={`text-sm font-bold text-white truncate ${item.capitalize ? 'capitalize' : ''}`}>{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Company card ── */}
        {company && (
          <div className="rounded-2xl p-5 space-y-3"
            style={{ background: DARK.card, border: `1px solid ${DARK.border}` }}>
            <h2 className="text-sm font-bold text-white">About the Company</h2>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl font-bold text-sm"
                style={{ background: 'rgba(124,58,237,0.2)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.2)' }}>
                {company.avatar_url
                  ? <img src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" />
                  : (company.company_name || 'C')[0].toUpperCase()}
              </div>
              <Link to={`/company/${job.employer_id}`} className="font-medium text-white hover:underline transition-colors">
                {company.company_name}
              </Link>
            </div>
            {company.location && (
              <p className="flex items-center gap-1.5 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
                <Building2 className="h-3.5 w-3.5" />{company.location}
              </p>
            )}
            {(company as typeof company & { company_description?: string }).company_description && (
              <p className="text-xs leading-relaxed text-pretty" style={{ color: 'rgba(255,255,255,0.45)' }}>
                {(company as typeof company & { company_description?: string }).company_description}
              </p>
            )}
            <Link to={`/company/${job.employer_id}`}>
              <button className="w-full py-2 rounded-xl text-xs font-semibold transition-colors"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)' }}>
                <Building2 className="h-3.5 w-3.5 inline mr-1.5" /> View Company Profile
              </button>
            </Link>
          </div>
        )}
      </div>

      {/* ── Sticky bottom bar: Share Job + Apply Now ── */}
      {/* bottom-16 = 4rem sits above BottomNav (h-16) on mobile; bottom-0 on md+ */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 z-40 px-4 py-3"
        style={{ background: 'rgba(13,8,32,0.95)', borderTop: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)' }}>
        <div className="mx-auto max-w-2xl flex gap-3">
          {isOwner ? (
            <Link to="/employer/jobs" className="flex-1">
              <button className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)' }}>
                <BriefcaseBusiness className="h-4 w-4" /> Manage This Job
              </button>
            </Link>
          ) : applied ? (
            <Link to="/applications" className="flex-1">
              <button className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', color: '#34d399' }}>
                ✓ Application Submitted — View
              </button>
            </Link>
          ) : (
            <>
              {/* Share Job */}
              <button
                className="flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl text-sm font-bold transition-colors"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.8)', flex: '0 0 auto' }}
                onClick={() => { navigator.share?.({ title: job.title, url: window.location.href }).catch(() => {}); }}>
                <Globe className="h-4 w-4" /> Share Job
              </button>

              {/* Apply Now */}
              {!user ? (
                <Link to="/login" className="flex-1">
                  <button className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-white"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                    <Zap className="h-4 w-4" /> Apply Now
                  </button>
                </Link>
              ) : user && profile?.role === 'job_seeker' && !subStatus.loading && !subStatus.sub ? (
                <Link to="/pricing" className="flex-1">
                  <button className="w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-white"
                    style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                    Subscribe to Apply
                  </button>
                </Link>
              ) : user && profile?.role === 'job_seeker' && !subStatus.loading && !subStatus.canApply ? (
                <Link to="/pricing" className="flex-1">
                  <button className="w-full py-3 rounded-xl text-sm font-bold text-white opacity-60"
                    style={{ background: 'rgba(124,58,237,0.4)', border: '1px solid rgba(167,139,250,0.3)' }}>
                    Quota Reached
                  </button>
                </Link>
              ) : (
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <DialogTrigger asChild>
                    <button className="flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 text-white transition-opacity hover:opacity-90"
                      style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                      <Zap className="h-4 w-4" /> Apply Now
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <DialogHeader><DialogTitle>Apply for {job.title}</DialogTitle></DialogHeader>
                    <div className="space-y-4 pt-2">
                      {resume ? (
                        <div className="rounded-md border border-border p-3 text-sm">
                          <p className="font-medium text-xs text-muted-foreground uppercase mb-1">Resume attached</p>
                          <p className="font-medium">{resume.title}</p>
                        </div>
                      ) : (
                        <div className="rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                          No resume found. <Link to="/resume" className="underline font-medium">Create one first</Link> for better chances.
                        </div>
                      )}
                      <div>
                        <Label className="text-sm font-normal mb-1.5 block">Cover Letter (optional)</Label>
                        <Textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                          placeholder="Tell the employer why you're a great fit..." className="min-h-[120px]" />
                        {profile?.role === 'job_seeker' && (
                          <Button type="button" variant="outline" size="sm"
                            className="mt-2 gap-1.5 h-7 text-xs w-full border-primary/40 text-primary hover:bg-primary/5"
                            onClick={() => setCoverLetterOpen(true)}>
                            <Sparkles className="h-3 w-3" /> Generate with AI
                          </Button>
                        )}
                      </div>
                      <Button onClick={handleApply} disabled={applying} className="w-full">
                        {applying ? 'Submitting...' : 'Submit Application'}
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              )}
            </>
          )}
        </div>
      </div>

      {/* AI Cover Letter Dialog */}
      {job && (
        <CoverLetterDialog
          open={coverLetterOpen}
          onOpenChange={setCoverLetterOpen}
          job={job}
          resume={resume}
          onUseLetter={text => setCoverLetter(text)}
        />
      )}
    </MainLayout>
  );
}
