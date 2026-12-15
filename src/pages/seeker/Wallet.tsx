import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Wallet2, ArrowDownToLine, Clock, CheckCircle2, XCircle,
  IndianRupee, Loader2, AlertCircle, RefreshCw, Banknote,
  Smartphone,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { timeAgo } from '@/lib/timeAgo';
import {
  getOrCreateWallet, getMyWithdrawals, submitWithdrawalRequest,
  Wallet as WalletType, WithdrawalRequest, WithdrawalMethod,
} from '@/lib/api';

const MIN_WITHDRAWAL = 100;
const MAX_WITHDRAWAL = 50000;

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:    { label: 'Pending',    color: 'bg-warning/15 text-warning border-warning/30',   icon: <Clock className="h-3 w-3" /> },
  processing: { label: 'Processing', color: 'bg-primary/15 text-primary border-primary/30',     icon: <Loader2 className="h-3 w-3 animate-spin" /> },
  approved:   { label: 'Approved',   color: 'bg-success/15 text-success border-success/30', icon: <CheckCircle2 className="h-3 w-3" /> },
  rejected:   { label: 'Rejected',   color: 'bg-destructive/15 text-destructive border-destructive/30',  icon: <XCircle className="h-3 w-3" /> },
};

function fmt(n: number) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
}

export default function WalletPage() {
  const [wallet, setWallet]   = useState<WalletType | null>(null);
  const [history, setHistory] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [method, setMethod] = useState<WithdrawalMethod>('upi');
  const [amount, setAmount] = useState('');
  const [upiId, setUpiId]   = useState('');
  const [accountName, setAccountName]   = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc]     = useState('');
  const [bankName, setBankName] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [w, h] = await Promise.all([getOrCreateWallet(), getMyWithdrawals()]);
      setWallet(w);
      setHistory(h);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load wallet');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const resetForm = () => {
    setAmount(''); setUpiId(''); setAccountName('');
    setAccountNumber(''); setIfsc(''); setBankName('');
    setMethod('upi');
  };

  const hasPending = history.some(r => r.status === 'pending' || r.status === 'processing');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt < MIN_WITHDRAWAL) {
      toast.error(`Minimum withdrawal is ₹${MIN_WITHDRAWAL}`);
      return;
    }
    if (amt > MAX_WITHDRAWAL) {
      toast.error(`Maximum single withdrawal is ₹${MAX_WITHDRAWAL}`);
      return;
    }
    if (wallet && amt > wallet.balance) {
      toast.error('Amount exceeds available balance');
      return;
    }
    if (method === 'upi' && !upiId.trim()) {
      toast.error('UPI ID is required');
      return;
    }
    if (method === 'bank_transfer') {
      if (!accountName.trim() || !accountNumber.trim() || !ifsc.trim()) {
        toast.error('Account name, number, and IFSC are required');
        return;
      }
    }

    setSubmitting(true);
    try {
      await submitWithdrawalRequest({
        amount: amt,
        method,
        ...(method === 'upi' ? { upi_id: upiId } : {
          account_name: accountName,
          account_number: accountNumber,
          ifsc_code: ifsc,
          bank_name: bankName,
        }),
      });
      toast.success('Withdrawal request submitted! Processing in 1-3 business days.');
      setOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <PageMeta title="My Wallet | 360JobAI" description="Manage your 360JobAI wallet balance, transactions, and rewards points." />
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <Wallet2 className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-xl font-bold text-balance">My Wallet</h1>
            </div>
            <p className="text-sm text-muted-foreground pl-11">
              Track your earnings and request payouts.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={loadData} className="gap-1.5 shrink-0">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>

        {/* Balance cards */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Available balance */}
            <Card className="border-primary/30 bg-primary/5 md:col-span-1">
              <CardContent className="pt-5 pb-5 px-5">
                <p className="text-xs font-medium text-primary uppercase tracking-wide mb-1">Available Balance</p>
                <div className="flex items-end gap-1">
                  <IndianRupee className="h-5 w-5 text-primary mb-0.5" />
                  <span className="text-3xl font-bold text-primary tabular-nums">{fmt(wallet?.balance ?? 0)}</span>
                </div>
                <Button
                  size="sm"
                  className="mt-4 w-full gap-1.5"
                  onClick={() => setOpen(true)}
                  disabled={!wallet || wallet.balance < MIN_WITHDRAWAL || hasPending}
                >
                  <ArrowDownToLine className="h-3.5 w-3.5" />
                  Withdraw
                </Button>
                {hasPending && (
                  <p className="text-xs text-warning mt-2 text-center">Request in progress</p>
                )}
                {!hasPending && wallet && wallet.balance < MIN_WITHDRAWAL && wallet.balance > 0 && (
                  <p className="text-xs text-muted-foreground mt-2 text-center">Min ₹{MIN_WITHDRAWAL} to withdraw</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5 pb-5 px-5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Total Earned</p>
                <div className="flex items-end gap-1">
                  <IndianRupee className="h-4 w-4 text-success mb-0.5" />
                  <span className="text-2xl font-bold tabular-nums">{fmt(wallet?.total_earned ?? 0)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Lifetime earnings credited</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-5 pb-5 px-5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Total Withdrawn</p>
                <div className="flex items-end gap-1">
                  <IndianRupee className="h-4 w-4 text-muted-foreground mb-0.5" />
                  <span className="text-2xl font-bold tabular-nums">{fmt(wallet?.total_withdrawn ?? 0)}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">Successfully paid out</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Info banner */}
        <Card className="border-dashed bg-muted/30">
          <CardContent className="py-3.5 px-5 flex items-start gap-3">
            <AlertCircle className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Withdrawals are processed within <strong>1–3 business days</strong>. Minimum withdrawal is ₹{MIN_WITHDRAWAL}.
              Only one active request allowed at a time. Your balance is credited by the 360JobAI team upon project completion.
            </p>
          </CardContent>
        </Card>

        {/* History */}
        <div>
          <h2 className="text-base font-semibold mb-3">Withdrawal History</h2>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
            </div>
          ) : history.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 flex flex-col items-center gap-2 text-center">
                <Wallet2 className="h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm font-medium text-muted-foreground">No withdrawal requests yet</p>
                <p className="text-xs text-muted-foreground/70">Your requests will appear here once submitted.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {history.map((req) => {
                const st = STATUS_CONFIG[req.status] ?? STATUS_CONFIG.pending;
                return (
                  <Card key={req.id}>
                    <CardContent className="py-3.5 px-5">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-muted mt-0.5">
                          {req.method === 'upi'
                            ? <Smartphone className="h-4 w-4 text-muted-foreground" />
                            : <Banknote className="h-4 w-4 text-muted-foreground" />
                          }
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold">
                              ₹{fmt(req.amount)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              via {req.method === 'upi' ? `UPI (${req.upi_id})` : `Bank (${req.bank_name || req.account_number})`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', st.color)}>
                              {st.icon} {st.label}
                            </span>
                            <span className="text-xs text-muted-foreground tabular-nums">{timeAgo(req.created_at)}</span>
                          </div>
                          {req.rejection_reason && (
                            <p className="text-xs text-destructive mt-1">{req.rejection_reason}</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Withdrawal Dialog */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) resetForm(); }}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader>
            <DialogTitle>Request Withdrawal</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div className="space-y-1.5">
              <Label htmlFor="wd-amount">Amount (₹)</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="wd-amount"
                  type="number"
                  min={MIN_WITHDRAWAL}
                  max={Math.min(MAX_WITHDRAWAL, wallet?.balance ?? 0)}
                  step="1"
                  placeholder={`${MIN_WITHDRAWAL} – ${fmt(Math.min(MAX_WITHDRAWAL, wallet?.balance ?? 0))}`}
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Available: ₹{fmt(wallet?.balance ?? 0)} · Max per request: ₹{fmt(MAX_WITHDRAWAL)}
              </p>
            </div>

            <Separator />

            {/* Method */}
            <div className="space-y-1.5">
              <Label>Payment Method</Label>
              <Tabs value={method} onValueChange={v => setMethod(v as WithdrawalMethod)}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="upi" className="gap-1.5">
                    <Smartphone className="h-3.5 w-3.5" /> UPI
                  </TabsTrigger>
                  <TabsTrigger value="bank_transfer" className="gap-1.5">
                    <Banknote className="h-3.5 w-3.5" /> Bank Transfer
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="upi" className="space-y-3 pt-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="upi-id">UPI ID</Label>
                    <Input
                      id="upi-id"
                      placeholder="yourname@upi"
                      value={upiId}
                      onChange={e => setUpiId(e.target.value)}
                      required={method === 'upi'}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="bank_transfer" className="space-y-3 pt-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5 md:col-span-2">
                      <Label htmlFor="acc-name">Account Holder Name</Label>
                      <Input
                        id="acc-name"
                        placeholder="Full name as per bank"
                        value={accountName}
                        onChange={e => setAccountName(e.target.value)}
                        required={method === 'bank_transfer'}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="acc-no">Account Number</Label>
                      <Input
                        id="acc-no"
                        placeholder="e.g. 012345678901"
                        value={accountNumber}
                        onChange={e => setAccountNumber(e.target.value)}
                        required={method === 'bank_transfer'}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ifsc">IFSC Code</Label>
                      <Input
                        id="ifsc"
                        placeholder="e.g. SBIN0001234"
                        value={ifsc}
                        onChange={e => setIfsc(e.target.value.toUpperCase())}
                        required={method === 'bank_transfer'}
                      />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label htmlFor="bank-name">Bank Name <span className="text-muted-foreground">(optional)</span></Label>
                      <Input
                        id="bank-name"
                        placeholder="e.g. State Bank of India"
                        value={bankName}
                        onChange={e => setBankName(e.target.value)}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="gap-1.5">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowDownToLine className="h-4 w-4" />}
                Submit Request
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
