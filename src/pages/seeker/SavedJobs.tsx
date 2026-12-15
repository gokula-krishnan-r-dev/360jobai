import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, IndianRupee, BriefcaseBusiness, Bookmark, ArrowRight, Calendar } from 'lucide-react';
import { getSavedJobs, unsaveJob } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import type { Job } from '@/types/types';

interface SavedEntry {
  id: string;
  created_at: string;
  job_id: string;
  jobs: Job & { profiles?: { id: string; company_name?: string; avatar_url?: string } | null };
}

function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `up to ${fmt(max!)}`;
}

export default function SavedJobsPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getSavedJobs(user.id)
      .then(data => setEntries(data as unknown as SavedEntry[]))
      .catch(() => toast.error('Failed to load saved jobs'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRemove = async (entry: SavedEntry) => {
    setRemovingId(entry.job_id);
    try {
      await unsaveJob(entry.job_id);
      setEntries(prev => prev.filter(e => e.job_id !== entry.job_id));
      toast.success('Bookmark removed');
    } catch {
      toast.error('Failed to remove bookmark');
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <DashboardLayout>
      <PageMeta title="Saved Jobs | 360JobAI" description="View and manage all the jobs you've bookmarked on 360JobAI." />
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-primary" /> Saved Jobs
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {loading ? 'Loading…' : `${entries.length} bookmarked job${entries.length !== 1 ? 's' : ''}`}
            </p>
          </div>
          <Link to="/jobs">
            <Button variant="outline" size="sm" className="gap-1.5 shrink-0">
              <BriefcaseBusiness className="h-3.5 w-3.5" /> Browse More Jobs
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <Card key={i}><CardContent className="p-4"><Skeleton className="h-20 bg-muted" /></CardContent></Card>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-16 text-center">
              <Bookmark className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
              <h3 className="font-semibold mb-2">No saved jobs yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Click the bookmark icon on any job to save it for later.
              </p>
              <Link to="/jobs">
                <Button className="gap-2"><BriefcaseBusiness className="h-4 w-4" />Browse Jobs</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {entries.map(entry => {
              const job = entry.jobs;
              if (!job) return null;
              const company = job.profiles;
              const salary = formatSalary(job.salary_min, job.salary_max);
              const savedDate = new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
              return (
                <Card key={entry.id} className="border border-border hover:border-primary/30 hover:shadow-card transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      {/* Company logo / initial */}
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-primary/10 text-primary font-bold text-sm">
                        {company?.avatar_url
                          ? <img src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" />
                          : (company?.company_name || 'C')[0].toUpperCase()}
                      </div>

                      {/* Job info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div className="min-w-0">
                            <Link
                              to={`/jobs/${job.slug || job.id}`}
                              className="text-sm font-semibold hover:text-primary transition-colors truncate block"
                            >
                              {job.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">{company?.company_name || 'Company'}</p>
                          </div>
                          <Badge
                            variant="secondary"
                            className="text-xs capitalize shrink-0"
                          >
                            {job.status}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                          {salary && <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />{salary}</span>}
                          <span className="flex items-center gap-1"><Badge variant="outline" className="text-xs py-0">{job.category}</Badge></span>
                          <span className="flex items-center gap-1 text-muted-foreground/70">
                            <Calendar className="h-3 w-3" />Saved {savedDate}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-border">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1"
                        disabled={removingId === entry.job_id}
                        onClick={() => handleRemove(entry)}
                      >
                        <Bookmark className="h-3 w-3" />
                        {removingId === entry.job_id ? 'Removing…' : 'Remove'}
                      </Button>
                      <Link to={`/jobs/${job.slug || job.id}`}>
                        <Button size="sm" className="h-7 text-xs gap-1">
                          View Job <ArrowRight className="h-3 w-3" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
