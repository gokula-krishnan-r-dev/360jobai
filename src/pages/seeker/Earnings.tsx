import React, { useCallback, useEffect, useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  IndianRupee, CheckCircle2, Clock, Hourglass, TrendingUp,
  Briefcase, RefreshCw, FileText, ExternalLink, Banknote, ArrowUpRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { timeAgo } from '@/lib/timeAgo';

interface EarningRow {
  id: string;
  task_title: string;
  task_company: string;
  task_category: string;
  task_reward: number;
  status: string;
  payment_status: string;
  proof_submitted_at: string | null;
  created_at: string;
}

interface WithdrawalRow {
  id: string;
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
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  under_review:    { label: 'Under Review',    cls: 'bg-amber-500/15 text-amber-600 border-amber-300' },
  approved:        { label: 'Approved',        cls: 'bg-success/15 text-success border-emerald-300' },
  proof_submitted: { label: 'Proof Submitted', cls: 'bg-blue-500/15 text-blue-600 border-blue-300' },
  rejected:        { label: 'Rejected',        cls: 'bg-destructive/15 text-destructive border-red-300' },
  paid:            { label: 'Paid',            cls: 'bg-yellow-500/15 text-yellow-600 border-yellow-300' },
};

const WITHDRAWAL_STATUS: Record<string, { label: string; cls: string }> = {
  pending:  { label: 'Pending',   cls: 'bg-amber-500/15 text-amber-600 border-amber-300' },
  approved: { label: 'Approved',  cls: 'bg-success/15 text-success border-emerald-300' },
  rejected: { label: 'Rejected',  cls: 'bg-destructive/15 text-destructive border-red-300' },
  paid:     { label: 'Paid Out',  cls: 'bg-yellow-500/15 text-yellow-600 border-yellow-300' },
};

function StatCard({ icon, label, value, sub, highlight }: {
  icon: React.ReactNode; label: string; value: string; sub?: string; highlight?: boolean;
}) {
  return (
    <Card className={highlight ? 'border-primary/40 bg-primary/5' : ''}>
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`shrink-0 h-11 w-11 rounded-xl flex items-center justify-center ${highlight ? 'bg-primary/15' : 'bg-muted'}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground font-medium">{label}</p>
          <p className={`text-xl font-bold tracking-tight ${highlight ? 'text-primary' : 'text-foreground'}`}>{value}</p>
          {sub && <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function EarningCard({ row }: { row: EarningRow }) {
  const cfg = STATUS_LABEL[row.status] ?? STATUS_LABEL.under_review;
  const isPaid = row.status === 'paid';
  return (
    <Card className={`overflow-hidden transition-shadow hover:shadow-sm ${isPaid ? 'border-yellow-300/50' : ''}`}>
      <CardContent
        className="p-4 border-l-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        style={{ borderLeftColor: isPaid ? 'hsl(48 96% 53%)' : row.status === 'rejected' ? 'hsl(var(--destructive))' : 'hsl(var(--border))' }}
      >
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold truncate">{row.task_title}</p>
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.cls}`}>{cfg.label}</Badge>
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span>{row.task_company}</span>
            <span>·</span>
            <span>{row.task_category}</span>
            <span>·</span>
            <span className="flex items-center gap-0.5"><Clock className="h-3 w-3" />{timeAgo(row.created_at)}</span>
            {row.proof_submitted_at && (
              <>
                <span>·</span>
                <span className="flex items-center gap-0.5 text-blue-600">
                  <FileText className="h-3 w-3" />Proof {timeAgo(row.proof_submitted_at)}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-2">
          <span className={`flex items-center gap-0.5 text-sm font-bold ${isPaid ? 'text-yellow-600' : 'text-muted-foreground'}`}>
            <IndianRupee className="h-3.5 w-3.5" />{row.task_reward}
          </span>
          {isPaid && <CheckCircle2 className="h-4 w-4 text-yellow-500" />}
        </div>
      </CardContent>
    </Card>
  );
}

function WithdrawalCard({ row }: { row: WithdrawalRow }) {
  const cfg = WITHDRAWAL_STATUS[row.status] ?? WITHDRAWAL_STATUS.pending;
  return (
    <Card>
      <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4"
        style={{ borderLeftColor: row.status === 'paid' ? 'hsl(48 96% 53%)' : row.status === 'rejected' ? 'hsl(var(--destructive))' : 'hsl(var(--border))' }}
      >
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold flex items-center gap-1">
              <IndianRupee className="h-3.5 w-3.5" />{Number(row.amount).toLocaleString()}
            </span>
            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.cls}`}>{cfg.label}</Badge>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 capitalize">{row.method}</Badge>
          </div>
          <div className="text-xs text-muted-foreground space-y-0.5">
            {row.method === 'upi' && row.upi_id && <p>UPI: {row.upi_id}</p>}
            {row.method === 'bank' && row.account_number && (
              <p>{row.bank_name} · A/C {row.account_number} · IFSC {row.ifsc_code}</p>
            )}
            {row.account_name && <p>Beneficiary: {row.account_name}</p>}
            {row.rejection_reason && <p className="text-destructive">Reason: {row.rejection_reason}</p>}
            {row.admin_notes && <p className="text-muted-foreground/70">Note: {row.admin_notes}</p>}
          </div>
        </div>
        <div className="shrink-0 text-xs text-muted-foreground text-right space-y-0.5">
          <p>Requested {timeAgo(row.created_at)}</p>
          {row.processed_at && <p className="text-success">Processed {timeAgo(row.processed_at)}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

/* ── Withdrawal request dialog ───────────────────────────── */
function WithdrawDialog({ availableBalance, onSuccess }: { availableBalance: number; onSuccess: () => void }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState('upi');
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setAmount(''); setUpiId(''); setAccountName('');
    setAccountNumber(''); setIfscCode(''); setBankName('');
    setMethod('upi');
  };

  const handleSubmit = async () => {
    if (!user) return;
    const amt = parseInt(amount, 10);
    if (!amt || amt < 100) { toast.error('Minimum withdrawal is ₹100.'); return; }
    if (amt > availableBalance) { toast.error(`You only have ₹${availableBalance} available.`); return; }
    if (method === 'upi' && !upiId.trim()) { toast.error('Please enter your UPI ID.'); return; }
    if (method === 'bank' && (!accountNumber.trim() || !ifscCode.trim() || !bankName.trim())) {
      toast.error('Please fill in all bank details.'); return;
    }
    if (!accountName.trim()) { toast.error('Please enter the beneficiary name.'); return; }

    setSubmitting(true);
    try {
      const payload: any = {
        user_id: user.id,
        amount: amt,
        method,
        account_name: accountName.trim(),
        ...(method === 'upi'  ? { upi_id: upiId.trim() } : {}),
        ...(method === 'bank' ? {
          account_number: accountNumber.trim(),
          ifsc_code: ifscCode.trim(),
          bank_name: bankName.trim(),
        } : {}),
      };
      const { error } = await supabase.from('withdrawal_requests').insert(payload);
      if (error) throw error;
      toast.success('Withdrawal request submitted! Admin will process it within 24–48 hours.');
      setOpen(false);
      reset();
      onSuccess();
    } catch (e: any) {
      toast.error(e.message || 'Failed to submit withdrawal request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Button
        size="sm"
        className="gap-2 bg-primary hover:bg-primary/90"
        onClick={() => setOpen(true)}
        disabled={availableBalance < 100}
        title={availableBalance < 100 ? 'Minimum balance of ₹100 required to withdraw' : undefined}
      >
        <ArrowUpRight className="h-4 w-4" /> Withdraw
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Banknote className="h-5 w-5 text-primary" /> Request Withdrawal
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Available balance banner */}
            <div className="rounded-xl bg-primary/5 border border-primary/20 px-4 py-3 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Available balance</span>
              <span className="text-lg font-bold text-primary flex items-center gap-0.5">
                <IndianRupee className="h-4 w-4" />{availableBalance.toLocaleString()}
              </span>
            </div>

            {/* Amount */}
            <div className="space-y-1.5">
              <Label>Amount (₹) <span className="text-muted-foreground font-normal text-xs">— min ₹100</span></Label>
              <Input
                type="number"
                min={100}
                max={availableBalance}
                placeholder="e.g. 500"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>

            {/* Method */}
            <div className="space-y-1.5">
              <Label>Payment Method</Label>
              <Select value={method} onValueChange={setMethod}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="upi">UPI</SelectItem>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="paytm">Paytm</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* UPI */}
            {method === 'upi' && (
              <div className="space-y-1.5">
                <Label>UPI ID</Label>
                <Input placeholder="yourname@upi" value={upiId} onChange={e => setUpiId(e.target.value)} />
              </div>
            )}

            {/* Paytm */}
            {method === 'paytm' && (
              <div className="space-y-1.5">
                <Label>Paytm Number</Label>
                <Input placeholder="10-digit mobile number" value={upiId} onChange={e => setUpiId(e.target.value)} />
              </div>
            )}

            {/* Bank */}
            {method === 'bank' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Bank Name</Label>
                  <Input placeholder="e.g. HDFC Bank" value={bankName} onChange={e => setBankName(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Account Number</Label>
                  <Input placeholder="Account number" value={accountNumber} onChange={e => setAccountNumber(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>IFSC Code</Label>
                  <Input placeholder="e.g. HDFC0001234" value={ifscCode} onChange={e => setIfscCode(e.target.value)} />
                </div>
              </div>
            )}

            {/* Account holder name */}
            <div className="space-y-1.5">
              <Label>Account Holder Name</Label>
              <Input placeholder="Full name as on account" value={accountName} onChange={e => setAccountName(e.target.value)} />
            </div>

            <p className="text-xs text-muted-foreground">
              Withdrawals are processed within 24–48 hours on business days. Minimum ₹100.
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => { setOpen(false); reset(); }} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={submitting} className="gap-2">
              {submitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : <ArrowUpRight className="h-4 w-4" />}
              {submitting ? 'Submitting…' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ── Main Page ────────────────────────────────────────────── */
export default function EarningsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState<EarningRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [{ data: earningsData, error: earningsErr }, { data: wdData, error: wdErr }] = await Promise.all([
        supabase
          .from('live_marketplace_applications')
          .select('id,task_title,task_company,task_category,task_reward,status,payment_status,proof_submitted_at,created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(200),
        supabase
          .from('withdrawal_requests')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(100),
      ]);
      if (earningsErr) throw earningsErr;
      if (wdErr) throw wdErr;
      setRows((earningsData ?? []) as EarningRow[]);
      setWithdrawals((wdData ?? []) as WithdrawalRow[]);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load earnings');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  // Stats
  const totalPaid       = rows.filter(r => r.status === 'paid').reduce((s, r) => s + r.task_reward, 0);
  const totalPending    = rows.filter(r => ['under_review','approved','proof_submitted'].includes(r.status)).reduce((s, r) => s + r.task_reward, 0);
  const paidCount       = rows.filter(r => r.status === 'paid').length;
  const pendingCount    = rows.filter(r => r.status === 'proof_submitted').length;
  const totalWithdrawn  = withdrawals.filter(w => w.status === 'paid').reduce((s, w) => s + Number(w.amount), 0);
  const availableBalance = totalPaid - totalWithdrawn;

  const TAB_FILTERS: Record<string, (r: EarningRow) => boolean> = {
    all:      () => true,
    paid:     r => r.status === 'paid',
    pending:  r => ['under_review','approved','proof_submitted'].includes(r.status),
    rejected: r => r.status === 'rejected',
  };
  const filtered = rows.filter(TAB_FILTERS[tab] ?? (() => true));
  const TAB_COUNTS = {
    all:      rows.length,
    paid:     rows.filter(r => r.status === 'paid').length,
    pending:  rows.filter(r => ['under_review','approved','proof_submitted'].includes(r.status)).length,
    rejected: rows.filter(r => r.status === 'rejected').length,
  };

  return (
    <DashboardLayout>
      <PageMeta title="My Earnings | 360JobAI" description="Track your task earnings, pending payments, and payout history." />
      <div className="container max-w-4xl mx-auto px-4 py-8 space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <IndianRupee className="h-6 w-6 text-primary" /> My Earnings
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Track your task rewards, pending payments, and full payout history.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={load} className="gap-2">
              <RefreshCw className="h-4 w-4" /> Refresh
            </Button>
            <WithdrawDialog availableBalance={availableBalance} onSuccess={load} />
          </div>
        </div>

        {/* Stat cards */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({length: 4}).map((_,i) => (
              <Card key={i}><CardContent className="p-5"><Skeleton className="h-14 w-full bg-muted" /></CardContent></Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              icon={<IndianRupee className="h-5 w-5 text-primary" />}
              label="Total Earned"
              value={`₹${totalPaid.toLocaleString()}`}
              sub={`${paidCount} task${paidCount !== 1 ? 's' : ''} paid`}
              highlight
            />
            <StatCard
              icon={<Banknote className="h-5 w-5 text-success" />}
              label="Available to Withdraw"
              value={`₹${availableBalance.toLocaleString()}`}
              sub={`₹${totalWithdrawn.toLocaleString()} already withdrawn`}
            />
            <StatCard
              icon={<Hourglass className="h-5 w-5 text-amber-500" />}
              label="Pending Earnings"
              value={`₹${totalPending.toLocaleString()}`}
              sub={`${pendingCount} proof awaiting check`}
            />
            <StatCard
              icon={<Briefcase className="h-5 w-5 text-muted-foreground" />}
              label="Total Applied"
              value={String(rows.length)}
              sub="all-time task applications"
            />
          </div>
        )}

        {/* Earnings history */}
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" /> Earnings History
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <Tabs value={tab} onValueChange={setTab} className="space-y-4">
              <TabsList className="bg-muted/50 p-1 flex-wrap h-auto gap-1">
                {(['all','paid','pending','rejected'] as const).map(t => (
                  <TabsTrigger key={t} value={t} className="capitalize text-xs">
                    {t === 'all' ? 'All' : t === 'paid' ? 'Paid' : t === 'pending' ? 'In Progress' : 'Rejected'}
                    <Badge className={`ml-1.5 h-4 px-1.5 text-[10px] border-none
                      ${t === 'paid' ? 'bg-yellow-500/20 text-yellow-600' :
                        t === 'pending' ? 'bg-amber-500/20 text-amber-600' :
                        t === 'rejected' ? 'bg-destructive/20 text-destructive' :
                        'bg-muted-foreground/20 text-muted-foreground'}`}>
                      {TAB_COUNTS[t]}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent value={tab} className="m-0 space-y-2">
                {loading ? (
                  Array.from({length: 4}).map((_,i) => (
                    <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full bg-muted" /></CardContent></Card>
                  ))
                ) : filtered.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border py-14 text-center">
                    <IndianRupee className="h-8 w-8 text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground font-medium">No entries here yet</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">
                      {tab === 'paid' ? 'Complete tasks and submit proof to earn rewards.' : 'Apply for tasks in the Live Marketplace.'}
                    </p>
                    <Button variant="outline" size="sm" className="mt-4 gap-2" onClick={() => window.location.assign('/live-marketplace')}>
                      <ExternalLink className="h-3.5 w-3.5" /> Browse Live Marketplace
                    </Button>
                  </div>
                ) : (
                  filtered.map(row => <EarningCard key={row.id} row={row} />)
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Withdrawal history */}
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-base flex items-center gap-2">
              <Banknote className="h-4 w-4 text-primary" /> Withdrawal History
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-2">
            {loading ? (
              Array.from({length: 2}).map((_,i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 w-full bg-muted" /></CardContent></Card>
              ))
            ) : withdrawals.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border py-10 text-center">
                <Banknote className="h-7 w-7 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No withdrawals yet</p>
                <p className="text-xs text-muted-foreground/60 mt-1">Click "Withdraw" above once you have earned ₹100+.</p>
              </div>
            ) : (
              withdrawals.map(w => <WithdrawalCard key={w.id} row={w} />)
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}


