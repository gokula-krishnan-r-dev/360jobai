import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Flame, Clock, IndianRupee, MapPin, Building2,
  ArrowRight, TrendingUp, Zap,
} from 'lucide-react';
import LazyImage from '@/components/ui/LazyImage';
import { getFeaturedJobs } from '@/lib/api';
import type { Job } from '@/types/types';
import BookmarkButton from '@/components/BookmarkButton';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel, timeAgo as _timeAgo } from '@/lib/timeAgo'; // eslint-disable-line @typescript-eslint/no-unused-vars

type Tab = 'top-paying' | 'recently-posted';

function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `up to ${fmt(max!)}`;
}


const RARITY_RING: Record<string, string> = {
  'top-paying':       'ring-amber-400/40',
  'recently-posted':  'ring-primary/30',
};

function FeaturedCard({
  job, tab, savedIds, onToggleSave,
}: {
  job: Job; tab: Tab; savedIds: Set<string>; onToggleSave: (id: string, saved: boolean) => void;
}) {
  const company = job.profiles;
  const salary  = formatSalary(job.salary_min, job.salary_max);

  return (
    <Card className={`h-full flex flex-col border border-border hover:border-primary/40
      hover:shadow-hover transition-all duration-150 group ring-1 ${RARITY_RING[tab]}`}>
      <CardContent className="flex flex-col flex-1 p-5 gap-3">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden
            rounded-lg bg-primary/10 text-primary font-bold text-sm group-hover:bg-primary/20 transition-colors">
            {company?.avatar_url
              ? <LazyImage src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" wrapperClassName="h-full w-full" />
              : (company?.company_name || 'C')[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm leading-snug text-balance line-clamp-2">{job.title}</h3>
            <p className="text-xs text-muted-foreground mt-0.5 truncate flex items-center gap-1">
              <Building2 className="h-3 w-3 shrink-0" />
              <Link to={`/company/${job.employer_id}`} className="hover:text-primary transition-colors truncate">
                {company?.company_name || 'Company'}
              </Link>
            </p>
          </div>
          <BookmarkButton
            jobId={job.id}
            initialSaved={savedIds.has(job.id)}
            size="sm"
            className="-mt-1 -mr-1 shrink-0"
            onToggle={saved => onToggleSave(job.id, saved)}
          />
        </div>

        {/* Featured badge */}
        {tab === 'top-paying' ? (
          <div className="inline-flex items-center gap-1 w-fit rounded-full bg-warning/15 border border-warning/40 px-2 py-0.5 text-xs font-medium text-warning">
            <Flame className="h-3 w-3" /> Top Paying
          </div>
        ) : (
          <div className="inline-flex items-center gap-1 w-fit rounded-full bg-primary/10 border border-primary/30 px-2 py-0.5 text-xs font-medium text-primary">
            <Zap className="h-3 w-3" /> Just Posted
          </div>
        )}

        {/* Meta */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-primary/60 shrink-0" />{job.location}
          </span>
          {salary && (
            <span className="flex items-center gap-1 font-medium text-foreground">
              <IndianRupee className="h-3 w-3 text-warning shrink-0" />{salary}
            </span>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1 mt-auto">
          <Badge variant="secondary" className="text-xs">{job.category}</Badge>
          <Badge variant="outline" className="text-xs capitalize">{job.experience_level}</Badge>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end pt-1">
          <Link to={`/jobs/${job.slug || job.id}`}>
            <Button size="sm" className="h-7 text-xs px-3">View Job</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

interface FeaturedJobsProps {
  savedIds: Set<string>;
  onToggleSave: (id: string, saved: boolean) => void;
}

export default function FeaturedJobs({ savedIds, onToggleSave }: FeaturedJobsProps) {
  const [tab, setTab]             = useState<Tab>('top-paying');
  const [topPaying, setTopPaying] = useState<Job[]>([]);
  const [recent, setRecent]       = useState<Job[]>([]);
  const [loading, setLoading]     = useState(true);
  useNow(); // re-render every 5 min so timeAgo labels stay current

  useEffect(() => {
    setLoading(true);
    getFeaturedJobs()
      .then(({ topPaying: tp, recent: r }) => {
        setTopPaying(tp);
        setRecent(r);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Auto-refresh featured jobs every 5 minutes — skip when tab is hidden
  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return;
      getFeaturedJobs()
        .then(({ topPaying: tp, recent: r }) => {
          setTopPaying(tp);
          setRecent(r);
        })
        .catch(() => {});
    }, 5 * 60_000);
    return () => clearInterval(id);
  }, []);

  const jobs = tab === 'top-paying' ? topPaying : recent;

  return (
    <section className="mx-auto max-w-6xl px-4 md:px-6 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">Featured Opportunities</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-balance">
            {tab === 'top-paying' ? '💰 Top Paying Jobs' : '⚡ Recently Posted'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {tab === 'top-paying'
              ? 'Highest-salary roles from world-class companies'
              : 'Fresh listings added this month'}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Tabs value={tab} onValueChange={v => setTab(v as Tab)}>
            <TabsList className="h-8">
              <TabsTrigger value="top-paying" className="text-xs gap-1.5 h-7 px-3">
                <Flame className="h-3.5 w-3.5" /> Top Paying
              </TabsTrigger>
              <TabsTrigger value="recently-posted" className="text-xs gap-1.5 h-7 px-3">
                <Zap className="h-3.5 w-3.5" /> Recent
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Link to={tab === 'top-paying' ? '/jobs?sort=salary' : '/jobs?sort=recent'}>
            <Button variant="ghost" size="sm" className="h-8 gap-1 text-primary text-xs">
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {[...Array(6)].map((_, i) => (
            <Card key={i}><CardContent className="p-5">
              <Skeleton className="h-40 w-full bg-muted" />
            </CardContent></Card>
          ))}
        </div>
      ) : jobs.length === 0 ? null : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {jobs.map(job => (
            <FeaturedCard
              key={job.id}
              job={job}
              tab={tab}
              savedIds={savedIds}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </section>
  );
}
