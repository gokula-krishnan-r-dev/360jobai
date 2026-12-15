import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sparkles, Trophy, Star, AlertCircle, CheckCircle2,
  RefreshCw, Zap, Clock
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  getMyResume, getAIMatchCache, saveAIMatchCache,
  getSingleJobAIMatch
} from '@/lib/api';
import type { Job, Resume } from '@/types/types';
import type { AIMatchResult } from '@/lib/api';
import { toast } from 'sonner';

interface Props {
  job: Job;
}

function scoreColor(s: number) {
  if (s >= 75) return 'text-success';
  if (s >= 50) return 'text-warning';
  return 'text-destructive/80';
}
function barColor(s: number) {
  if (s >= 75) return 'bg-success';
  if (s >= 50) return 'bg-warning';
  return 'bg-destructive/80';
}
function badge(s: number) {
  if (s >= 75) return { label: 'Strong Match', icon: <Trophy className="h-3 w-3" />, cls: 'bg-success/15 text-success border-success/30' };
  if (s >= 50) return { label: 'Good Match', icon: <Star className="h-3 w-3" />, cls: 'bg-warning/15 text-warning border-warning/30' };
  return { label: 'Partial Match', icon: <AlertCircle className="h-3 w-3" />, cls: 'bg-destructive/15 text-destructive/80 border-red-500/30' };
}

export default function AIMatchWidget({ job }: Props) {
  const { user, profile } = useAuth();
  const [resume, setResume] = useState<Resume | null>(null);
  const [result, setResult] = useState<AIMatchResult | null>(null);
  const [analyzedAt, setAnalyzedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);   // initial cache-check phase
  const [analyzing, setAnalyzing] = useState(false);

  const isEligible = !!user && profile?.role === 'job_seeker';

  // On mount: load resume + check cache — only runs when eligible
  useEffect(() => {
    if (!isEligible || !user) return;
    Promise.all([
      getMyResume(user.id),
      getAIMatchCache(user.id),
    ]).then(([res, cache]) => {
      setResume(res);
      if (cache) {
        const hit = cache.results.find(r => r.job_id === job.id);
        if (hit) {
          setResult(hit);
          setAnalyzedAt(cache.analyzed_at);
        }
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [isEligible, user, job.id]);

  // Only render for logged-in job seekers — after all hooks
  if (!isEligible) return null;

  const handleAnalyze = async () => {
    if (!profile) return;
    setAnalyzing(true);
    setResult(null);
    try {
      let lastResult: AIMatchResult | null = null;
      await getSingleJobAIMatch(profile, resume, job, (r) => {
        lastResult = r;
        setResult(r);
      });
      const now = new Date().toISOString();
      setAnalyzedAt(now);
      toast.success('Match score ready!');
      // Merge into cache non-blocking
      if (user && lastResult) {
        const r = lastResult as AIMatchResult;
        getAIMatchCache(user.id).then(cache => {
          const existing = cache?.results ?? [];
          const merged = [...existing.filter(x => x.job_id !== r.job_id), r];
          saveAIMatchCache(user.id, merged).catch(() => {});
        });
      }
    } catch {
      toast.error('Could not analyze match — try again');
    } finally {
      setAnalyzing(false);
    }
  };

  // Loading phase (cache check)
  if (loading) {
    return (
      <Card className="border border-border">
        <CardContent className="p-4 space-y-2">
          <Skeleton className="h-3 w-32 bg-muted" />
          <Skeleton className="h-6 w-20 bg-muted" />
          <Skeleton className="h-2 w-full bg-muted" />
        </CardContent>
      </Card>
    );
  }

  const b = result ? badge(result.score) : null;

  return (
    <Card className="border border-primary/30 bg-card">
      <CardContent className="p-4 space-y-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/15">
              <Zap className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="text-xs font-semibold">AI Match Score</span>
          </div>
          {result && (
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition-colors"
            >
              <RefreshCw className={`h-3 w-3 ${analyzing ? 'animate-spin' : ''}`} />
              {analyzing ? 'Analyzing…' : 'Re-score'}
            </button>
          )}
        </div>

        {/* No result yet */}
        {!result && !analyzing && (
          <div className="text-center space-y-2 py-1">
            <p className="text-xs text-muted-foreground">
              {profile?.skills?.length
                ? 'See how well you match this job.'
                : 'Add skills to your profile for a match score.'}
            </p>
            <Button
              size="sm"
              disabled={!profile?.skills?.length && !resume}
              onClick={handleAnalyze}
              className="w-full h-7 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Sparkles className="h-3.5 w-3.5" />Check My Match
            </Button>
          </div>
        )}

        {/* Analyzing skeleton */}
        {analyzing && (
          <div className="space-y-2">
            <Skeleton className="h-6 w-16 bg-muted mx-auto" />
            <Skeleton className="h-2 w-full bg-muted" />
            <Skeleton className="h-3 w-3/4 bg-muted" />
            <p className="text-xs text-muted-foreground text-center animate-pulse">Scoring with AI…</p>
          </div>
        )}

        {/* Result */}
        {result && !analyzing && b && (
          <div className="space-y-2.5">
            {/* Score + badge row */}
            <div className="flex items-center gap-3">
              <span className={`text-3xl font-bold tabular-nums leading-none ${scoreColor(result.score)}`}>
                {result.score}
                <span className="text-sm font-normal text-muted-foreground">%</span>
              </span>
              <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border font-medium ${b.cls}`}>
                {b.icon}{b.label}
              </span>
            </div>

            {/* Score bar */}
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${barColor(result.score)}`}
                style={{ width: `${result.score}%` }}
              />
            </div>

            {/* Reason */}
            <p className="text-xs text-muted-foreground leading-relaxed">{result.reason}</p>

            {/* Highlights */}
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

            {/* Timestamp */}
            {analyzedAt && (
              <p className="text-xs text-muted-foreground/60 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Scored {new Date(analyzedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
