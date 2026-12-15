import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  CheckCircle2, XCircle, Clock, Search, User, IndianRupee,
  Tag, RefreshCw, MessageSquare, Briefcase, ExternalLink, ChevronDown,
  FileText, Eye, BadgeCheck, Banknote,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { timeAgo } from '@/lib/timeAgo';

interface Application {
  id: string;
  user_id: string;
  task_id: string;
  task_title: string;
  task_company: string;
  task_category: string;
  task_reward: number;
  task_type: string;
  status: string;
  created_at: string;
  user_name: string | null;
  user_email: string | null;
  proof_text: string | null;
  proof_file_url: string | null;
  proof_submitted_at: string | null;
  payment_status: string;
}

interface Withdrawal {
  id: string;
  user_id: string;
  amount: number;
  method: string;
  upi_id: string | null;
  account_name: string | null;
  account_number: string | null;
  bank_name: string | null;
  ifsc_code: string | null;
  status: string;
  rejection_reason: string | null;
  admin_notes: string | null;
  processed_at: string | null;
  created_at: string;
  user_name?: string | null;
  user_email?: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  under_review:    { label: 'Under Review',    color: 'bg-amber-500/15 text-amber-600 border-amber-300' },
  approved:        { label: 'Approved',        color: 'bg-success/15 text-success border-emerald-300' },
  proof_submitted: { label: 'Proof Submitted', color: 'bg-blue-500/15 text-blue-600 border-blue-300' },
  rejected:        { label: 'Rejected',        color: 'bg-destructive/15 text-destructive border-red-300' },
  paid:            { label: 'Paid',            color: 'bg-yellow-500/15 text-yellow-600 border-yellow-300' },
};

const WD_STATUS: Record<string, { label: string; color: string }> = {
  pending:  { label: 'Pending',  color: 'bg-amber-500/15 text-amber-600 border-amber-300' },
  approved: { label: 'Approved', color: 'bg-success/15 text-success border-emerald-300' },
  rejected: { label: 'Rejected', color: 'bg-destructive/15 text-destructive border-red-300' },
  paid:     { label: 'Paid Out', color: 'bg-yellow-500/15 text-yellow-600 border-yellow-300' },
};

export default function TaskApplicationsManagement() {
  // Applications state
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('under_review');
  const [actioning, setActioning] = useState<string | null>(null);

  // Withdrawals state
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [wdLoading, setWdLoading] = useState(false);
  const [wdTab, setWdTab] = useState('pending');
  const [mainTab, setMainTab] = useState('applications');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('live_marketplace_applications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;

      const userIds = [...new Set((data ?? []).map(r => r.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);
      const profileMap = new Map((profiles ?? []).map(p => [p.id, p]));

      setApplications((data ?? []).map(r => ({
        ...r,
        user_name:  profileMap.get(r.user_id)?.full_name ?? null,
        user_email: profileMap.get(r.user_id)?.email ?? null,
      })));
    } catch (e: any) {
      toast.error(e.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadWithdrawals = useCallback(async () => {
    setWdLoading(true);
    try {
      const { data, error } = await supabase
        .from('withdrawal_requests')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      if (error) throw error;

      const userIds = [...new Set((data ?? []).map(r => r.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);
      const profileMap = new Map((profiles ?? []).map(p => [p.id, p]));

      setWithdrawals((data ?? []).map(r => ({
        ...r,
        user_name:  profileMap.get(r.user_id)?.full_name ?? null,
        user_email: profileMap.get(r.user_id)?.email ?? null,
      })));
    } catch (e: any) {
      toast.error(e.message || 'Failed to load withdrawals');
    } finally {
      setWdLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (mainTab === 'withdrawals') loadWithdrawals();
  }, [mainTab, loadWithdrawals]);

  const handleAction = async (app: Application, action: 'approved' | 'rejected', rejectionReason?: string) => {
    setActioning(app.id);
    try {
      const { error: updateErr } = await supabase
        .from('live_marketplace_applications')
        .update({ status: action, has_unread_notification: true })
        .eq('id', app.id);
      if (updateErr) throw updateErr;

      const content = action === 'approved'
        ? `✅ Great news! Your application for "${app.task_title}" has been approved by our team. Please complete the task as instructed and submit your work. Payment of ₹${app.task_reward} will be released upon verification. Good luck!`
        : `We've reviewed your application for "${app.task_title}" and unfortunately we're unable to approve it at this time.${
            rejectionReason?.trim() ? `\n\nReason: ${rejectionReason.trim()}` : ''
          }\n\nPlease check other available tasks and apply again. Thank you for your interest!`;

      const { error: msgErr } = await supabase.rpc('admin_send_system_message', {
        p_user_id: app.user_id,
        p_content: content,
      });
      if (msgErr) throw msgErr;

      setApplications(prev => prev.map(a => a.id === app.id ? { ...a, status: action } : a));
      toast.success(`Application ${action === 'approved' ? 'approved' : 'rejected'} — message sent to user.`);
    } catch (e: any) {
      toast.error(e.message || 'Action failed');
    } finally {
      setActioning(null);
    }
  };

  const handleReleasePayment = async (app: Application) => {
    setActioning(app.id);
    try {
      const { error } = await supabase
        .from('live_marketplace_applications')
        .update({ payment_status: 'paid', status: 'paid', has_unread_notification: true })
        .eq('id', app.id);
      if (error) throw error;

      await supabase.rpc('admin_send_system_message', {
        p_user_id: app.user_id,
        p_content: `🎉 Payment of ₹${app.task_reward} for "${app.task_title}" has been released! Thank you for completing the task. Keep up the great work!`,
      });

      setApplications(prev => prev.map(a =>
        a.id === app.id ? { ...a, status: 'paid', payment_status: 'paid' } : a
      ));
      toast.success(`Payment of ₹${app.task_reward} released — user notified.`);
    } catch (e: any) {
      toast.error(e.message || 'Failed to release payment');
    } finally {
      setActioning(null);
    }
  };

  const handleRejectProof = async (app: Application) => {
    setActioning(app.id);
    try {
      const { error } = await supabase
        .from('live_marketplace_applications')
        .update({ status: 'approved', proof_text: null, proof_file_url: null, proof_submitted_at: null })
        .eq('id', app.id);
      if (error) throw error;

      await supabase.rpc('admin_send_system_message', {
        p_user_id: app.user_id,
        p_content: `Your proof of completion for "${app.task_title}" was not accepted. Please review the task requirements and resubmit valid proof. Thank you!`,
      });

      setApplications(prev => prev.map(a =>
        a.id === app.id ? { ...a, status: 'approved', proof_text: null, proof_file_url: null, proof_submitted_at: null } : a
      ));
      toast.success('Proof rejected — user asked to resubmit.');
    } catch (e: any) {
      toast.error(e.message || 'Failed to reject proof');
    } finally {
      setActioning(null);
    }
  };

  const handleWithdrawalAction = async (wd: Withdrawal, action: 'approved' | 'rejected' | 'paid', note?: string) => {
    setActioning(wd.id);
    try {
      const updates: any = {
        status: action,
        ...(note?.trim() ? (action === 'rejected' ? { rejection_reason: note.trim() } : { admin_notes: note.trim() }) : {}),
        ...(action === 'paid' || action === 'approved' ? { processed_at: new Date().toISOString() } : {}),
      };
      const { error } = await supabase.from('withdrawal_requests').update(updates).eq('id', wd.id);
      if (error) throw error;

      const msgMap: Record<string, string> = {
        approved: `✅ Your withdrawal request of ₹${wd.amount} has been approved and will be processed shortly.`,
        paid:     `🎉 ₹${wd.amount} has been transferred to your ${wd.method.toUpperCase()} account. Thank you!`,
        rejected: `Your withdrawal request of ₹${wd.amount} was rejected.${note?.trim() ? ` Reason: ${note.trim()}` : ''} Please contact support if you have questions.`,
      };
      await supabase.rpc('admin_send_system_message', {
        p_user_id: wd.user_id,
        p_content: msgMap[action],
      });

      setWithdrawals(prev => prev.map(w => w.id === wd.id ? { ...w, ...updates } : w));
      toast.success(`Withdrawal ${action} — user notified.`);
    } catch (e: any) {
      toast.error(e.message || 'Action failed');
    } finally {
      setActioning(null);
    }
  };

  const filtered = applications.filter(a => {
    const matchesTab = tab === 'all' || a.status === tab;
    const q = search.toLowerCase();
    const matchesSearch = !q
      || a.task_title.toLowerCase().includes(q)
      || (a.user_name ?? '').toLowerCase().includes(q)
      || a.task_company.toLowerCase().includes(q)
      || a.task_category.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const counts = {
    under_review:    applications.filter(a => a.status === 'under_review').length,
    approved:        applications.filter(a => a.status === 'approved').length,
    proof_submitted: applications.filter(a => a.status === 'proof_submitted').length,
    rejected:        applications.filter(a => a.status === 'rejected').length,
    paid:            applications.filter(a => a.status === 'paid').length,
  };

  const wdFiltered = withdrawals.filter(w => wdTab === 'all' || w.status === wdTab);
  const wdCounts = {
    pending:  withdrawals.filter(w => w.status === 'pending').length,
    approved: withdrawals.filter(w => w.status === 'approved').length,
    paid:     withdrawals.filter(w => w.status === 'paid').length,
    rejected: withdrawals.filter(w => w.status === 'rejected').length,
  };

  return (
    <DashboardLayout>
      <PageMeta
        title="Task Applications | Admin Panel"
        description="Review and approve live marketplace task applications."
      />
      <div className="container max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Briefcase className="h-6 w-6 text-primary" /> Admin Panel
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Approve applications, verify proof, release payments, and process withdrawals.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => { load(); if (mainTab === 'withdrawals') loadWithdrawals(); }} className="gap-2 shrink-0">
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>

        {/* Main tabs: Applications | Withdrawals */}
        <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="applications" className="gap-2">
              <Briefcase className="h-4 w-4" /> Applications
              {counts.under_review + counts.proof_submitted > 0 && (
                <Badge className="h-4 px-1.5 text-[10px] bg-amber-500/20 text-amber-600 border-none">
                  {counts.under_review + counts.proof_submitted}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="gap-2">
              <Banknote className="h-4 w-4" /> Withdrawals
              {wdCounts.pending > 0 && (
                <Badge className="h-4 px-1.5 text-[10px] bg-amber-500/20 text-amber-600 border-none">
                  {wdCounts.pending}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── Applications tab ── */}
          <TabsContent value="applications" className="m-0 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search by task title, user, company…" className="pl-9" value={search} onChange={e => setSearch(e.target.value)} />
            </div>

            <Tabs value={tab} onValueChange={setTab} className="space-y-4">
              <TabsList className="bg-muted/50 p-1 flex-wrap h-auto gap-1">
                <TabsTrigger value="under_review">Pending <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-amber-500/20 text-amber-600 border-none">{counts.under_review}</Badge></TabsTrigger>
                <TabsTrigger value="approved">Approved <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-success/20 text-success border-none">{counts.approved}</Badge></TabsTrigger>
                <TabsTrigger value="proof_submitted">Verify Proof <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-blue-500/20 text-blue-600 border-none">{counts.proof_submitted}</Badge></TabsTrigger>
                <TabsTrigger value="paid">Paid <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-yellow-500/20 text-yellow-600 border-none">{counts.paid}</Badge></TabsTrigger>
                <TabsTrigger value="rejected">Rejected <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-destructive/20 text-destructive border-none">{counts.rejected}</Badge></TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
              <TabsContent value={tab} className="m-0 space-y-3">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <Card key={i}><CardContent className="p-5"><Skeleton className="h-16 w-full bg-muted" /></CardContent></Card>
                  ))
                ) : filtered.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border py-14 text-center">
                    <Briefcase className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground font-medium">No applications found</p>
                  </div>
                ) : (
                  filtered.map(app => (
                    <ApplicationCard
                      key={app.id}
                      app={app}
                      actioning={actioning === app.id}
                      onApprove={() => handleAction(app, 'approved')}
                      onReject={(reason) => handleAction(app, 'rejected', reason)}
                      onReleasePayment={() => handleReleasePayment(app)}
                      onRejectProof={() => handleRejectProof(app)}
                    />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>

          {/* ── Withdrawals tab ── */}
          <TabsContent value="withdrawals" className="m-0 space-y-4">
            <Tabs value={wdTab} onValueChange={setWdTab} className="space-y-4">
              <TabsList className="bg-muted/50 p-1 flex-wrap h-auto gap-1">
                <TabsTrigger value="pending">Pending <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-amber-500/20 text-amber-600 border-none">{wdCounts.pending}</Badge></TabsTrigger>
                <TabsTrigger value="approved">Approved <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-success/20 text-success border-none">{wdCounts.approved}</Badge></TabsTrigger>
                <TabsTrigger value="paid">Paid Out <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-yellow-500/20 text-yellow-600 border-none">{wdCounts.paid}</Badge></TabsTrigger>
                <TabsTrigger value="rejected">Rejected <Badge className="ml-1.5 h-4 px-1.5 text-[10px] bg-destructive/20 text-destructive border-none">{wdCounts.rejected}</Badge></TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
              <TabsContent value={wdTab} className="m-0 space-y-3">
                {wdLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i}><CardContent className="p-5"><Skeleton className="h-16 w-full bg-muted" /></CardContent></Card>
                  ))
                ) : wdFiltered.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border py-14 text-center">
                    <Banknote className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground font-medium">No withdrawal requests found</p>
                  </div>
                ) : (
                  wdFiltered.map(wd => (
                    <WithdrawalAdminCard
                      key={wd.id}
                      wd={wd}
                      actioning={actioning === wd.id}
                      onAction={(action, note) => handleWithdrawalAction(wd, action, note)}
                    />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}


/* ── ApplicationCard ─────────────────────────────────────── */
function ApplicationCard({
  app, actioning, onApprove, onReject, onReleasePayment, onRejectProof,
}: {
  app: Application;
  actioning: boolean;
  onApprove: () => void;
  onReject: (reason: string) => void;
  onReleasePayment: () => void;
  onRejectProof: () => void;
}) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const isPending        = app.status === 'under_review';
  const isProofSubmitted = app.status === 'proof_submitted';
  const isPaid           = app.status === 'paid';
  const statusCfg        = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.under_review;
  const borderColor = isPaid
    ? 'hsl(48 96% 53%)'
    : app.status === 'approved' || isProofSubmitted
    ? 'hsl(var(--success))'
    : app.status === 'rejected'
    ? 'hsl(var(--destructive))'
    : 'hsl(var(--warning))';

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5 border-l-4" style={{ borderLeftColor: borderColor }}>
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-sm truncate">{app.task_title}</h3>
              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${statusCfg.color}`}>{statusCfg.label}</Badge>
              {app.payment_status === 'paid' && (
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-yellow-500/15 text-yellow-600 border-yellow-300">
                  ₹{app.task_reward} Paid
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" />
                <Link to={`/freelancer/${app.user_id}`} target="_blank" rel="noopener noreferrer"
                  className="hover:text-primary hover:underline underline-offset-2 transition-colors flex items-center gap-0.5"
                  onClick={e => e.stopPropagation()}>
                  {app.user_name ?? 'Unknown User'}<ExternalLink className="h-2.5 w-2.5 opacity-60" />
                </Link>
                {app.user_email && <span className="text-muted-foreground/60">({app.user_email})</span>}
              </span>
              <span className="flex items-center gap-1"><Tag className="h-3 w-3" />{app.task_company} · {app.task_category}</span>
              <span className="flex items-center gap-1"><IndianRupee className="h-3 w-3" />{app.task_reward}</span>
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(app.created_at)}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isPending && (
              <>
                <Button size="sm" variant="outline"
                  className={`gap-1.5 transition-colors ${showRejectForm ? 'border-destructive bg-destructive/10 text-destructive' : 'border-destructive/40 text-destructive hover:bg-destructive/10'}`}
                  onClick={() => setShowRejectForm(v => !v)} disabled={actioning}>
                  <XCircle className="h-3.5 w-3.5" /> Reject
                  <ChevronDown className={`h-3 w-3 transition-transform ${showRejectForm ? 'rotate-180' : ''}`} />
                </Button>
                <Button size="sm" className="gap-1.5 bg-success hover:bg-success/90 text-white"
                  onClick={onApprove} disabled={actioning || showRejectForm}>
                  {actioning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  Approve
                </Button>
              </>
            )}
            {isProofSubmitted && (
              <>
                <Button size="sm" variant="outline" className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10"
                  onClick={onRejectProof} disabled={actioning}>
                  <XCircle className="h-3.5 w-3.5" /> Reject Proof
                </Button>
                <Button size="sm" className="gap-1.5 bg-yellow-500 hover:bg-yellow-400 text-white"
                  onClick={onReleasePayment} disabled={actioning}>
                  {actioning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <BadgeCheck className="h-3.5 w-3.5" />}
                  Release ₹{app.task_reward}
                </Button>
              </>
            )}
            {!isPending && !isProofSubmitted && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageSquare className="h-3.5 w-3.5" />
                {isPaid ? 'Payment released' : 'Message sent'}
              </div>
            )}
          </div>
        </div>

        {(isProofSubmitted || (app.proof_submitted_at && isPaid)) && (
          <div className="mt-4 pt-4 border-t border-border space-y-2">
            <p className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-blue-500" /> Proof of Completion
              <span className="text-muted-foreground font-normal ml-1">· submitted {timeAgo(app.proof_submitted_at!)}</span>
            </p>
            {app.proof_text && (
              <p className="text-xs text-muted-foreground bg-muted/50 rounded-lg px-3 py-2 whitespace-pre-wrap">{app.proof_text}</p>
            )}
            {app.proof_file_url && (
              <a href={app.proof_file_url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-primary hover:underline underline-offset-2">
                <Eye className="h-3.5 w-3.5" /> View attachment<ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            )}
          </div>
        )}

        {showRejectForm && isPending && (
          <div className="mt-4 pt-4 border-t border-destructive/20 space-y-3">
            <p className="text-xs font-medium text-destructive flex items-center gap-1.5">
              <XCircle className="h-3.5 w-3.5" /> Rejection reason
              <span className="text-muted-foreground font-normal">(optional)</span>
            </p>
            <Textarea
              placeholder="e.g. Application does not meet the minimum requirements…"
              className="min-h-[80px] text-sm resize-none border-destructive/30 focus-visible:ring-destructive/40"
              value={rejectReason} onChange={e => setRejectReason(e.target.value)} autoFocus
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowRejectForm(false); setRejectReason(''); }} disabled={actioning}>Cancel</Button>
              <Button size="sm" className="gap-1.5 bg-destructive hover:bg-destructive/90 text-white"
                onClick={() => { onReject(rejectReason); setShowRejectForm(false); setRejectReason(''); }} disabled={actioning}>
                {actioning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
                Confirm Rejection
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── WithdrawalAdminCard ─────────────────────────────────── */
function WithdrawalAdminCard({
  wd, actioning, onAction,
}: {
  wd: Withdrawal;
  actioning: boolean;
  onAction: (action: 'approved' | 'rejected' | 'paid', note?: string) => void;
}) {
  const [showReject, setShowReject] = useState(false);
  const [rejectNote, setRejectNote] = useState('');
  const cfg = WD_STATUS[wd.status] ?? WD_STATUS.pending;
  const isPending  = wd.status === 'pending';
  const isApproved = wd.status === 'approved';

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-5 border-l-4"
        style={{ borderLeftColor: wd.status === 'paid' ? 'hsl(48 96% 53%)' : wd.status === 'rejected' ? 'hsl(var(--destructive))' : 'hsl(var(--border))' }}>
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-sm flex items-center gap-0.5">
                <IndianRupee className="h-3.5 w-3.5" />{Number(wd.amount).toLocaleString()}
              </span>
              <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.color}`}>{cfg.label}</Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 capitalize">{wd.method}</Badge>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><User className="h-3 w-3" />{wd.user_name ?? 'Unknown'}{wd.user_email && ` (${wd.user_email})`}</span>
              {wd.method === 'upi' && wd.upi_id && <span>UPI: {wd.upi_id}</span>}
              {wd.method === 'bank' && wd.account_number && <span>{wd.bank_name} · {wd.account_number} · {wd.ifsc_code}</span>}
              {wd.account_name && <span>Name: {wd.account_name}</span>}
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(wd.created_at)}</span>
            </div>
            {wd.rejection_reason && <p className="text-xs text-destructive">Rejection reason: {wd.rejection_reason}</p>}
            {wd.admin_notes && <p className="text-xs text-muted-foreground/70">Note: {wd.admin_notes}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isPending && (
              <>
                <Button size="sm" variant="outline"
                  className={`gap-1.5 ${showReject ? 'border-destructive bg-destructive/10 text-destructive' : 'border-destructive/40 text-destructive hover:bg-destructive/10'}`}
                  onClick={() => setShowReject(v => !v)} disabled={actioning}>
                  <XCircle className="h-3.5 w-3.5" /> Reject
                  <ChevronDown className={`h-3 w-3 transition-transform ${showReject ? 'rotate-180' : ''}`} />
                </Button>
                <Button size="sm" className="gap-1.5 bg-success hover:bg-success/90 text-white"
                  onClick={() => onAction('approved')} disabled={actioning || showReject}>
                  {actioning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                  Approve
                </Button>
              </>
            )}
            {isApproved && (
              <Button size="sm" className="gap-1.5 bg-yellow-500 hover:bg-yellow-400 text-white"
                onClick={() => onAction('paid')} disabled={actioning}>
                {actioning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Banknote className="h-3.5 w-3.5" />}
                Mark Paid Out
              </Button>
            )}
            {wd.status === 'paid' && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-yellow-500" /> Transferred
                {wd.processed_at && ` ${timeAgo(wd.processed_at)}`}
              </span>
            )}
          </div>
        </div>

        {showReject && isPending && (
          <div className="mt-4 pt-4 border-t border-destructive/20 space-y-3">
            <p className="text-xs font-medium text-destructive flex items-center gap-1.5">
              <XCircle className="h-3.5 w-3.5" /> Rejection reason <span className="text-muted-foreground font-normal">(optional)</span>
            </p>
            <Textarea placeholder="e.g. Invalid account details provided…"
              className="min-h-[70px] text-sm resize-none border-destructive/30 focus-visible:ring-destructive/40"
              value={rejectNote} onChange={e => setRejectNote(e.target.value)} autoFocus />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={() => { setShowReject(false); setRejectNote(''); }} disabled={actioning}>Cancel</Button>
              <Button size="sm" className="gap-1.5 bg-destructive hover:bg-destructive/90 text-white"
                onClick={() => { onAction('rejected', rejectNote); setShowReject(false); setRejectNote(''); }} disabled={actioning}>
                {actioning ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
                Confirm Rejection
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

