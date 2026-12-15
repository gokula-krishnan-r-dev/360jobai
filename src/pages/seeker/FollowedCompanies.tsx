import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Building2, MapPin, Users, Briefcase, Clock,
  IndianRupee, ChevronRight, UserMinus, Globe,
  Bell, BellOff, Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel } from '@/lib/timeAgo';
import {
  getFollowedCompanies, getFollowedCompaniesFeed,
  unfollowCompany,
  type FollowedCompany,
} from '@/lib/api';
import type { Job } from '@/types/types';

function formatSalary(min: number | null, max: number | null) {
  if (!min && !max) return null;
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `up to ${fmt(max!)}`;
}


function formatEmployeeCount(n: number) {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k+`;
  return n.toString();
}

export default function FollowedCompaniesPage() {
  useNow(); // re-render every 5 min so timeAgo labels stay current
  const [companies, setCompanies] = useState<FollowedCompany[]>([]);
  const [feed, setFeed] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [unfollowing, setUnfollowing] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, f] = await Promise.all([
        getFollowedCompanies(),
        getFollowedCompaniesFeed(30),
      ]);
      setCompanies(c);
      setFeed(f);
    } catch {
      toast.error('Failed to load followed companies');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUnfollow = async (company: FollowedCompany) => {
    setUnfollowing(prev => new Set(prev).add(company.id));
    try {
      await unfollowCompany(company.id);
      setCompanies(prev => prev.filter(c => c.id !== company.id));
      setFeed(prev => prev.filter(j => j.employer_id !== company.id));
      toast.success(`Unfollowed ${company.company_name || 'company'}`);
    } catch {
      toast.error('Failed to unfollow company');
    } finally {
      setUnfollowing(prev => { const next = new Set(prev); next.delete(company.id); return next; });
    }
  };

  return (
    <MainLayout>
      <PageMeta title="Followed Companies | 360JobAI" description="Stay updated with job openings and news from companies you follow on 360JobAI." />
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" /> Followed Companies
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Get notified when companies you follow post new jobs
            </p>
          </div>
          {!loading && companies.length > 0 && (
            <Badge variant="secondary" className="text-sm px-2.5 py-1 shrink-0">
              {companies.length} following
            </Badge>
          )}
        </div>

        <Tabs defaultValue="feed">
          <TabsList className="h-9">
            <TabsTrigger value="feed" className="gap-1.5 text-xs">
              <Zap className="h-3.5 w-3.5" /> Latest Jobs
              {!loading && feed.length > 0 && (
                <Badge variant="secondary" className="text-[10px] px-1 py-0 ml-0.5">{feed.length}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="companies" className="gap-1.5 text-xs">
              <Building2 className="h-3.5 w-3.5" /> Companies
              {!loading && companies.length > 0 && (
                <Badge variant="secondary" className="text-[10px] px-1 py-0 ml-0.5">{companies.length}</Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── Latest Jobs Feed ── */}
          <TabsContent value="feed" className="mt-4 space-y-3">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-24 w-full bg-muted" /></CardContent></Card>
              ))
            ) : feed.length === 0 ? (
              <Card className="border border-border">
                <CardContent className="py-16 text-center space-y-3">
                  <BellOff className="h-12 w-12 mx-auto text-muted-foreground/20" />
                  <p className="font-medium">No jobs in your feed yet</p>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    {companies.length === 0
                      ? 'Follow companies to see their latest job postings here.'
                      : 'None of the companies you follow have active jobs right now. Check back soon.'}
                  </p>
                  <Link to="/jobs">
                    <Button size="sm" variant="outline" className="mt-2">Browse All Jobs</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {feed.map(job => {
                  const company = job.profiles;
                  const salary = formatSalary(job.salary_min, job.salary_max);
                  return (
                    <Link key={job.id} to={`/jobs/${job.slug || job.id}`} className="group block">
                      <Card className="border border-border hover:border-primary/40 hover:shadow-hover transition-all duration-150">
                        <CardContent className="p-4 flex items-start gap-3">
                          {/* Logo */}
                          <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 text-primary font-bold text-sm flex items-center justify-center overflow-hidden">
                            {company?.avatar_url
                              ? <img src={company.avatar_url} alt="" className="h-full w-full object-cover" />
                              : (company?.company_name || 'C')[0]}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm group-hover:text-primary transition-colors truncate">{job.title}</p>
                            <Link
                              to={`/company/${job.employer_id}`}
                              onClick={e => e.stopPropagation()}
                              className="text-xs text-muted-foreground hover:text-primary transition-colors"
                            >
                              {company?.company_name || 'Company'}
                            </Link>
                            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><MapPin className="h-3 w-3 text-primary/60 shrink-0" />{job.location}</span>
                              {salary && (
                                <span className="flex items-center gap-1 font-medium text-foreground">
                                  <IndianRupee className="h-3 w-3 text-warning shrink-0" />{salary}
                                </span>
                              )}
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3 shrink-0" />{jobAgeLabel(job.created_at)}</span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <Badge variant="secondary" className="text-[11px] px-1.5">{job.category}</Badge>
                            <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary transition-colors" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* ── Companies Tab ── */}
          <TabsContent value="companies" className="mt-4 space-y-3">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <Card key={i}><CardContent className="p-5"><Skeleton className="h-20 w-full bg-muted" /></CardContent></Card>
              ))
            ) : companies.length === 0 ? (
              <Card className="border border-border">
                <CardContent className="py-16 text-center space-y-3">
                  <Building2 className="h-12 w-12 mx-auto text-muted-foreground/20" />
                  <p className="font-medium">You're not following any companies</p>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    Visit a company profile and click "Follow" to track their new job postings.
                  </p>
                  <Link to="/jobs">
                    <Button size="sm" variant="outline" className="mt-2">Browse Jobs &amp; Companies</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              companies.map(company => {
                const name = company.company_name || company.full_name || 'Unknown Company';
                return (
                  <Card key={company.id} className="border border-border">
                    <CardContent className="p-4 flex items-start gap-4">
                      {/* Logo */}
                      <div className="h-12 w-12 shrink-0 rounded-xl border border-border bg-primary/10 text-primary font-bold text-lg flex items-center justify-center overflow-hidden">
                        {company.avatar_url
                          ? <img src={company.avatar_url} alt={name} className="h-full w-full object-cover" />
                          : name[0]}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              to={`/company/${company.id}`}
                              className="font-semibold hover:text-primary transition-colors truncate block"
                            >
                              {name}
                            </Link>
                            {company.location && (
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <MapPin className="h-3 w-3 shrink-0" />{company.location}
                              </p>
                            )}
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs gap-1.5 shrink-0"
                            disabled={unfollowing.has(company.id)}
                            onClick={() => handleUnfollow(company)}
                          >
                            <UserMinus className="h-3 w-3" />
                            {unfollowing.has(company.id) ? 'Unfollowing…' : 'Unfollow'}
                          </Button>
                        </div>

                        {/* Stats row */}
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3 w-3 text-primary/60 shrink-0" />
                            <span className="font-medium text-foreground">{company.open_jobs_count}</span> open {company.open_jobs_count === 1 ? 'role' : 'roles'}
                          </span>
                          {company.employee_count && (
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3 shrink-0" />
                              {formatEmployeeCount(company.employee_count)} employees
                            </span>
                          )}
                          {company.company_website && (
                            <a
                              href={company.company_website}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                              className="flex items-center gap-1 hover:text-primary transition-colors"
                            >
                              <Globe className="h-3 w-3 shrink-0" /> Website
                            </a>
                          )}
                        </div>

                        {company.company_description && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2 text-pretty">
                            {company.company_description}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
