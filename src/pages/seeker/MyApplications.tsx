import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link } from 'react-router-dom';
import { BookOpen, MapPin, IndianRupee, ChevronLeft, ChevronRight, AlertCircle, CalendarDays } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getMyApplications, withdrawApplication } from '@/lib/api';
import type { Application } from '@/types/types';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import BookInterviewDialog from '@/components/BookInterviewDialog';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-warning/15 text-warning border-warning/30',
  reviewed: 'bg-primary/15 text-primary border-primary/30',
  shortlisted: 'bg-success/15 text-success border-success/30',
  rejected: 'bg-destructive/15 text-destructive border-destructive/30',
  withdrawn: 'bg-muted text-muted-foreground border-border',
};

const PAGE_SIZE = 12;

function formatSalary(min: number | null | undefined, max: number | null | undefined) {
  if (!min && !max) return null;
  const fmt = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  return min ? `${fmt(min)}+` : `up to ${fmt(max!)}`;
}

export default function MyApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [bookingApp, setBookingApp] = useState<Application | null>(null);

  const load = async (p = 1) => {
    if (!user) return;
    setLoading(true);
    try {
      const { applications: apps, count } = await getMyApplications(user.id, p);
      setApplications(apps);
      setTotal(count);
      setPage(p);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(1); }, [user]);

  const handleWithdraw = async (id: string) => {
    try {
      await withdrawApplication(id);
      toast.success('Application withdrawn');
      setApplications(prev => prev.map(a => a.id === id ? { ...a, status: 'withdrawn' } : a));
    } catch { toast.error('Failed to withdraw application'); }
  };

  const filtered = statusFilter === 'all' ? applications : applications.filter(a => a.status === statusFilter);
  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <DashboardLayout>
      <PageMeta title="My Applications | 360JobAI" description="Track all your job applications, interview status, and hiring pipeline in one place." />
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">My Applications</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{total} total applications</p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-44 h-9"><SelectValue placeholder="Filter by status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="reviewed">Reviewed</SelectItem>
              <SelectItem value="shortlisted">Shortlisted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="withdrawn">Withdrawn</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 bg-muted" /></CardContent></Card>)}
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-16 text-center">
              <BookOpen className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" />
              <h3 className="font-semibold mb-1">No applications yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Start applying to jobs to see them here.</p>
              <Link to="/jobs"><Button size="sm">Browse Jobs</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map(app => {
              const job = app.jobs;
              const salary = formatSalary(job?.salary_min, job?.salary_max);
              const canWithdraw = app.status === 'pending' || app.status === 'reviewed';
              return (
                <Card key={app.id} className="border border-border hover:shadow-card transition-shadow">
                  <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-primary/10 text-primary font-bold text-sm">
                        {((job?.profiles?.company_name || job?.title || 'C'))[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{job?.title || 'Job Position'}</p>
                        <p className="text-xs text-muted-foreground">{job?.profiles?.company_name || 'Company'}</p>
                        <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-xs text-muted-foreground">
                          {job?.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>}
                          {salary && <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />{salary}</span>}
                          <span>Applied {new Date(app.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium capitalize ${STATUS_COLORS[app.status] || ''}`}>
                        {app.status}
                      </span>
                      {app.status === 'shortlisted' && (
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => setBookingApp(app)}
                        >
                          <CalendarDays className="h-3 w-3" />Book Interview
                        </Button>
                      )}
                      {job?.id && (
                        <Link to={`/jobs/${job.slug || job.id}`}>
                          <Button variant="outline" size="sm" className="h-7 text-xs">View Job</Button>
                        </Link>
                      )}
                      {canWithdraw && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive hover:text-destructive">Withdraw</Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
                              <AlertDialogDescription>This will mark your application as withdrawn. This action cannot be undone.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleWithdraw(app.id)} className="bg-destructive text-destructive-foreground">Withdraw</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => load(page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => load(page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {/* Book Interview Dialog — shown when applicant clicks "Book Interview" on a shortlisted app */}
      {bookingApp && (
        <BookInterviewDialog
          open={!!bookingApp}
          onOpenChange={open => { if (!open) setBookingApp(null); }}
          jobId={bookingApp.jobs?.id ?? ''}
          jobTitle={bookingApp.jobs?.title ?? 'Position'}
          applicationId={bookingApp.id}
          companyName={bookingApp.jobs?.profiles?.company_name ?? undefined}
        />
      )}
    </DashboardLayout>
  );
}
