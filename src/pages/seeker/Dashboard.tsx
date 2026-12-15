import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  BriefcaseBusiness, FileText, Bot, MapPin, Sparkles,
  ArrowRight, RefreshCw, Trophy, Star, AlertCircle, CheckCircle2,
  IndianRupee, Zap, Send, Loader2, Clock, CreditCard, ChevronRight
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import {
  getJobs, getMyApplications, getMyResume, getAIJobMatches, applyToJob,
  getAIMatchCache, saveAIMatchCache
} from '@/lib/api';
import { trackJobApply } from '@/lib/gtag';
import type { Job, Application, Resume } from '@/types/types';
import type { AIMatchResult } from '@/lib/api';
import { toast } from 'sonner';
import ProfileCompleteness from '@/components/ProfileCompleteness';
import BidWinRateAnalytics from '@/components/BidWinRateAnalytics';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-warning/15 text-warning border-warning/30',
  reviewed: 'bg-primary/15 text-primary border-primary/30',
  shortlisted: 'bg-success/15 text-success border-success/30',
  rejected: 'bg-destructive/15 text-destructive border-destructive/30',
  withdrawn: 'bg-muted text-muted-foreground border-border',
};

function scoreColor(score: number) {
  if (score >= 75) return 'text-success';
  if (score >= 50) return 'text-warning';
  return 'text-destructive';
}

function scoreBarColor(score: number) {
  if (score >= 75) return 'bg-success';
  if (score >= 50) return 'bg-warning';
  return 'bg-destructive/80';
}

function scoreBadge(score: number) {
  if (score >= 75) return { label: 'Strong Match', icon: <Trophy className="h-3 w-3" />, cls: 'bg-success/15 text-success border-success/30' };
  if (score >= 50) return { label: 'Good Match', icon: <Star className="h-3 w-3" />, cls: 'bg-warning/15 text-warning border-warning/30' };
  return { label: 'Partial Match', icon: <AlertCircle className="h-3 w-3" />, cls: 'bg-destructive/10 text-destructive border-destructive/30' };
}

function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return min ? `${fmt(min)}+` : `up to ${fmt(max!)}`;
}

export default function SeekerDashboard() {
  const { user, profile } = useAuth();
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [recentApplications, setRecentApplications] = useState<Application[]>([]);
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);

  // AI match state
  const [matchResults, setMatchResults] = useState<AIMatchResult[]>([]);
  const [matchedJobs, setMatchedJobs] = useState<Job[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [analyzedAt, setAnalyzedAt] = useState<string | null>(null);
  // per-job apply state: 'idle' | 'loading' | 'applied'
  const [applyState, setApplyState] = useState<Record<string, 'idle' | 'loading' | 'applied'>>({});
  // subscription state
  const [hasActiveSub, setHasActiveSub] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getJobs({ page: 1 }),
      getMyApplications(user.id, 1),
      getMyResume(user.id),
      getAIMatchCache(user.id),
      supabase.from('subscriptions').select('id').eq('user_id', user.id).eq('status', 'active').maybeSingle()
    ]).then(([{ jobs }, { applications }, res, cache, subRes]) => {
      setAllJobs(jobs);
      setRecentApplications(applications.slice(0, 5));
      setResume(res);
      setHasActiveSub(!!subRes.data);
      // pre-mark already-applied jobs
      const applied = new Set(applications.map(a => a.job_id));
      const initial: Record<string, 'idle' | 'loading' | 'applied'> = {};
      jobs.forEach(j => { if (applied.has(j.id)) initial[j.id] = 'applied'; });
      setApplyState(initial);
      // restore cached AI match results
      if (cache && cache.results.length > 0) {
        setMatchResults(cache.results);
        const jobMap = Object.fromEntries(jobs.map(j => [j.id, j]));
        setMatchedJobs(cache.results.map(r => jobMap[r.job_id]).filter(Boolean));
        setAnalyzedAt(cache.analyzed_at);
        setHasAnalyzed(true);
      }
    }).finally(() => setLoading(false));
  }, [user]);

  const canAnalyze = !loading && profile && allJobs.length > 0 &&
    ((profile.skills?.length ?? 0) > 0 || resume !== null);

  const handleAnalyze = useCallback(async () => {
    if (!profile || allJobs.length === 0) return;
    setIsAnalyzing(true);
    setMatchResults([]);
    setMatchedJobs([]);
    try {
      const jobMap = Object.fromEntries(allJobs.map(j => [j.id, j]));
      const results = await getAIJobMatches(profile, resume, allJobs.slice(0, 12), (result) => {
        // Progressive update: add each job result as it streams in
        setMatchResults(prev => {
          const updated = [...prev.filter(r => r.job_id !== result.job_id), result]
            .sort((a, b) => b.score - a.score);
          setMatchedJobs(updated.map(r => jobMap[r.job_id]).filter(Boolean));
          return updated;
        });
      });
      const now = new Date().toISOString();
      setAnalyzedAt(now);
      setHasAnalyzed(true);
      toast.success('AI match analysis complete!');
      // persist to Supabase cache (non-blocking)
      if (user) saveAIMatchCache(user.id, results).catch(() => {});
    } catch (err) {
      toast.error('Analysis failed — please try again');
    } finally {
      setIsAnalyzing(false);
    }
  }, [profile, resume, allJobs, user]);

  const handleApply = useCallback(async (jobId: string) => {
    if (applyState[jobId] === 'applied' || applyState[jobId] === 'loading') return;
    setApplyState(prev => ({ ...prev, [jobId]: 'loading' }));
    try {
      await applyToJob(jobId, resume?.id ?? null, '', user?.id ?? '');
      setApplyState(prev => ({ ...prev, [jobId]: 'applied' }));
      trackJobApply(jobId);
      toast.success('Application submitted!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Apply failed';
      const isDuplicate = msg.toLowerCase().includes('duplicate') || msg.toLowerCase().includes('unique');
      if (isDuplicate) {
        setApplyState(prev => ({ ...prev, [jobId]: 'applied' }));
        toast.info('You have already applied to this job.');
      } else {
        setApplyState(prev => ({ ...prev, [jobId]: 'idle' }));
        toast.error(msg);
      }
    }
  }, [applyState, resume]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const topScore = matchResults[0]?.score ?? 0;

  return (
    <DashboardLayout>
      <PageMeta
        title="My Dashboard | 360JobAI"
        description="View your AI-matched job recommendations, track applications, and manage your career profile on 360JobAI."
      />
      <div className="space-y-6 max-w-6xl">

        {/* Welcome hero card — fade + slide up */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="rounded-2xl p-5 flex flex-col md:flex-row md:items-center gap-4 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg,#1a0a4a 0%,#0f0630 60%,#1a0a4a 100%)', border: '1px solid rgba(139,92,246,0.2)' }}>
          {/* Subtle bg glow */}
          <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 opacity-30 rounded-full"
            style={{ background: 'radial-gradient(ellipse,#7c3aed 0%,transparent 70%)' }} />
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-white text-balance">
                {greeting()}, {profile?.full_name?.split(' ')[0] || 'there'} 👋
              </h1>
              <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Your AI-powered job search dashboard
              </p>
            </div>
            <div className="flex gap-2 shrink-0 flex-wrap">
              <Link to="/jobs">
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                  <BriefcaseBusiness className="h-4 w-4" />Browse Jobs
                </button>
              </Link>
              <Link to="/chatbot">
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.85)' }}>
                  <Bot className="h-4 w-4" />AI Chat
                </button>
              </Link>
            </div>
          </div>
          {/* Rocket illustration */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.85 }}
            animate={{ opacity: 0.9, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="shrink-0 hidden md:flex items-center justify-center h-24 w-24">
            <svg viewBox="0 0 96 96" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse cx="48" cy="80" rx="22" ry="8" fill="rgba(124,58,237,0.3)" />
              <path d="M48 8 C56 20 62 36 62 50 C62 62 56 70 48 76 C40 70 34 62 34 50 C34 36 40 20 48 8Z" fill="url(#rkt)" />
              <path d="M34 50 C28 54 20 60 18 68 C24 66 32 62 34 58Z" fill="rgba(139,92,246,0.5)" />
              <path d="M62 50 C68 54 76 60 78 68 C72 66 64 62 62 58Z" fill="rgba(139,92,246,0.5)" />
              <circle cx="48" cy="44" r="8" fill="rgba(13,8,32,0.6)" />
              <circle cx="48" cy="44" r="5" fill="rgba(167,139,250,0.4)" />
              <path d="M42 72 Q48 90 54 72" stroke="rgba(167,139,250,0.6)" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M44 74 Q48 88 52 74" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <defs>
                <linearGradient id="rkt" x1="48" y1="8" x2="48" y2="76" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
            </svg>
          </motion.div>
        </motion.div>

        {/* Subscription Alert */}
        {hasActiveSub === false && !loading && (
          <Alert className="border-primary/30 bg-primary/5 shadow-sm">
            <CreditCard className="h-5 w-5 text-primary" />
            <AlertTitle className="text-base font-semibold text-primary">Upgrade Your Experience</AlertTitle>
            <AlertDescription className="text-sm text-muted-foreground mt-1 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <span>You are currently on a free account. Subscribe to unlock AI matching, unlimited applications, and priority support.</span>
              <Link to="/pricing" className="shrink-0">
                <Button size="sm" className="gap-1.5 h-8">
                  View Plans <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {/* Stats grid — staggered fade + slide up */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {loading
            ? [...Array(4)].map((_, i) => (
                <div key={i} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <Skeleton className="h-14" style={{ background: 'rgba(255,255,255,0.06)' }} />
                </div>
              ))
            : ([
                { label: 'Applications', value: recentApplications.length, sub: 'Total applied', icon: <FileText className="h-5 w-5" />, iconBg: 'rgba(124,58,237,0.2)', iconColor: '#a78bfa', href: '/applications' },
                { label: 'Jobs Available', value: allJobs.length, sub: 'New opportunities', icon: <BriefcaseBusiness className="h-5 w-5" />, iconBg: 'rgba(16,185,129,0.15)', iconColor: '#34d399', href: '/jobs' },
                { label: 'Resume', value: resume ? 'Ready' : 'Missing', sub: resume ? 'AI-ready' : 'Upload to get better matches', icon: <FileText className="h-5 w-5" />, iconBg: 'rgba(245,158,11,0.15)', iconColor: '#fbbf24', href: '/resume' },
                { label: 'Top Match', value: hasAnalyzed ? `${topScore}%` : '—', sub: hasAnalyzed ? `${matchResults.length} scored` : 'Complete profile to see matches', icon: <Sparkles className="h-5 w-5" />, iconBg: 'rgba(99,102,241,0.15)', iconColor: '#818cf8', href: '#ai-match' },
              ] as { label: string; value: string | number; sub: string; icon: React.ReactNode; iconBg: string; iconColor: string; href: string }[]).map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + i * 0.08, ease: 'easeOut' }}
                >
                  <Link to={stat.href} className="block">
                    <div className="rounded-2xl p-4 h-full flex flex-col gap-2 transition-all cursor-pointer group"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.border = '1px solid rgba(139,92,246,0.3)'}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.border = '1px solid rgba(255,255,255,0.07)'}>
                      <div className="flex items-center justify-between">
                        <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ background: stat.iconBg }}>
                          <span style={{ color: stat.iconColor }}>{stat.icon}</span>
                        </div>
                        <div className="h-6 w-6 rounded-full flex items-center justify-center opacity-60 group-hover:opacity-100 transition-opacity"
                          style={{ background: 'rgba(124,58,237,0.15)' }}>
                          <ArrowRight className="h-3 w-3" style={{ color: '#a78bfa' }} />
                        </div>
                      </div>
                      <div>
                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.5)' }}>{stat.label}</p>
                        <p className="text-xl font-black text-white">{stat.value}</p>
                        <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>{stat.sub}</p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>

        {/* Profile completeness — fade in after stats */}
        {!loading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.55, ease: 'easeOut' }}
          >
            <ProfileCompleteness profile={profile} resume={resume} />
          </motion.div>
        )}

        {/* Resume upload banner — slides up last */}
        {!resume && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.65, ease: 'easeOut' }}
            className="rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-3"
            style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)' }}>
            <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: 'rgba(245,158,11,0.15)' }}>
              <FileText className="h-5 w-5" style={{ color: '#fbbf24' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold" style={{ color: '#fbbf24' }}>Add your resume to unlock AI job scoring</p>
              <p className="text-xs mt-0.5" style={{ color: 'rgba(251,191,36,0.65)' }}>
                The AI needs your resume and skills to score how well you match each job.
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link to="/resume">
                <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-opacity hover:opacity-90"
                  style={{ background: '#d97706', color: '#fff' }}>
                  Upload Resume <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </Link>
            </div>
          </motion.div>
        )}

        {/* ── AI Job Match Panel ─────────────────────────────────────────── */}
        <Card id="ai-match" className="border border-border">
          <CardHeader className="pb-3">
            <div className="flex flex-col md:flex-row md:items-center gap-3 md:justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded bg-accent/10">
                  <Zap className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">AI Job Match Scores</CardTitle>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {analyzedAt
                      ? <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Last analyzed {new Date(analyzedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {matchResults.length} jobs scored
                        </span>
                      : 'NVIDIA NIM scores every active job against your profile & resume'}
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                disabled={isAnalyzing || !canAnalyze}
                onClick={handleAnalyze}
                className="gap-2 shrink-0 h-8 text-xs font-semibold bg-accent text-accent-foreground hover:bg-accent/90"
              >
                {isAnalyzing
                  ? <><RefreshCw className="h-3.5 w-3.5 animate-spin" />Analyzing…</>
                  : hasAnalyzed
                    ? <><RefreshCw className="h-3.5 w-3.5" />Re-analyze</>
                    : <><Sparkles className="h-3.5 w-3.5" />Analyze My Matches</>}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-0">
            {/* Not yet analyzed */}
            {!hasAnalyzed && !isAnalyzing && (
              <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10">
                  <Sparkles className="h-7 w-7 text-accent" />
                </div>
                <div>
                  <p className="text-sm font-medium">Let AI rank jobs for you</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-xs">
                    {canAnalyze
                      ? 'Click "Analyze My Matches" — AI will score every job against your skills, experience, and resume.'
                      : 'Build your resume and add skills to your profile first, then come back to run AI analysis.'}
                  </p>
                </div>
                {canAnalyze && (
                  <Button
                    size="sm"
                    onClick={handleAnalyze}
                    className="gap-2 bg-accent text-accent-foreground hover:bg-accent/90 mt-1"
                  >
                    <Sparkles className="h-4 w-4" />Analyze My Matches
                  </Button>
                )}
              </div>
            )}

            {/* Loading skeletons */}
            {isAnalyzing && (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-md border border-border">
                    <Skeleton className="h-10 w-10 shrink-0 rounded bg-muted" />
                    <div className="flex-1 min-w-0 space-y-2">
                      <Skeleton className="h-3 w-2/3 bg-muted" />
                      <Skeleton className="h-2.5 w-1/3 bg-muted" />
                      <Skeleton className="h-2 w-full bg-muted" />
                    </div>
                    <Skeleton className="h-8 w-14 shrink-0 rounded bg-muted" />
                  </div>
                ))}
                <p className="text-center text-xs text-muted-foreground pt-1 animate-pulse">
                  AI is scoring your job matches…
                </p>
              </div>
            )}

            {/* Results */}
            {hasAnalyzed && !isAnalyzing && (
              <div className="space-y-3">
                {matchedJobs.slice(0, 8).map((job, idx) => {
                  const result = matchResults.find(r => r.job_id === job.id);
                  if (!result) return null;
                  const badge = scoreBadge(result.score);
                  const salary = formatSalary(job.salary_min, job.salary_max);

                  return (
                    <div
                      key={job.id}
                      className="flex flex-col md:flex-row md:items-start gap-3 p-3 rounded-md border border-border hover:bg-muted/40 transition-colors"
                    >
                      {/* Rank + logo */}
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <span className="text-xs font-bold text-muted-foreground w-5 text-center">
                          #{idx + 1}
                        </span>
                        <div className="flex h-9 w-9 items-center justify-center rounded bg-primary/10 text-primary text-xs font-bold">
                          {(job.profiles?.company_name || 'C')[0].toUpperCase()}
                        </div>
                      </div>

                      {/* Body */}
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-start gap-2">
                          <p className="text-xs font-semibold leading-tight flex-1 min-w-0">{job.title}</p>
                          <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full border font-medium ${badge.cls}`}>
                            {badge.icon}{badge.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                          <span>{job.profiles?.company_name || 'Company'}</span>
                          <span className="flex items-center gap-0.5"><MapPin className="h-3 w-3" />{job.location}</span>
                          {salary && <span className="flex items-center gap-0.5"><IndianRupee className="h-3 w-3" />{salary}</span>}
                        </div>

                        {/* Score bar */}
                        <div className="flex items-center gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-700 ${scoreBarColor(result.score)}`}
                                style={{ width: `${result.score}%` }}
                              />
                            </div>
                          </div>
                          <span className={`text-xs font-bold shrink-0 tabular-nums ${scoreColor(result.score)}`}>
                            {result.score}%
                          </span>
                        </div>

                        {/* AI reason */}
                        <p className="text-xs text-muted-foreground leading-relaxed">{result.reason}</p>

                        {/* Highlight tags */}
                        {result.highlights?.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {result.highlights.map(h => (
                              <span
                                key={h}
                                className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                              >
                                <CheckCircle2 className="h-2.5 w-2.5 text-primary" />{h}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* CTAs */}
                      <div className="flex flex-col gap-1.5 shrink-0 self-start md:self-center">
                        <Link to={`/jobs/${job.slug || job.id}`}>
                          <Button size="sm" variant="outline" className="h-7 w-full text-xs gap-1">
                            View<ArrowRight className="h-3 w-3" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          disabled={applyState[job.id] === 'applied' || applyState[job.id] === 'loading'}
                          onClick={() => handleApply(job.id)}
                          className={`h-7 text-xs gap-1 font-semibold transition-all ${
                            applyState[job.id] === 'applied'
                              ? 'bg-success/15 text-success border border-success/30 hover:bg-success/15 cursor-default'
                              : 'bg-primary text-primary-foreground hover:bg-primary/90'
                          }`}
                        >
                          {applyState[job.id] === 'loading' ? (
                            <><Loader2 className="h-3 w-3 animate-spin" />Applying…</>
                          ) : applyState[job.id] === 'applied' ? (
                            <><CheckCircle2 className="h-3 w-3" />Applied</>
                          ) : (
                            <><Send className="h-3 w-3" />Apply</>
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}

                {matchedJobs.length > 8 && (
                  <div className="text-center pt-1">
                    <Link to="/jobs">
                      <Button variant="ghost" size="sm" className="text-xs gap-1 text-primary">
                        Browse All {allJobs.length} Jobs<ArrowRight className="h-3 w-3" />
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Applications + AI Chat promo */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Recent Applications */}
          <Card className="border border-border h-full flex flex-col">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" /> Recent Applications
              </CardTitle>
              <Link to="/applications">
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-primary">
                  View All<ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="flex-1 p-4 pt-0">
              {loading ? (
                <Skeleton className="h-48 bg-muted" />
              ) : recentApplications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  <p>No applications yet.</p>
                  <Link to="/jobs">
                    <Button size="sm" variant="outline" className="mt-3 h-7 text-xs">Browse Jobs</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentApplications.map(app => (
                    <div key={app.id} className="flex items-center gap-3 p-3 rounded-md border border-border">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate">{app.jobs?.title || 'Job'}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {app.jobs?.profiles?.company_name || 'Company'}
                        </p>
                      </div>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${STATUS_COLORS[app.status] || ''}`}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Chat Promo */}
          <Card className="border border-border bg-gradient-ai text-primary-foreground h-full flex flex-col">
            <CardContent className="p-5 flex flex-col items-center justify-center flex-1 gap-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
                <Bot className="h-7 w-7 text-accent" />
              </div>
              <div>
                <p className="font-semibold text-base">Need career advice?</p>
                <p className="text-xs text-primary-foreground/80 mt-1.5 max-w-xs mx-auto">
                  Ask your AI Career Coach anything — interview tips, resume feedback, salary guidance, and more.
                </p>
              </div>
              <Link to="/chatbot" className="shrink-0">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2 font-semibold">
                  <Bot className="h-4 w-4" />Chat Now
                </Button>
              </Link>
              <div className="flex flex-wrap justify-center gap-1.5 mt-1">
                {['Interview prep', 'Salary tips', 'Resume review'].map(tag => (
                  <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-primary-foreground/80">
                    {tag}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bid Win-Rate Analytics */}
        <BidWinRateAnalytics />

      </div>
    </DashboardLayout>
  );
}
