import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Building2, MapPin, Globe, Users, Calendar, Briefcase,
  IndianRupee, Clock, ArrowRight, ArrowLeft, ChevronRight,
  ExternalLink, Bell, BellOff, UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useNow } from '@/hooks/useNow';
import { jobAgeLabel } from '@/lib/timeAgo';
import { getCompanyProfile, getCompanyJobs, followCompany, unfollowCompany, getFollowedCompanyIds } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Job } from '@/types/types';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import { DUMMY_COMPANY_PROFILES, DUMMY_JOBS } from '@/lib/dummyData';

const PAGE_SIZE = 12;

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

type CompanyData = Awaited<ReturnType<typeof getCompanyProfile>>;

// Auto-generate a logo URL from company name using UI Avatars
function autoLogoUrl(name: string) {
  const encoded = encodeURIComponent(name.trim() || 'Co');
  return `https://ui-avatars.com/api/?name=${encoded}&size=200&background=6366f1&color=ffffff&bold=true&rounded=false&format=svg`;
}

// Deterministic photographic banner URL from company name seed
import LazyImage from '@/components/ui/LazyImage';

function autoBannerUrl(name: string) {
  // Use company name as seed so the same company always gets the same image
  const seed = encodeURIComponent((name || 'company').toLowerCase().replace(/\s+/g, '-'));
  return `https://picsum.photos/seed/${seed}/1200/400`;
}

// Deterministic banner gradient fallback (used if photo fails to load)
function autoBannerGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const hue1 = Math.abs(hash % 360);
  const hue2 = (hue1 + 45) % 360;
  return `linear-gradient(135deg, hsl(${hue1},65%,45%), hsl(${hue2},70%,35%))`;
}

export default function CompanyProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user, profile: authProfile } = useAuth();
  const navigate = useNavigate();
  useNow(); // re-render every 5 min so timeAgo labels stay current
  const [company, setCompany] = useState<CompanyData>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isSeeker = authProfile?.role === 'job_seeker';
  const isOwnProfile = user?.id === id;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    
    // Check for dummy company fallback
    const dummyKey = Object.keys(DUMMY_COMPANY_PROFILES).find(k => DUMMY_COMPANY_PROFILES[k].employer_id === id);
    if (dummyKey) {
      const d = DUMMY_COMPANY_PROFILES[dummyKey];
      setCompany({
        id: d.employer_id,
        full_name: d.profiles.company_name,
        company_name: d.profiles.company_name,
        company_website: d.website,
        company_description: d.description,
        avatar_url: d.logo_url,
        banner_url: d.banner_url,
        location: d.location,
        employee_count: d.employee_count,
        founded_year: d.founded_year,
        created_at: new Date().toISOString()
      } as any);
      setJobs(DUMMY_JOBS as any[]);
      setTotalJobs(DUMMY_JOBS.length);
      setPage(1);
      setLoading(false);
      return;
    }

    const promises: [ReturnType<typeof getCompanyProfile>, ReturnType<typeof getCompanyJobs>, Promise<Set<string>> | Promise<null>] = [
      getCompanyProfile(id),
      getCompanyJobs(id, 1),
      user && isSeeker ? getFollowedCompanyIds() : Promise.resolve(null),
    ];
    Promise.all(promises)
      .then(([c, { jobs: j, count }, followedIds]) => {
        if (!c) { setNotFound(true); return; }
        setCompany(c);
        setJobs(j);
        setTotalJobs(count);
        setPage(1);
        if (followedIds) setIsFollowing((followedIds as Set<string>).has(id));
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id, user, isSeeker]);

  const handleToggleFollow = async () => {
    if (!user) return;
    setFollowLoading(true);
    try {
      if (isFollowing) {
        await unfollowCompany(id!);
        setIsFollowing(false);
        toast.success(`Unfollowed ${company?.company_name || 'company'}`);
      } else {
        await followCompany(id!);
        setIsFollowing(true);
        toast.success(`Following ${company?.company_name || 'company'} — you'll be notified of new jobs!`);
      }
    } catch {
      toast.error('Failed to update follow status');
    } finally {
      setFollowLoading(false);
    }
  };

  const loadPage = async (p: number) => {
    if (!id) return;
    setJobsLoading(true);
    try {
      const { jobs: j, count } = await getCompanyJobs(id, p);
      setJobs(j);
      setTotalJobs(count);
      setPage(p);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setJobsLoading(false);
    }
  };

  const totalPages = Math.ceil(totalJobs / PAGE_SIZE);

  /* ── Not found ── */
  if (!loading && notFound) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center px-4">
          <Building2 className="h-16 w-16 text-muted-foreground/20" />
          <h1 className="text-xl font-bold">Company not found</h1>
          <p className="text-sm text-muted-foreground">This company profile doesn't exist or has been removed.</p>
          <Link to="/jobs"><Button size="sm">Browse Jobs</Button></Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageMeta
        title={`${company?.company_name ?? 'Company'} | Employer Profile | 360JobAI`}
        description={`View ${company?.company_name ?? 'this company'}'s profile on 360JobAI — open jobs, company culture, location, and hiring details. Apply to ${company?.company_name ?? 'top companies'} in India.`}
        keywords={`${company?.company_name ?? ''}, company jobs India, employer profile, hire in India, 360JobAI`}
        url={`https://360jobai.com/company/${company?.id ?? ''}`}
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Jobs', url: 'https://360jobai.com/jobs' },
          { name: company?.company_name ?? 'Company' },
        ])}
      />
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-8">

        {/* Back */}
        <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground -ml-1" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>

        {/* Hero card */}
        <Card className="border border-border overflow-hidden">
          {/* Banner */}
          <div className="h-32 md:h-44 relative overflow-hidden">
            {(() => {
              const companyName = company?.company_name || company?.full_name || 'Company';
              const bannerSrc = company?.banner_url || autoBannerUrl(companyName);
              const gradient = autoBannerGradient(companyName);
              return (
                <img
                  src={bannerSrc}
                  alt={`${companyName} banner`}
                  className="absolute inset-0 w-full h-full object-cover"
                  onError={e => {
                    // Fallback to gradient if photo fails
                    const el = e.currentTarget;
                    el.style.display = 'none';
                    const parent = el.parentElement;
                    if (parent && !parent.querySelector('.banner-gradient')) {
                      const div = document.createElement('div');
                      div.className = 'banner-gradient absolute inset-0';
                      div.style.background = gradient;
                      // dot overlay
                      const overlay = document.createElement('div');
                      overlay.className = 'absolute inset-0 opacity-10';
                      overlay.style.backgroundImage = 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)';
                      overlay.style.backgroundSize = '20px 20px';
                      div.appendChild(overlay);
                      parent.appendChild(div);
                    }
                  }}
                />
              );
            })()}
          </div>

          <CardContent className="px-6 pb-6">
            {/* Logo + name row */}
            <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-10 md:-mt-12 mb-5">
              {loading ? (
                <Skeleton className="h-20 w-20 rounded-xl bg-muted shrink-0" />
              ) : (
                <div className="h-20 w-20 shrink-0 rounded-xl border-4 border-background bg-card shadow-md flex items-center justify-center overflow-hidden text-primary font-bold text-2xl">
                  {company?.avatar_url
                    ? <LazyImage src={company.avatar_url} alt={company.company_name || ''} className="h-full w-full object-cover" />
                    : <LazyImage
                        src={autoLogoUrl(company?.company_name || company?.full_name || 'Company')}
                        alt={company?.company_name || 'Company logo'}
                        className="h-full w-full object-cover"
                      />
                  }
                </div>
              )}
              <div className="flex-1 min-w-0 pt-2 md:pt-0">
                {loading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-7 w-48 bg-muted" />
                    <Skeleton className="h-4 w-32 bg-muted" />
                  </div>
                ) : (
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <h1 className="text-2xl font-bold text-balance">{company?.company_name || company?.full_name}</h1>
                      {company?.location && (
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />{company.location}
                        </p>
                      )}
                    </div>
                    {company?.company_website && (
                      <a href={company.company_website} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs shrink-0">
                          <Globe className="h-3.5 w-3.5" /> Visit Website
                          <ExternalLink className="h-3 w-3 opacity-60" />
                        </Button>
                      </a>
                    )}
                    {/* Follow button — only for seekers, not own profile */}
                    {user && isSeeker && !isOwnProfile && (
                      <Button
                        size="sm"
                        variant={isFollowing ? 'secondary' : 'default'}
                        className="gap-1.5 h-8 text-xs shrink-0"
                        disabled={followLoading}
                        onClick={handleToggleFollow}
                      >
                        {isFollowing
                          ? <><UserCheck className="h-3.5 w-3.5" /> Following</>
                          : <><Bell className="h-3.5 w-3.5" /> Follow</>}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Stats chips */}
            {loading ? (
              <div className="flex gap-3">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-9 w-28 rounded-lg bg-muted" />)}
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                  <Briefcase className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground leading-none mb-0.5">Open Roles</p>
                    <p className="text-sm font-semibold tabular-nums">{totalJobs.toLocaleString()}</p>
                  </div>
                </div>
                {company?.employee_count && (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                    <Users className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground leading-none mb-0.5">Employees</p>
                      <p className="text-sm font-semibold tabular-nums">{formatEmployeeCount(company.employee_count)}</p>
                    </div>
                  </div>
                )}
                {company?.founded_year && (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                    <Calendar className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground leading-none mb-0.5">Founded</p>
                      <p className="text-sm font-semibold tabular-nums">{company.founded_year}</p>
                    </div>
                  </div>
                )}
                {company?.location && (
                  <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2">
                    <MapPin className="h-4 w-4 text-primary shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground leading-none mb-0.5">HQ</p>
                      <p className="text-sm font-semibold truncate max-w-[140px]">{company.location}</p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* About */}
        {(loading || company?.company_description) && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" /> About
            </h2>
            {loading
              ? <div className="space-y-2"><Skeleton className="h-4 w-full bg-muted" /><Skeleton className="h-4 w-4/5 bg-muted" /><Skeleton className="h-4 w-2/3 bg-muted" /></div>
              : <p className="text-sm text-muted-foreground leading-relaxed text-pretty">{company?.company_description}</p>
            }
          </div>
        )}

        {/* Open Jobs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-primary" />
              Open Positions
              {!loading && (
                <Badge variant="secondary" className="text-xs">{totalJobs.toLocaleString()}</Badge>
              )}
            </h2>
          </div>

          {loading || jobsLoading ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {[...Array(6)].map((_, i) => (
                <Card key={i}><CardContent className="p-4">
                  <Skeleton className="h-24 w-full bg-muted" />
                </CardContent></Card>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <Card className="border border-border">
              <CardContent className="py-16 text-center">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground/20 mb-3" />
                <p className="font-medium">No open positions right now</p>
                <p className="text-sm text-muted-foreground mt-1">Check back soon — new roles are added regularly.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {jobs.map(job => {
                  const salary = formatSalary(job.salary_min, job.salary_max);
                  return (
                    <Link key={job.id} to={`/jobs/${job.slug || job.id}`} className="group block">
                      <Card className="h-full border border-border hover:border-primary/40 hover:shadow-hover transition-all duration-150">
                        <CardContent className="p-4 flex flex-col gap-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-semibold text-sm leading-snug text-balance line-clamp-2 group-hover:text-primary transition-colors">
                              {job.title}
                            </h3>
                            <ChevronRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary shrink-0 mt-0.5 transition-colors" />
                          </div>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-primary/60 shrink-0" />{job.location}
                            </span>
                            {salary && (
                              <span className="flex items-center gap-1 text-foreground font-medium">
                                <IndianRupee className="h-3 w-3 text-warning shrink-0" />{salary}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center justify-between mt-auto">
                            <div className="flex gap-1 flex-wrap">
                              <Badge variant="secondary" className="text-[11px] px-1.5">{job.category}</Badge>
                              <Badge variant="outline" className="text-[11px] px-1.5 capitalize">{job.experience_level}</Badge>
                            </div>
                            <span className="text-[11px] text-muted-foreground flex items-center gap-1 shrink-0">
                              <Clock className="h-3 w-3" />{jobAgeLabel(job.created_at)}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2">
                  <Button
                    variant="outline" size="sm" className="h-8 gap-1 text-xs"
                    disabled={page <= 1 || jobsLoading}
                    onClick={() => loadPage(page - 1)}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Prev
                  </Button>
                  <span className="text-xs text-muted-foreground tabular-nums px-2">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline" size="sm" className="h-8 gap-1 text-xs"
                    disabled={page >= totalPages || jobsLoading}
                    onClick={() => loadPage(page + 1)}
                  >
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </MainLayout>
  );
}
