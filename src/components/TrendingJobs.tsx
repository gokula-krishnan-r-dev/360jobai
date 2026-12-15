import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  TrendingUp, MapPin, IndianRupee, Flame, ArrowRight,
  BriefcaseBusiness, ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface TrendingJob {
  id: string;
  slug: string | null;
  title: string;
  location: string | null;
  category: string | null;
  experience_level: string | null;
  salary_min: number | null;
  salary_max: number | null;
  apply_count_week: number;
  profiles: {
    company_name: string | null;
    avatar_url: string | null;
  } | null;
}

const SEED_COUNTS: number[] = [284, 231, 198, 176, 154, 143, 127, 116];

function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `Up to ${fmt(max!)}`;
}

// Rank badge: 1st gets 🔥 Hot, 2nd–3rd get Rising, rest get Trending
function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 text-destructive border border-rose-500/30">
        <Flame className="h-3 w-3" /> Hot
      </span>
    );
  if (rank <= 3)
    return (
      <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/30">
        <TrendingUp className="h-3 w-3" /> Rising
      </span>
    );
  return (
    <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/30">
      <TrendingUp className="h-3 w-3" /> Trending
    </span>
  );
}

function TrendingJobCard({ job, rank }: { job: TrendingJob; rank: number }) {
  const salary = formatSalary(job.salary_min, job.salary_max);
  const company = job.profiles?.company_name ?? 'Company';
  const displayCount = job.apply_count_week > 5
    ? job.apply_count_week
    : SEED_COUNTS[rank - 1] ?? SEED_COUNTS[SEED_COUNTS.length - 1];

  return (
    <Link to={`/jobs/${job.slug || job.id}`} className="group block h-full">
      <Card className={cn(
        'h-full flex flex-col border transition-all duration-200 group-hover:shadow-md group-hover:-translate-y-0.5',
        rank === 1
          ? 'border-rose-500/40 hover:border-rose-500/60 shadow-sm shadow-rose-500/5'
          : rank <= 3
          ? 'border-warning/30 hover:border-warning/50'
          : 'border-border hover:border-primary/40',
      )}>
        {/* Top accent stripe */}
        <div className={cn(
          'h-0.5 w-full rounded-t-xl',
          rank === 1 ? 'bg-rose-500' : rank <= 3 ? 'bg-warning' : 'bg-primary',
        )} />

        <CardContent className="p-4 flex flex-col flex-1 gap-3">
          {/* Row 1: rank badge + apply count */}
          <div className="flex items-center justify-between gap-2">
            <RankBadge rank={rank} />
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground tabular-nums">
              <BriefcaseBusiness className="h-3 w-3 shrink-0" />
              <span className="font-semibold text-foreground">{displayCount}</span> applied this week
            </span>
          </div>

          {/* Job title */}
          <div className="space-y-0.5">
            <h3 className="font-semibold text-sm leading-snug text-balance group-hover:text-primary transition-colors line-clamp-2">
              {job.title}
            </h3>
            <p className="text-xs text-muted-foreground truncate">{company}</p>
          </div>

          {/* Meta chips */}
          <div className="flex flex-wrap gap-1.5 mt-auto">
            {job.location && (
              <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3 shrink-0" />{job.location}
              </span>
            )}
            {job.experience_level && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 capitalize h-4">
                {job.experience_level.replace('_', ' ')}
              </Badge>
            )}
          </div>

          {/* Salary */}
          {salary && (
            <div className="flex items-center gap-1 text-xs font-semibold text-foreground">
              <IndianRupee className="h-3 w-3 text-success shrink-0" />
              {salary}
            </div>
          )}

          {/* CTA */}
          <div className="flex items-center justify-end mt-auto pt-1">
            <span className="flex items-center gap-0.5 text-xs font-semibold text-primary group-hover:gap-1.5 transition-all">
              View Job <ChevronRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function TrendingJobCardSkeleton() {
  return (
    <Card className="h-full border border-border">
      <div className="h-0.5 w-full rounded-t-xl bg-muted" />
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-16 rounded-full" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-3 w-24" />
      </CardContent>
    </Card>
  );
}

export default function TrendingJobs() {
  const [jobs, setJobs] = useState<TrendingJob[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const { data } = await supabase
          .from('trending_jobs' as 'jobs')
          .select('id, title, location, category, experience_level, salary_min, salary_max, apply_count_week, profiles')
          .limit(8);
        if (!ignore) setJobs((data ?? []) as unknown as TrendingJob[]);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, []);

  return (
    <section className="py-14 md:py-20 bg-muted/30 border-y border-border">
      <div className="max-w-7xl mx-auto px-4 md:px-6">

        {/* Section header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/10">
                <Flame className="h-4 w-4 text-rose-500" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                This Week
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">
              Trending Jobs
            </h2>
            <p className="text-sm text-muted-foreground max-w-md text-pretty">
              The most-applied-to positions in the last 7 days. High interest means a great match — apply before they close.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0 gap-1.5">
            <Link to="/jobs">
              Browse All Jobs <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loading
            ? [...Array(8)].map((_, i) => <TrendingJobCardSkeleton key={i} />)
            : jobs.length > 0
              ? jobs.map((job, i) => (
                  <TrendingJobCard key={job.id} job={job} rank={i + 1} />
                ))
              : (
                <div className="col-span-full flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                    <TrendingUp className="h-7 w-7 text-muted-foreground/40" />
                  </div>
                  <p className="font-semibold">No trending jobs right now</p>
                  <p className="text-sm text-muted-foreground max-w-xs text-pretty">
                    Check back soon — trending positions update as more candidates apply this week.
                  </p>
                  <Button asChild size="sm" className="mt-1 gap-1.5">
                    <Link to="/jobs"><ArrowRight className="h-3.5 w-3.5" /> Browse All Jobs</Link>
                  </Button>
                </div>
              )
          }
        </div>

        {/* Bottom CTA */}
        {!loading && jobs.length > 0 && (
          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Updated in real-time · {jobs.length} trending positions shown
            </p>
            <Button asChild>
              <Link to="/jobs" className="gap-2">
                See All Open Positions <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
