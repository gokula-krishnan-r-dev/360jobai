import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import {
  Shield, Key, CreditCard, Brain, Database, AlertTriangle,
  CheckCircle2, XCircle, RefreshCw, Lock, Wallet2, IndianRupee,
  Clock, Loader2, Banknote, Smartphone, Check, X, Search, PlusCircle, User,
  Bell,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { timeAgo } from '@/lib/timeAgo';
import { supabase } from '@/db/supabase';
import { getAllWithdrawals, updateWithdrawalStatus, WithdrawalRequest, WithdrawalStatus, creditWalletBalance, searchProfiles, getAppSettings, upsertAppSetting, AppSetting } from '@/lib/api';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Timer, Shuffle, Pin, Send } from 'lucide-react';

interface IntegrationStatus {
  key: string;
  label: string;
  description: string;
  configured: boolean;
  required: boolean;
  category: 'payment' | 'ai' | 'storage' | 'communication';
}

interface ConfigStatus {
  ok: boolean;
  summary: {
    total: number;
    configured: number;
    pending_required: number;
    pending_optional: number;
  };
  integrations: IntegrationStatus[];
}

const WITHDRAWAL_STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending:    { label: 'Pending',    color: 'bg-warning/15 text-warning border-warning/30',        icon: <Clock className="h-3 w-3" /> },
  processing: { label: 'Processing', color: 'bg-primary/15 text-primary border-primary/30',          icon: <Loader2 className="h-3 w-3 animate-spin" /> },
  approved:   { label: 'Approved',   color: 'bg-success/15 text-success border-success/30', icon: <CheckCircle2 className="h-3 w-3" /> },
  rejected:   { label: 'Rejected',   color: 'bg-destructive/15 text-destructive border-destructive/30', icon: <XCircle className="h-3 w-3" /> },
};

function fmt(n: number) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(n);
}

// ── Bid Window Settings Panel ─────────────────────────────────────────────
function BidWindowPanel() {
  const [settings, setSettings] = useState<AppSetting[]>([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);

  const [minMin, setMinMin] = useState(10);
  const [maxMin, setMaxMin] = useState(60);
  const [mode, setMode]     = useState<'random' | 'fixed'>('random');

  const load = useCallback(async () => {
    try {
      const data = await getAppSettings();
      setSettings(data);
      data.forEach(s => {
        if (s.key === 'freelance_expiry_min_minutes') setMinMin(Number(s.value));
        if (s.key === 'freelance_expiry_max_minutes') setMaxMin(Number(s.value));
        if (s.key === 'freelance_expiry_mode')        setMode(String(s.value).replace(/"/g,'') as 'random' | 'fixed');
      });
    } catch { toast.error('Failed to load settings'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    if (minMin >= maxMin) { toast.error('Minimum must be less than maximum'); return; }
    if (minMin < 1)       { toast.error('Minimum must be at least 1 minute'); return; }
    if (maxMin > 1440)    { toast.error('Maximum cannot exceed 1440 minutes (24 h)'); return; }
    setSaving(true);
    try {
      await Promise.all([
        upsertAppSetting('freelance_expiry_min_minutes', minMin),
        upsertAppSetting('freelance_expiry_max_minutes', maxMin),
        upsertAppSetting('freelance_expiry_mode', mode),
      ]);
      toast.success('Bid window settings saved');
      load();
    } catch { toast.error('Failed to save settings'); }
    finally { setSaving(false); }
  };

  const effectiveDuration = mode === 'fixed'
    ? `${maxMin} min`
    : `${minMin}–${maxMin} min (random)`;

  function fmtMins(m: number) {
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60), rem = m % 60;
    return rem ? `${h}h ${rem}m` : `${h}h`;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20">
          <Timer className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="text-base font-semibold">Freelance Bid Window</h2>
          <p className="text-sm text-muted-foreground text-pretty">
            Controls how long a newly posted freelance project stays open for bidding before it expires.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : (
        <div className="space-y-5">

          {/* Mode selector */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Duration Mode</CardTitle>
              <CardDescription className="text-xs">
                Choose how the bid window length is determined for each new project.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={mode}
                onValueChange={v => setMode(v as 'random' | 'fixed')}
                className="grid grid-cols-1 md:grid-cols-2 gap-3"
              >
                {([
                  { value: 'random', icon: <Shuffle className="h-4 w-4" />, title: 'Random',
                    desc: 'Pick a random duration between the min and max values below.' },
                  { value: 'fixed',  icon: <Pin     className="h-4 w-4" />, title: 'Fixed',
                    desc: 'Always use exactly the maximum duration for every project.' },
                ] as const).map(opt => (
                  <Label
                    key={opt.value}
                    htmlFor={`mode-${opt.value}`}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition-colors',
                      mode === opt.value
                        ? 'border-primary/50 bg-primary/8'
                        : 'border-border hover:bg-muted/40'
                    )}
                  >
                    <RadioGroupItem value={opt.value} id={`mode-${opt.value}`} className="mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-primary">{opt.icon}</span>
                        <span className="text-sm font-medium">{opt.title}</span>
                      </div>
                      <p className="text-xs text-muted-foreground text-pretty">{opt.desc}</p>
                    </div>
                  </Label>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Min duration — only relevant in random mode */}
          <Card className={cn(mode === 'fixed' && 'opacity-50 pointer-events-none')}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Minimum Duration</CardTitle>
                <span className="text-base font-bold text-primary tabular-nums">{fmtMins(minMin)}</span>
              </div>
              <CardDescription className="text-xs">
                Shortest possible bid window (used only in Random mode).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Slider
                min={1} max={120} step={1}
                value={[minMin]}
                onValueChange={([v]) => setMinMin(Math.min(v, maxMin - 1))}
                className="w-full"
              />
              <div className="flex items-center gap-2">
                <Label htmlFor="min-input" className="text-xs shrink-0 text-muted-foreground">Or type:</Label>
                <Input
                  id="min-input"
                  type="number" min={1} max={maxMin - 1} step={1}
                  value={minMin}
                  onChange={e => setMinMin(Math.max(1, Math.min(Number(e.target.value), maxMin - 1)))}
                  className="h-7 w-24 text-xs px-2"
                />
                <span className="text-xs text-muted-foreground">minutes</span>
              </div>
            </CardContent>
          </Card>

          {/* Max / Fixed duration */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">
                  {mode === 'fixed' ? 'Fixed Duration' : 'Maximum Duration'}
                </CardTitle>
                <span className="text-base font-bold text-primary tabular-nums">{fmtMins(maxMin)}</span>
              </div>
              <CardDescription className="text-xs">
                {mode === 'fixed'
                  ? 'Every new project will use exactly this duration.'
                  : 'Longest possible bid window in Random mode.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Slider
                min={mode === 'fixed' ? 1 : minMin + 1} max={1440} step={1}
                value={[maxMin]}
                onValueChange={([v]) => setMaxMin(Math.max(v, mode === 'fixed' ? 1 : minMin + 1))}
                className="w-full"
              />
              <div className="flex items-center gap-2">
                <Label htmlFor="max-input" className="text-xs shrink-0 text-muted-foreground">Or type:</Label>
                <Input
                  id="max-input"
                  type="number" min={mode === 'fixed' ? 1 : minMin + 1} max={1440} step={1}
                  value={maxMin}
                  onChange={e => setMaxMin(Math.max(mode === 'fixed' ? 1 : minMin + 1, Math.min(Number(e.target.value), 1440)))}
                  className="h-7 w-24 text-xs px-2"
                />
                <span className="text-xs text-muted-foreground">minutes (max 1440 = 24 h)</span>
              </div>
            </CardContent>
          </Card>

          {/* Preview + save */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="py-4 px-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Current Effective Window</p>
                  <div className="flex items-center gap-2">
                    <Timer className="h-4 w-4 text-primary" />
                    <span className="text-lg font-bold text-primary">{effectiveDuration}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Applied to every new freelance project at post time.
                    Existing projects are not affected.
                  </p>
                </div>
                <Button onClick={handleSave} disabled={saving} className="gap-1.5 shrink-0">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Raw settings table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">All Settings</CardTitle>
              <CardDescription className="text-xs">Current values stored in the database.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 pr-4 font-medium text-muted-foreground whitespace-nowrap">Key</th>
                      <th className="text-left py-2 pr-4 font-medium text-muted-foreground whitespace-nowrap">Value</th>
                      <th className="text-left py-2 font-medium text-muted-foreground whitespace-nowrap">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {settings.map(s => (
                      <tr key={s.key} className="border-b border-border/50 last:border-0">
                        <td className="py-2 pr-4 font-mono text-primary/80 whitespace-nowrap">{s.key}</td>
                        <td className="py-2 pr-4 font-semibold whitespace-nowrap">{String(s.value)}</td>
                        <td className="py-2 text-muted-foreground whitespace-nowrap">{timeAgo(s.updated_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function WithdrawalsPanel() {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [loading, setLoading]   = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<WithdrawalRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const loadRequests = async () => {
    setLoading(true);
    try {
      const data = await getAllWithdrawals();
      setRequests(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load withdrawals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRequests(); }, []);

  const handleAction = async (req: WithdrawalRequest, status: WithdrawalStatus) => {
    if (status === 'rejected') {
      setRejectTarget(req);
      setRejectOpen(true);
      return;
    }
    setActionId(req.id);
    try {
      await updateWithdrawalStatus(req.id, status);
      toast.success(`Request marked as ${status}`);
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionId(null);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectTarget) return;
    setActionId(rejectTarget.id);
    try {
      await updateWithdrawalStatus(rejectTarget.id, 'rejected', { rejection_reason: rejectReason });
      toast.success('Request rejected');
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectReason('');
      loadRequests();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Reject failed');
    } finally {
      setActionId(null);
    }
  };

  const pending = requests.filter(r => r.status === 'pending' || r.status === 'processing');
  const processed = requests.filter(r => r.status === 'approved' || r.status === 'rejected');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Wallet2 className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold">Withdrawal Requests</h2>
          {pending.length > 0 && (
            <Badge variant="destructive" className="text-xs h-5 px-1.5">{pending.length} pending</Badge>
          )}
        </div>
        <Button variant="outline" size="sm" onClick={loadRequests} className="gap-1.5 shrink-0">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : requests.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-8 text-center">
            <p className="text-sm text-muted-foreground">No withdrawal requests yet.</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Awaiting Action</p>
              {pending.map(req => {
                const st = WITHDRAWAL_STATUS_CONFIG[req.status];
                return (
                  <Card key={req.id} className="border-warning/30 bg-warning/5">
                    <CardContent className="py-3.5 px-5">
                      <div className="flex items-start gap-3 flex-wrap md:flex-nowrap">
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold">₹{fmt(req.amount)}</span>
                            <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', st.color)}>
                              {st.icon}{st.label}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {req.method === 'upi' ? <><Smartphone className="h-3 w-3 inline mr-1" />UPI: {req.upi_id}</> : <><Banknote className="h-3 w-3 inline mr-1" />{req.bank_name || 'Bank'} ···{req.account_number?.slice(-4)}</>}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {req.profiles?.full_name ?? 'Unknown'} · {req.profiles?.email ?? ''} · {timeAgo(req.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs border-success/50 text-success hover:bg-success/10"
                            disabled={actionId === req.id}
                            onClick={() => handleAction(req, 'approved')}
                          >
                            {actionId === req.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1 text-xs border-destructive/50 text-destructive hover:bg-destructive/10"
                            disabled={actionId === req.id}
                            onClick={() => handleAction(req, 'rejected')}
                          >
                            <X className="h-3 w-3" />
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {processed.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mt-4">Processed</p>
              {processed.map(req => {
                const st = WITHDRAWAL_STATUS_CONFIG[req.status];
                return (
                  <Card key={req.id}>
                    <CardContent className="py-3 px-5">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-sm font-semibold">₹{fmt(req.amount)}</span>
                        <span className={cn('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium', st.color)}>
                          {st.icon}{st.label}
                        </span>
                        <span className="text-xs text-muted-foreground flex-1 min-w-0 truncate">
                          {req.profiles?.full_name ?? 'Unknown'} · {timeAgo(req.created_at)}
                        </span>
                        {req.rejection_reason && (
                          <span className="text-xs text-destructive">"{req.rejection_reason}"</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Reject dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader>
            <DialogTitle>Reject Withdrawal Request</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Rejecting ₹{fmt(rejectTarget?.amount ?? 0)} for {rejectTarget?.profiles?.full_name ?? 'user'}.
            </p>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Reason <span className="text-muted-foreground">(optional)</span></label>
              <Textarea
                placeholder="e.g. Invalid UPI ID, bank details mismatch…"
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setRejectOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleRejectConfirm} disabled={!!actionId} className="gap-1.5">
              {actionId ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
              Confirm Reject
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


type UserResult = { id: string; full_name: string | null; email: string | null };

type PushUserStatus = {
  user_id: string;
  email: string;
  full_name: string | null;
  has_sub: boolean;
  sub_count: number;
  sub_created: string | null;
};

function PushBroadcastPanel() {
  const { user } = useAuth();

  // ── Shared message state (used by all send modes) ────────────────────────
  const [title, setTitle] = useState('360JobAI — New Opportunity');
  const [body, setBody]   = useState('A new job matching your profile has been posted. Apply now!');
  const [link, setLink]   = useState('https://360jobai.com/jobs');

  // ── Broadcast-to-all state ───────────────────────────────────────────────
  const [sending, setSending]   = useState(false);
  const [testing, setTesting]   = useState(false);
  const [result, setResult]     = useState<{ sent: number; failed: number; removed: number } | null>(null);

  // ── Send-to-user state ───────────────────────────────────────────────────
  const [targetEmail, setTargetEmail]       = useState('');
  const [checking, setChecking]             = useState(false);
  const [userStatus, setUserStatus]         = useState<PushUserStatus | null>(null);
  const [userNotFound, setUserNotFound]     = useState(false);
  const [sendingTarget, setSendingTarget]   = useState(false);
  const [targetResult, setTargetResult]     = useState<{ ok: boolean; msg: string } | null>(null);

  // ── Broadcast to ALL subscribers ────────────────────────────────────────
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('push-notify', {
        body: { title, body, url: link },
      });
      if (error) throw new Error(error.message);
      if (data?.sent !== undefined) {
        setResult({ sent: data.sent, failed: data.failed, removed: data.removed });
        toast.success(`Push sent to ${data.sent} subscriber${data.sent === 1 ? '' : 's'}`);
      } else {
        throw new Error(data?.error || 'Unknown error from push-notify');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Broadcast failed';
      toast.error(msg);
      if (msg.includes('VAPID')) {
        toast.error('Fix: add VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY in Supabase → Edge Functions → Secrets');
      }
    } finally {
      setSending(false);
    }
  };

  // ── Self-test (sends only to the logged-in admin) ────────────────────────
  const handleSelfTest = async () => {
    if (!user) return;
    setTesting(true);
    try {
      const { data, error } = await supabase.functions.invoke('push-notify', {
        body: {
          title: '✅ Push Test — 360JobAI',
          body: 'End-to-end push is working! Real job alerts will look like this.',
          url: '/jobs',
          user_id: user.id,
        },
      });
      if (error) throw new Error(error.message);
      if (data?.sent > 0) {
        toast.success('Test push delivered! Check your browser notification.');
      } else if (data?.sent === 0) {
        toast.warning('You have no push subscription. Enable notifications from your seeker dashboard first.');
      } else {
        throw new Error(data?.error || 'Unknown response');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Test failed';
      toast.error(msg.includes('VAPID')
        ? 'VAPID keys not set — add them in Supabase → Edge Functions → Secrets'
        : msg
      );
    } finally {
      setTesting(false);
    }
  };

  // ── Pre-flight: look up user push status via RPC ─────────────────────────
  const handleCheckUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetEmail.trim()) return;
    setChecking(true);
    setUserStatus(null);
    setUserNotFound(false);
    setTargetResult(null);
    try {
      const { data, error } = await supabase.rpc('get_user_push_status', {
        lookup_email: targetEmail.trim().toLowerCase(),
      });
      if (error) throw error;
      if (!data || data.length === 0) {
        setUserNotFound(true);
      } else {
        setUserStatus(data[0] as PushUserStatus);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Lookup failed');
    } finally {
      setChecking(false);
    }
  };

  // ── Send push to specific user (only if they have a subscription) ────────
  const handleSendToUser = async () => {
    if (!userStatus?.has_sub) return;
    setSendingTarget(true);
    setTargetResult(null);
    try {
      const { data, error } = await supabase.functions.invoke('push-notify', {
        body: { title, body, url: link, user_id: userStatus.user_id },
      });
      if (error) throw new Error(error.message);
      if (data?.sent > 0) {
        setTargetResult({ ok: true, msg: `✅ Push delivered to ${userStatus.email}` });
        toast.success(`Notification sent to ${userStatus.email}`);
      } else {
        const hint = data?.errors?.length
          ? ` Error: ${data.errors[0]}`
          : ' Check VAPID keys in Edge Function secrets.';
        setTargetResult({ ok: false, msg: `⚠️ Subscription found but delivery failed (sent: 0).${hint}` });
        toast.warning('Delivery failed — likely missing VAPID keys.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      setTargetResult({ ok: false, msg: `❌ ${msg}` });
      toast.error(msg);
    } finally {
      setSendingTarget(false);
    }
  };

  const busy = sending || testing || sendingTarget || checking;

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center gap-2">
        <Bell className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">Push Notification Broadcast</h2>
      </div>

      {/* ── VAPID setup reminder ── */}
      <div className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
        <p className="font-semibold">⚠️ VAPID keys required for delivery</p>
        <p>Go to <strong>Supabase Dashboard → Edge Functions → Secrets</strong> and add:</p>
        <p className="font-mono">VAPID_PUBLIC_KEY · VAPID_PRIVATE_KEY · VAPID_SUBJECT</p>
        <p>Generate keys: <span className="font-mono">npx web-push generate-vapid-keys</span></p>
      </div>

      {/* ── Shared message fields ── */}
      <Card>
        <CardContent className="pt-5 pb-4 px-5 space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Message</p>
          <div className="space-y-1.5">
            <Label htmlFor="push-title">Title</Label>
            <Input id="push-title" value={title} onChange={e => setTitle(e.target.value)} disabled={busy} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="push-body">Body</Label>
            <Textarea id="push-body" value={body} onChange={e => setBody(e.target.value)} rows={2} disabled={busy} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="push-link">Link (URL)</Label>
            <Input id="push-link" type="url" value={link} onChange={e => setLink(e.target.value)} disabled={busy} />
          </div>
        </CardContent>
      </Card>

      {/* ── Broadcast to all ── */}
      <Card>
        <CardContent className="pt-5 pb-5 px-5 space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Broadcast</p>
          <div className="flex gap-2">
            <Button onClick={handleSend} disabled={busy} className="flex-1">
              {sending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bell className="mr-2 h-4 w-4" />}
              Send to all subscribers
            </Button>
            <Button variant="outline" onClick={handleSelfTest} disabled={busy}>
              {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            The icon-only button sends a test push <strong>only to your own account</strong>.
          </p>
          {result && (
            <div className="rounded-lg border bg-muted/30 p-3 text-xs">
              <span className="font-medium">Result: </span>
              Sent {result.sent} · Failed {result.failed} · Removed stale {result.removed}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Send to specific user ── */}
      <Card>
        <CardContent className="pt-5 pb-5 px-5 space-y-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Send to specific user</p>

          {/* Step 1: look up user */}
          <form onSubmit={handleCheckUser} className="flex gap-2">
            <Input
              type="email"
              placeholder="user@example.com"
              value={targetEmail}
              onChange={e => {
                setTargetEmail(e.target.value);
                setUserStatus(null);
                setUserNotFound(false);
                setTargetResult(null);
              }}
              disabled={busy}
              required
              className="flex-1"
            />
            <Button type="submit" variant="outline" disabled={busy} className="shrink-0">
              {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Check'}
            </Button>
          </form>

          {/* User not found */}
          {userNotFound && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
              ❌ No account found for <strong>{targetEmail}</strong>. Check the email address.
            </div>
          )}

          {/* User found — show status card */}
          {userStatus && (
            <div className={`rounded-lg border p-3 text-xs space-y-2 ${
              userStatus.has_sub
                ? 'border-green-500/30 bg-green-500/10'
                : 'border-yellow-500/30 bg-yellow-500/10'
            }`}>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <p className="font-semibold">{userStatus.full_name ?? userStatus.email}</p>
                  <p className="text-muted-foreground">{userStatus.email}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                  userStatus.has_sub
                    ? 'bg-green-500/20 text-green-700 dark:text-green-400'
                    : 'bg-yellow-500/20 text-yellow-700 dark:text-yellow-400'
                }`}>
                  {userStatus.has_sub ? `✅ ${userStatus.sub_count} subscription${userStatus.sub_count !== 1 ? 's' : ''}` : '⚠️ No subscription'}
                </span>
              </div>

              {userStatus.has_sub ? (
                <Button
                  size="sm"
                  onClick={handleSendToUser}
                  disabled={busy}
                  className="w-full h-8 text-xs"
                >
                  {sendingTarget ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Send className="mr-1 h-3 w-3" />}
                  Send notification to {userStatus.email}
                </Button>
              ) : (
                <p className="text-yellow-700 dark:text-yellow-400">
                  This user hasn't enabled push notifications yet. Ask them to go to their dashboard and click <strong>"Enable Notifications"</strong>.
                </p>
              )}
            </div>
          )}

          {/* Delivery result */}
          {targetResult && (
            <div className={`rounded-lg border p-3 text-xs ${
              targetResult.ok
                ? 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400'
                : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400'
            }`}>
              {targetResult.msg}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CreditWalletPanel() {
  const [query, setQuery]             = useState('');
  const [results, setResults]         = useState<UserResult[]>([]);
  const [searching, setSearching]     = useState(false);
  const [selected, setSelected]       = useState<UserResult | null>(null);
  const [amount, setAmount]           = useState('');
  const [note, setNote]               = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setSelected(null);
    setShowDropdown(true);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!val.trim()) { setResults([]); return; }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await searchProfiles(val);
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
  };

  const selectUser = (u: UserResult) => {
    setSelected(u);
    setQuery(u.full_name || u.email || u.id);
    setShowDropdown(false);
    setResults([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) { toast.error('Select a user first'); return; }
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) { toast.error('Enter a valid amount'); return; }
    setSubmitting(true);
    try {
      await creditWalletBalance(selected.id, amt, note.trim() || undefined);
      toast.success(`₹${new Intl.NumberFormat('en-IN').format(amt)} credited to ${selected.full_name || selected.email}`);
      setSelected(null); setQuery(''); setAmount(''); setNote('');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Credit failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center gap-2">
        <PlusCircle className="h-4 w-4 text-primary" />
        <h2 className="text-sm font-semibold">Credit User Wallet</h2>
      </div>

      <Card>
        <CardContent className="pt-5 pb-6 px-5">
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* User search */}
            <div className="space-y-1.5">
              <Label htmlFor="user-search">User <span className="text-destructive">*</span></Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="user-search"
                  placeholder="Search by name or email…"
                  value={query}
                  onChange={e => handleQueryChange(e.target.value)}
                  onFocus={() => query.trim() && setShowDropdown(true)}
                  className="pl-9"
                  autoComplete="off"
                />
                {searching && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                )}
              </div>

              {/* Dropdown results */}
              {showDropdown && results.length > 0 && (
                <Card className="absolute z-50 w-full max-w-[28rem] shadow-lg border-border mt-0.5">
                  <CardContent className="p-1">
                    {results.map(u => (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => selectUser(u)}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted text-left transition-colors"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <User className="h-3.5 w-3.5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{u.full_name || '(no name)'}</p>
                          <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                        </div>
                      </button>
                    ))}
                  </CardContent>
                </Card>
              )}
              {showDropdown && !searching && query.trim() && results.length === 0 && (
                <p className="text-xs text-muted-foreground px-1 mt-1">No users found.</p>
              )}
            </div>

            {/* Selected user confirmation */}
            {selected && (
              <div className="flex items-center gap-3 rounded-lg bg-primary/5 border border-primary/20 px-4 py-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{selected.full_name || '(no name)'}</p>
                  <p className="text-xs text-muted-foreground truncate">{selected.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => { setSelected(null); setQuery(''); }}
                  className="ml-auto shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Amount */}
            <div className="space-y-1.5">
              <Label htmlFor="credit-amount">Amount (₹) <span className="text-destructive">*</span></Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  id="credit-amount"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 5000"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="pl-9"
                  required
                />
              </div>
            </div>

            {/* Note */}
            <div className="space-y-1.5">
              <Label htmlFor="credit-note">
                Note / Reason <span className="text-muted-foreground text-xs">(optional)</span>
              </Label>
              <Textarea
                id="credit-note"
                placeholder="e.g. Project completed: Landing page design"
                value={note}
                onChange={e => setNote(e.target.value)}
                rows={2}
              />
            </div>

            <Button type="submit" disabled={submitting || !selected} className="w-full gap-1.5">
              {submitting
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <IndianRupee className="h-4 w-4" />
              }
              Credit Wallet
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-dashed bg-muted/30">
        <CardContent className="py-3.5 px-5 flex items-start gap-3">
          <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            This action <strong>immediately adds</strong> the amount to the user's available balance and total earnings. It cannot be undone automatically — please verify the amount and user before submitting.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}


const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  payment:     { label: 'Payments',    icon: <CreditCard className="h-4 w-4" />, color: 'text-success' },
  ai:          { label: 'AI / LLM',    icon: <Brain className="h-4 w-4" />,        color: 'text-violet-500' },
  storage:     { label: 'Storage',     icon: <Database className="h-4 w-4" />,      color: 'text-primary' },
  communication: { label: 'Communication', icon: <Lock className="h-4 w-4" />,        color: 'text-warning' },
};

export default function AdminConfigPage() {
  const [status, setStatus] = useState<ConfigStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStatus = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/config-status`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${(await import('@/db/supabase')).supabase.auth.getSession().then(r => r.data.session?.access_token ?? '')}`,
          },
        }
      );

      // Build Authorization dynamically since we need session token
      const { supabase } = await import('@/db/supabase');
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token ?? '';

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/config-status`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}));
        throw new Error(body.error || `HTTP ${resp.status}`);
      }
      const data = await resp.json();
      setStatus(data);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load config status');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const grouped = React.useMemo(() => {
    if (!status) return {} as Record<string, IntegrationStatus[]>;
    return status.integrations.reduce((acc, item) => {
      (acc[item.category] = acc[item.category] || []).push(item);
      return acc;
    }, {} as Record<string, IntegrationStatus[]>);
  }, [status]);

  const categories = Object.keys(grouped);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-3xl px-4 md:px-6 py-8 space-y-6">
          <Skeleton className="h-10 w-64 rounded-lg" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </DashboardLayout>
    );
  }

  const allOk = status?.ok ?? false;
  const pendingRequired = status?.summary.pending_required ?? 0;

  return (
    <DashboardLayout>
      <PageMeta title="Integration Status | 360JobAI Admin" description="Monitor and configure 360JobAI integration status and system settings." />
      <div className="mx-auto max-w-3xl px-4 md:px-6 py-8 space-y-6">

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
            </div>
            <p className="text-sm text-muted-foreground pl-11">
              Manage integrations and process user withdrawal requests.
            </p>
          </div>
        </div>

        <Tabs defaultValue="integrations">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="integrations" className="gap-1.5">
              <Shield className="h-3.5 w-3.5" /> Integrations
            </TabsTrigger>
            <TabsTrigger value="bidwindow" className="gap-1.5">
              <Timer className="h-3.5 w-3.5" /> Bid Window
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className="gap-1.5">
              <Wallet2 className="h-3.5 w-3.5" /> Withdrawals
            </TabsTrigger>
            <TabsTrigger value="credit" className="gap-1.5">
              <PlusCircle className="h-3.5 w-3.5" /> Credit Wallet
            </TabsTrigger>
            <TabsTrigger value="push" className="gap-1.5">
              <Bell className="h-3.5 w-3.5" /> Push Broadcast
            </TabsTrigger>
          </TabsList>

          {/* ── Integrations tab ── */}
          <TabsContent value="integrations" className="space-y-6 pt-4">
            <div className="flex items-end justify-end">
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={fetchStatus}
                disabled={refreshing}
              >
                <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
                Refresh
              </Button>
            </div>

            {/* Summary banner */}
            <Card className={cn(
              'border-l-4',
              allOk ? 'border-l-emerald-500 bg-success/5' : 'border-l-amber-500 bg-warning/5'
            )}>
              <CardContent className="py-4 px-5 flex items-start gap-3">
                {allOk ? (
                  <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    {allOk
                      ? 'All required integrations are configured.'
                      : `${pendingRequired} required integration${pendingRequired !== 1 ? 's' : ''} need${pendingRequired === 1 ? 's' : ''} configuration.`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {status?.summary.configured} of {status?.summary.total} total integrations configured
                    {status?.summary.pending_optional
                      ? ` • ${status.summary.pending_optional} optional integration${status.summary.pending_optional !== 1 ? 's' : ''} pending`
                      : ''}
                    .
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Category groups */}
            {categories.map((cat) => {
              const meta = CATEGORY_META[cat] ?? { label: cat, icon: <Key className="h-4 w-4" />, color: 'text-muted-foreground' };
              const items = grouped[cat];
              const catPending = items.filter((i) => !i.configured && i.required).length;

              return (
                <Card key={cat}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <span className={meta.color}>{meta.icon}</span>
                      <CardTitle className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                        {meta.label}
                      </CardTitle>
                      {catPending > 0 && (
                        <Badge variant="destructive" className="text-xs h-4 px-1.5">
                          {catPending} pending
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="divide-y divide-border">
                      {items.map((item) => (
                        <div
                          key={item.key}
                          className={cn(
                            'flex items-center gap-4 px-5 py-3.5',
                            !item.configured && item.required && 'bg-destructive/5'
                          )}
                        >
                          {/* Status icon */}
                          <div className="shrink-0">
                            {item.configured ? (
                              <CheckCircle2 className="h-5 w-5 text-success" />
                            ) : (
                              <XCircle className={cn(
                                'h-5 w-5',
                                item.required ? 'text-destructive' : 'text-muted-foreground/50'
                              )} />
                            )}
                          </div>

                          {/* Info */}
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-medium">{item.label}</span>
                              <code className="text-xs bg-muted px-1 py-0.5 rounded font-mono text-muted-foreground">
                                {item.key}
                              </code>
                              {item.required && (
                                <Badge variant="secondary" className="text-xs h-4 px-1">
                                  Required
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground text-pretty leading-snug">
                              {item.description}
                            </p>
                          </div>

                          {/* Status badge */}
                          <Badge
                            variant={item.configured ? 'default' : item.required ? 'destructive' : 'outline'}
                            className="shrink-0 text-xs h-5"
                          >
                            {item.configured ? 'Configured' : 'Pending'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {/* How to configure */}
            <Card className="border-dashed bg-muted/30">
              <CardContent className="py-4 px-5 space-y-2">
                <p className="text-xs font-medium text-foreground">How to configure missing keys</p>
                <p className="text-xs text-muted-foreground text-pretty leading-relaxed">
                  Go to your Supabase project dashboard → Edge Functions → Secrets → Add Secret.
                  Set each missing key name and value, then redeploy the affected edge functions.
                  For AI keys, configure your LLM provider integration in the platform settings.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Bid Window tab ── */}
          <TabsContent value="bidwindow" className="pt-4">
            <BidWindowPanel />
          </TabsContent>

          {/* ── Withdrawals tab ── */}
          <TabsContent value="withdrawals" className="pt-4">
            <WithdrawalsPanel />
          </TabsContent>

          {/* ── Credit Wallet tab ── */}
          <TabsContent value="credit" className="pt-4">
            <CreditWalletPanel />
          </TabsContent>

          {/* ── Push Broadcast tab ── */}
          <TabsContent value="push" className="pt-4">
            <PushBroadcastPanel />
          </TabsContent>
        </Tabs>

      </div>
    </DashboardLayout>
  );
}
