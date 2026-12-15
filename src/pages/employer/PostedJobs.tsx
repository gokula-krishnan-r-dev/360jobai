import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { BriefcaseBusiness, Plus, Pencil, Trash2, Users, MapPin, FileText, CalendarDays } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAuth } from '@/contexts/AuthContext';
import { getEmployerJobs, createJob, updateJob, deleteJob, getJobApplications, updateApplicationStatus } from '@/lib/api';
import type { Job, Application } from '@/types/types';
import { JOB_CATEGORIES, EXPERIENCE_LEVELS } from '@/types/types';
import { toast } from 'sonner';
import ResumePreviewSheet from '@/components/ResumePreviewSheet';
import ManageSlotsDialog from '@/components/ManageSlotsDialog';

type JobForm = Partial<Omit<Job, 'id' | 'employer_id' | 'created_at' | 'updated_at' | 'profiles'>>;

const EMPTY_FORM: JobForm = {
  title: '', description: '', requirements: '', salary_min: undefined, salary_max: undefined,
  location: '', category: 'Technology', experience_level: 'mid', status: 'active',
};

const STATUS_BADGE: Record<string, string> = {
  active: 'bg-success/15 text-success border-success/30',
  closed: 'bg-muted text-muted-foreground border-border',
  draft: 'bg-warning/15 text-warning border-warning/30',
};

const APP_STATUS_COLORS: Record<string, string> = {
  pending: 'bg-warning/15 text-warning',
  reviewed: 'bg-primary/15 text-primary',
  shortlisted: 'bg-success/15 text-success',
  rejected: 'bg-destructive/15 text-destructive',
  withdrawn: 'bg-muted text-muted-foreground',
};

export default function PostedJobsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [form, setForm] = useState<JobForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [viewJob, setViewJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [previewApp, setPreviewApp] = useState<Application | null>(null);
  const [slotsJob, setSlotsJob] = useState<Job | null>(null);

  const load = async (p = 1) => {
    if (!user) return;
    setLoading(true);
    try {
      const { jobs: j, count } = await getEmployerJobs(user.id, p);
      setJobs(j); setTotal(count); setPage(p);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(1); }, [user]);

  const openNew = () => { setEditingJob(null); setForm(EMPTY_FORM); setFormOpen(true); };
  const openEdit = (job: Job) => {
    setEditingJob(job);
    setForm({ title: job.title, description: job.description, requirements: job.requirements || '', salary_min: job.salary_min ?? undefined, salary_max: job.salary_max ?? undefined, location: job.location, category: job.category, experience_level: job.experience_level, status: job.status });
    setFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.description || !form.location) { toast.error('Please fill required fields'); return; }
    setSaving(true);
    try {
      if (editingJob) {
        await updateJob(editingJob.id, form);
        toast.success('Job updated');
      } else {
        await createJob({ ...form, employer_id: user?.id });
        toast.success('Job posted successfully!');
      }
      setFormOpen(false);
      load(1);
    } catch { toast.error('Failed to save job'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try { await deleteJob(id); toast.success('Job deleted'); load(page); }
    catch { toast.error('Failed to delete job'); }
  };

  const openApplicants = async (job: Job) => {
    setViewJob(job);
    setAppsLoading(true);
    try { setApplications(await getJobApplications(job.id)); }
    finally { setAppsLoading(false); }
  };

  const handleStatusChange = async (appId: string, status: Application['status']) => {
    try {
      await updateApplicationStatus(appId, status);
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      toast.success('Status updated');
    } catch { toast.error('Failed to update status'); }
  };

  const totalPages = Math.ceil(total / 12);

  return (
    <DashboardLayout>
      <PageMeta title="Posted Jobs | 360JobAI Employer" description="Manage your job listings, review applications, and track hiring progress on 360JobAI." />
      <div className="space-y-6 max-w-5xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Posted Jobs</h1>
            <p className="text-sm text-muted-foreground mt-0.5">{total} total job postings</p>
          </div>
          <Button onClick={openNew} className="gap-2 shrink-0"><Plus className="h-4 w-4" />Post New Job</Button>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-16 bg-muted" /></CardContent></Card>)}</div>
        ) : jobs.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-16 text-center">
              <BriefcaseBusiness className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
              <h3 className="font-semibold mb-2">No jobs posted yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Create your first job posting to start receiving applications.</p>
              <Button onClick={openNew} className="gap-2"><Plus className="h-4 w-4" />Post First Job</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {jobs.map(job => (
              <Card key={job.id} className="border border-border hover:shadow-card transition-shadow">
                <CardContent className="p-4 flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm">{job.title}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${STATUS_BADGE[job.status]}`}>{job.status}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{job.location}</span>
                      <span>{job.category}</span>
                      <span>{new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => openApplicants(job)}>
                      <Users className="h-3.5 w-3.5" />Applicants
                    </Button>
                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setSlotsJob(job)}>
                      <CalendarDays className="h-3.5 w-3.5" />Slots
                    </Button>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => openEdit(job)}><Pencil className="h-3.5 w-3.5" /></Button>
                      </TooltipTrigger>
                      <TooltipContent>Edit job</TooltipContent>
                    </Tooltip>
                    <AlertDialog>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                          </AlertDialogTrigger>
                        </TooltipTrigger>
                        <TooltipContent>Delete job</TooltipContent>
                      </Tooltip>
                      <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this job?</AlertDialogTitle>
                          <AlertDialogDescription>This will permanently delete "{job.title}" and all its applications.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(job.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => load(page - 1)}>Previous</Button>
                <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => load(page + 1)}>Next</Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Job Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editingJob ? 'Edit Job' : 'Post New Job'}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <Label className="text-sm font-normal mb-1.5 block">Job Title *</Label>
                <Input value={form.title || ''} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Senior Software Engineer" className="h-9" />
              </div>
              <div>
                <Label className="text-sm font-normal mb-1.5 block">Location *</Label>
                <Input value={form.location || ''} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="City, Country or Remote" className="h-9" />
              </div>
              <div>
                <Label className="text-sm font-normal mb-1.5 block">Category</Label>
                <Select value={form.category || 'Technology'} onValueChange={v => setForm({ ...form, category: v })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{JOB_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-normal mb-1.5 block">Experience Level</Label>
                <Select value={form.experience_level || 'mid'} onValueChange={v => setForm({ ...form, experience_level: v as Job['experience_level'] })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(EXPERIENCE_LEVELS).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-normal mb-1.5 block">Status</Label>
                <Select value={form.status || 'active'} onValueChange={v => setForm({ ...form, status: v as Job['status'] })}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-sm font-normal mb-1.5 block">Min Salary ($)</Label>
                <Input type="number" value={form.salary_min || ''} onChange={e => setForm({ ...form, salary_min: parseInt(e.target.value) || undefined })} placeholder="60000" className="h-9" />
              </div>
              <div>
                <Label className="text-sm font-normal mb-1.5 block">Max Salary ($)</Label>
                <Input type="number" value={form.salary_max || ''} onChange={e => setForm({ ...form, salary_max: parseInt(e.target.value) || undefined })} placeholder="120000" className="h-9" />
              </div>
              <div className="md:col-span-2">
                <Label className="text-sm font-normal mb-1.5 block">Job Description *</Label>
                <Textarea value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the role, responsibilities, and what you're looking for..." className="min-h-[120px]" />
              </div>
              <div className="md:col-span-2">
                <Label className="text-sm font-normal mb-1.5 block">Requirements</Label>
                <Textarea value={form.requirements || ''} onChange={e => setForm({ ...form, requirements: e.target.value })} placeholder="List required skills, qualifications, and experience..." className="min-h-[90px]" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : editingJob ? 'Update Job' : 'Post Job'}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Applicants Dialog */}
      <Dialog open={!!viewJob} onOpenChange={open => { if (!open) setViewJob(null); }}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>Applicants — {viewJob?.title}</DialogTitle></DialogHeader>
          {appsLoading ? <Skeleton className="h-40 bg-muted" /> : applications.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No applications yet</p>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              {applications.map(app => {
                const p = app.profiles;
                return (
                  <div key={app.id} className="flex items-start gap-3 p-3 rounded-md border border-border">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                        {(p?.full_name || p?.email || 'U')[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{p?.full_name || 'Applicant'}</p>
                      <p className="text-xs text-muted-foreground truncate">{p?.email}</p>
                      {app.cover_letter && <p className="text-xs text-muted-foreground mt-1 line-clamp-2 italic">"{app.cover_letter}"</p>}
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <Select value={app.status} onValueChange={v => handleStatusChange(app.id, v as Application['status'])}>
                        <SelectTrigger className={`h-7 text-xs w-32 border-0 ${APP_STATUS_COLORS[app.status] || ''}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pending</SelectItem>
                          <SelectItem value="reviewed">Reviewed</SelectItem>
                          <SelectItem value="shortlisted">Shortlisted</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs gap-1 px-2"
                        onClick={() => setPreviewApp(app)}
                        disabled={!app.resume_id}
                        title={app.resume_id ? 'View resume' : 'No resume attached'}
                      >
                        <FileText className="h-3 w-3" />
                        {app.resume_id ? 'View Resume' : 'No Resume'}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Resume Preview Sheet */}
      <ResumePreviewSheet
        application={previewApp}
        open={!!previewApp}
        onClose={() => setPreviewApp(null)}
      />

      {/* Manage Interview Slots Dialog */}
      {slotsJob && (
        <ManageSlotsDialog
          open={!!slotsJob}
          onOpenChange={open => { if (!open) setSlotsJob(null); }}
          jobId={slotsJob.id}
          jobTitle={slotsJob.title}
        />
      )}
    </DashboardLayout>
  );
}
