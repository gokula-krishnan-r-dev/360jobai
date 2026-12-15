import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BriefcaseBusiness, Users, PlusCircle, TrendingUp, ArrowRight, Eye, ShieldCheck, ShieldAlert, Clock, XCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';
import { getEmployerJobs, getJobApplications } from '@/lib/api';
import type { Job } from '@/types/types';
import CompanyLogoUpload from '@/components/CompanyLogoUpload';
import { PushNotificationCard } from '@/components/common/PushNotificationCard';

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-success/15 text-success border-success/30',
  closed: 'bg-muted text-muted-foreground border-border',
  draft: 'bg-warning/15 text-warning border-warning/30',
};

function VerificationBanner({ status }: { status: string | undefined }) {
  if (status === 'verified') return (
    <Card className="border-green-500/40 bg-success/5">
      <CardContent className="p-4 flex items-center gap-3">
        <ShieldCheck className="h-5 w-5 text-success shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-success">Company Verified</p>
          <p className="text-xs text-muted-foreground">You can post jobs and freelance projects.</p>
        </div>
        <Badge className="shrink-0 bg-success/10 text-success border-green-500/30">Verified</Badge>
      </CardContent>
    </Card>
  );
  if (status === 'pending') return (
    <Card className="border-yellow-500/40 bg-yellow-500/5">
      <CardContent className="p-4 flex items-center gap-3">
        <Clock className="h-5 w-5 text-yellow-500 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-warning">Verification Under Review</p>
          <p className="text-xs text-muted-foreground">Our team is reviewing your submission — usually 1–2 business days.</p>
        </div>
        <Badge className="shrink-0 bg-yellow-500/10 text-yellow-600 border-yellow-500/30">Pending</Badge>
      </CardContent>
    </Card>
  );
  if (status === 'rejected') return (
    <Card className="border-destructive/40 bg-destructive/5">
      <CardContent className="p-4 flex items-center gap-3">
        <XCircle className="h-5 w-5 text-destructive shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-destructive">Verification Rejected</p>
          <p className="text-xs text-muted-foreground">Please review and resubmit your verification documents.</p>
        </div>
        <Link to="/employer/verification">
          <Button size="sm" variant="outline" className="shrink-0 h-7 text-xs">Resubmit</Button>
        </Link>
      </CardContent>
    </Card>
  );
  // unverified (default)
  return (
    <Card className="border-border bg-muted/30">
      <CardContent className="p-4 flex items-center gap-3">
        <ShieldAlert className="h-5 w-5 text-muted-foreground shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">Verify Your Company</p>
          <p className="text-xs text-muted-foreground">Complete verification to post freelance projects.</p>
        </div>
        <Link to="/employer/verification">
          <Button size="sm" className="shrink-0 h-7 text-xs">Get Verified</Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default function EmployerDashboard() {
  const { user, profile } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appCounts, setAppCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getEmployerJobs(user.id, 1).then(async ({ jobs: j }) => {
      setJobs(j);
      const counts: Record<string, number> = {};
      await Promise.all(j.slice(0, 5).map(async job => {
        const apps = await getJobApplications(job.id);
        counts[job.id] = apps.length;
      }));
      setAppCounts(counts);
    }).finally(() => setLoading(false));
  }, [user]);

  const totalActive = jobs.filter(j => j.status === 'active').length;
  const totalApps = Object.values(appCounts).reduce((a, b) => a + b, 0);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <DashboardLayout>
      <PageMeta
        title="Employer Dashboard | 360JobAI"
        description="Manage your job postings, review applicants, and track hiring analytics on 360JobAI's employer dashboard."
      />
      <div className="space-y-6 max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-balance">
              {greeting()}, {profile?.company_name || profile?.full_name || 'there'} 👋
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">Your hiring dashboard</p>
          </div>
          <Link to="/employer/jobs/new">
            <Button className="gap-2 shrink-0"><PlusCircle className="h-4 w-4" />Post a Job</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {loading ? [...Array(3)].map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-14 bg-muted" /></CardContent></Card>) : [
            { label: 'Active Jobs', value: totalActive, icon: <BriefcaseBusiness className="h-4 w-4" />, href: '/employer/jobs' },
            { label: 'Total Jobs', value: jobs.length, icon: <TrendingUp className="h-4 w-4" />, href: '/employer/jobs' },
            { label: 'Applications', value: totalApps, icon: <Users className="h-4 w-4" />, href: '/employer/jobs' },
          ].map(stat => (
            <Link key={stat.label} to={stat.href}>
              <Card className="h-full border border-border hover:shadow-hover transition-shadow cursor-pointer">
                <CardContent className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{stat.label}</span>
                    <div className="text-primary">{stat.icon}</div>
                  </div>
                  <span className="text-xl font-bold">{stat.value}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Company logo upload card */}
        <Card className="border border-border">
          <CardContent className="p-5">
            <div className="flex flex-col md:flex-row md:items-center gap-5">
              <CompanyLogoUpload
                userId={user!.id}
                currentLogoUrl={profile?.avatar_url}
                companyName={profile?.company_name}
                onUploaded={url => { /* AuthContext will refresh on next load */ void url; }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{profile?.company_name || 'Your Company'}</p>
                <p className="text-xs text-muted-foreground mt-0.5 text-pretty">
                  {profile?.avatar_url
                    ? 'Your logo appears on all job cards. Click to upload a new one.'
                    : 'Upload your company logo — it appears on every job card and the job detail page.'}
                </p>
                {!profile?.company_name && (
                  <Link to="/profile" className="inline-block mt-2">
                    <Button size="sm" variant="outline" className="h-7 text-xs">Complete Company Profile</Button>
                  </Link>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Verification status banner */}
        <VerificationBanner status={profile?.verification_status} />
        {!loading && <PushNotificationCard />}

        {/* Profile completion */}
        {!profile?.company_name && !loading && (
          <Card className="border border-warning/30 bg-warning/10">
            <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
              <div className="flex-1">
                <p className="text-sm font-medium text-warning">Complete your company profile</p>
                <p className="text-xs text-warning mt-0.5">Add your company name and description to attract more candidates.</p>
              </div>
              <Link to="/profile" className="shrink-0">
                <Button size="sm" className="bg-warning hover:bg-warning/80 text-white h-8 text-xs">Update Profile</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Recent Jobs */}
        <Card className="border border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2"><BriefcaseBusiness className="h-4 w-4 text-primary" />Recent Job Postings</CardTitle>
            <Link to="/employer/jobs"><Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-primary">Manage<ArrowRight className="h-3 w-3" /></Button></Link>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {loading ? <Skeleton className="h-48 bg-muted" /> : jobs.length === 0 ? (
              <div className="text-center py-10">
                <BriefcaseBusiness className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
                <p className="text-sm text-muted-foreground mb-3">No jobs posted yet.</p>
                <Link to="/employer/jobs/new"><Button size="sm" className="gap-1.5"><PlusCircle className="h-4 w-4" />Post First Job</Button></Link>
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.slice(0, 5).map(job => (
                  <div key={job.id} className="flex flex-col md:flex-row md:items-center gap-3 p-3 rounded-md border border-border hover:bg-muted/30 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{job.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{job.location} · {job.category}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap md:justify-end">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />{appCounts[job.id] || 0}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${STATUS_BADGE[job.status] || ''}`}>{job.status}</span>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link to="/employer/jobs"><Button variant="ghost" size="sm" className="h-7 w-7 p-0"><Eye className="h-3.5 w-3.5" /></Button></Link>
                        </TooltipTrigger>
                        <TooltipContent>View jobs</TooltipContent>
                      </Tooltip>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
