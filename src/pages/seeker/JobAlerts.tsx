import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, KeyboardEvent } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Bell, Plus, Trash2, X, BellOff, Pencil, Check, Mail, Tag, RefreshCw, MapPin, IndianRupee,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getMyAlerts, createAlert, updateAlert, deleteAlert } from '@/lib/api';
import type { JobAlert } from '@/lib/api';
import { JOB_CATEGORIES } from '@/types/types';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';
import { cn } from '@/lib/utils';

/* ── Types ─────────────────────────────────────────────────────── */
interface EmailAlert {
  id: string;
  email: string;
  keywords: string[];
  frequency: 'daily' | 'weekly';
  active: boolean;
  created_at: string;
}

/* ── Keyword Tag Input (reusable inline) ────────────────────────── */
function KeywordTagInput({
  keywords, setKeywords, placeholder = 'Add keyword…',
}: { keywords: string[]; setKeywords: (kws: string[]) => void; placeholder?: string }) {
  const [input, setInput] = useState('');
  const add = (raw: string) => {
    const kw = raw.trim().replace(/,+$/, '').trim().toLowerCase();
    if (!kw || keywords.includes(kw) || keywords.length >= 10) return;
    setKeywords([...keywords, kw]);
    setInput('');
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input); }
    else if (e.key === 'Backspace' && !input && keywords.length > 0)
      setKeywords(keywords.slice(0, -1));
  };
  return (
    <div
      className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-2 py-1.5 cursor-text focus-within:ring-1 focus-within:ring-ring"
      onClick={e => (e.currentTarget.querySelector('input') as HTMLInputElement)?.focus()}
    >
      {keywords.map(kw => (
        <span key={kw} className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-xs font-medium text-primary">
          {kw}
          <button type="button" onClick={() => setKeywords(keywords.filter(k => k !== kw))} className="hover:text-destructive">
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      {keywords.length < 10 && (
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => { if (input.trim()) add(input); }}
          placeholder={keywords.length === 0 ? placeholder : ''}
          className="flex-1 min-w-20 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      )}
    </div>
  );
}

/* ── Editable Job Alert Card ────────────────────────────────────── */
function JobAlertCard({
  alert, onToggle, onDelete, onUpdate,
}: {
  alert: JobAlert;
  onToggle: (id: string, active: boolean) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<JobAlert>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [kws, setKws] = useState<string[]>(alert.keywords);
  const [cat, setCat] = useState(alert.category ?? 'any');
  const [freq, setFreq] = useState<'instant' | 'daily'>(alert.frequency);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateAlert(alert.id, { keywords: kws, category: cat === 'any' ? null : cat, frequency: freq });
      onUpdate(alert.id, { keywords: kws, category: cat === 'any' ? null : cat, frequency: freq });
      setEditing(false);
      toast.success('Alert updated');
    } catch { toast.error('Failed to update alert'); }
    finally { setSaving(false); }
  };

  const handleCancel = () => {
    setKws(alert.keywords); setCat(alert.category ?? 'any'); setFreq(alert.frequency); setEditing(false);
  };

  return (
    <Card className={cn('border transition-opacity', alert.active ? 'border-border' : 'border-border opacity-60')}>
      <CardContent className="p-4 space-y-3">
        {editing ? (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Keywords</Label>
              <KeywordTagInput keywords={kws} setKeywords={setKws} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Category</Label>
                <Select value={cat} onValueChange={setCat}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Category</SelectItem>
                    {JOB_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Frequency</Label>
                <Select value={freq} onValueChange={v => setFreq(v as 'instant' | 'daily')}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="instant">Instant</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={handleCancel}>Cancel</Button>
              <Button size="sm" className="h-7 text-xs gap-1" onClick={handleSave} disabled={saving}>
                {saving ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                Save
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              {alert.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {alert.keywords.map(kw => <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>)}
                </div>
              )}
              <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                {alert.category && <span>📂 {alert.category}</span>}
                <span>🔔 {alert.frequency === 'instant' ? 'Instant' : 'Daily digest'}</span>
                {alert.last_sent_at && <span>Last sent {new Date(alert.last_sent_at).toLocaleDateString()}</span>}
              </div>
              {!alert.active && <p className="text-xs text-muted-foreground italic">Paused</p>}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Switch checked={alert.active} onCheckedChange={v => onToggle(alert.id, v)} />
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this alert?</AlertDialogTitle>
                    <AlertDialogDescription>You'll stop receiving notifications. This cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(alert.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Email Alert Card ────────────────────────────────────────────── */
function EmailAlertCard({
  alert, onDelete, onUpdate,
}: {
  alert: EmailAlert;
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<EmailAlert>) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [kws, setKws] = useState<string[]>(alert.keywords);
  const [freq, setFreq] = useState<'daily' | 'weekly'>(alert.frequency);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (kws.length === 0) { toast.error('Add at least one keyword'); return; }
    setSaving(true);
    try {
      const { error } = await supabase
        .from('email_job_alerts')
        .update({ keywords: kws, frequency: freq })
        .eq('id', alert.id);
      if (error) throw error;
      onUpdate(alert.id, { keywords: kws, frequency: freq });
      setEditing(false);
      toast.success('Subscription updated');
    } catch { toast.error('Failed to update subscription'); }
    finally { setSaving(false); }
  };

  const handleCancel = () => { setKws(alert.keywords); setFreq(alert.frequency); setEditing(false); };

  return (
    <Card className="border border-border">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="text-xs font-medium text-foreground truncate">{alert.email}</span>
          <Badge variant="outline" className="text-[10px] ml-auto shrink-0">Public subscription</Badge>
        </div>
        {editing ? (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium flex items-center gap-1"><Tag className="h-3 w-3" />Keywords</Label>
              <KeywordTagInput keywords={kws} setKeywords={setKws} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Frequency</Label>
              <div className="flex gap-2">
                {(['daily', 'weekly'] as const).map(f => (
                  <button key={f} type="button" onClick={() => setFreq(f)}
                    className={cn('flex-1 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                      freq === f ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/40')}>
                    {f === 'daily' ? 'Daily Digest' : 'Weekly Digest'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={handleCancel}>Cancel</Button>
              <Button size="sm" className="h-7 text-xs gap-1" onClick={handleSave} disabled={saving}>
                {saving ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                Save
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex flex-wrap gap-1">
                {alert.keywords.map(kw => <Badge key={kw} variant="secondary" className="text-xs">{kw}</Badge>)}
              </div>
              <span className="text-xs text-muted-foreground">
                🔔 {alert.frequency === 'daily' ? 'Daily digest' : 'Weekly digest'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setEditing(true)}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Unsubscribe?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You'll stop receiving job digests at <strong>{alert.email}</strong>. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(alert.id)} className="bg-destructive text-destructive-foreground">Unsubscribe</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/* ── Main Page ──────────────────────────────────────────────────── */
export default function JobAlertsPage() {
  const { user } = useAuth();

  // job_alerts (auth-based)
  const [alerts, setAlerts] = useState<JobAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [keywordInput, setKeywordInput] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [category, setCategory] = useState('any');
  const [frequency, setFrequency] = useState<'instant' | 'daily'>('instant');
  const [alertName, setAlertName] = useState('');
  const [alertLocation, setAlertLocation] = useState('');
  const [alertSalaryMin, setAlertSalaryMin] = useState('');
  const [alertSalaryMax, setAlertSalaryMax] = useState('');
  const [saving, setSaving] = useState(false);

  // email_job_alerts (landing page subscriptions)
  const [emailAlerts, setEmailAlerts] = useState<EmailAlert[]>([]);
  const [emailAlertsLoading, setEmailAlertsLoading] = useState(true);

  const loadAlerts = async () => {
    if (!user) return;
    setAlertsLoading(true);
    try { setAlerts(await getMyAlerts(user.id)); }
    catch { toast.error('Failed to load alerts'); }
    finally { setAlertsLoading(false); }
  };

  const loadEmailAlerts = async () => {
    setEmailAlertsLoading(true);
    try {
      const { data, error } = await supabase
        .from('email_job_alerts')
        .select('id, email, keywords, frequency, active, created_at')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setEmailAlerts((data ?? []) as EmailAlert[]);
    } catch { /* silently ignore — user may have no email alerts */ }
    finally { setEmailAlertsLoading(false); }
  };

  useEffect(() => { loadAlerts(); loadEmailAlerts(); }, [user]);

  const addKeyword = () => {
    const kw = keywordInput.trim().toLowerCase();
    if (!kw || keywords.includes(kw)) return;
    setKeywords(prev => [...prev, kw]);
    setKeywordInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); addKeyword(); }
  };

  const handleCreate = async () => {
    if (keywords.length === 0 && category === 'any') {
      toast.error('Please add at least one keyword or select a category.');
      return;
    }
    setSaving(true);
    try {
      const base = await createAlert({ user_id: user!.id, keywords, category: category === 'any' ? null : category, frequency });
      // Patch extra fields not in createAlert signature
      const extras: Record<string, unknown> = {};
      if (alertName.trim()) extras.name = alertName.trim();
      if (alertLocation.trim()) extras.location = alertLocation.trim();
      if (alertSalaryMin) extras.salary_min = parseInt(alertSalaryMin);
      if (alertSalaryMax) extras.salary_max = parseInt(alertSalaryMax);
      if (Object.keys(extras).length) {
        await supabase.from('job_alerts').update(extras).eq('id', base.id);
      }
      setAlerts(prev => [{ ...base, ...extras }, ...prev]);
      setKeywords([]); setKeywordInput(''); setCategory('any'); setFrequency('instant');
      setAlertName(''); setAlertLocation(''); setAlertSalaryMin(''); setAlertSalaryMax('');
      toast.success('Job alert created!');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to create alert');
    } finally { setSaving(false); }
  };

  const handleToggle = async (id: string, active: boolean) => {
    try {
      await updateAlert(id, { active });
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, active } : a));
      toast.success(active ? 'Alert activated' : 'Alert paused');
    } catch { toast.error('Failed to update alert'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAlert(id);
      setAlerts(prev => prev.filter(a => a.id !== id));
      toast.success('Alert deleted');
    } catch { toast.error('Failed to delete alert'); }
  };

  const handleUpdateAlert = (id: string, patch: Partial<JobAlert>) =>
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...patch } : a));

  const handleDeleteEmailAlert = async (id: string) => {
    try {
      const { error } = await supabase.from('email_job_alerts').delete().eq('id', id);
      if (error) throw error;
      setEmailAlerts(prev => prev.filter(a => a.id !== id));
      toast.success('Unsubscribed successfully');
    } catch { toast.error('Failed to unsubscribe'); }
  };

  const handleUpdateEmailAlert = (id: string, patch: Partial<EmailAlert>) =>
    setEmailAlerts(prev => prev.map(a => a.id === id ? { ...a, ...patch } : a));

  const totalAlerts = alerts.length + emailAlerts.length;

  return (
    <DashboardLayout>
      <PageMeta title="Job Alerts | 360JobAI" description="Set up personalised job alerts and get notified when matching roles are posted." />
      <div className="space-y-6 max-w-2xl">
        {/* Header */}
        <div>
          <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" /> Manage Job Alerts
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {totalAlerts > 0
              ? `You have ${totalAlerts} active alert${totalAlerts !== 1 ? 's' : ''}. Edit, pause, or delete any time.`
              : 'Get notified when matching jobs are posted.'}
          </p>
        </div>

        <Tabs defaultValue="smart">
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="smart" className="gap-1.5 text-xs">
              <Bell className="h-3.5 w-3.5" />
              Smart Alerts
              {alerts.length > 0 && (
                <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground px-1">
                  {alerts.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="email" className="gap-1.5 text-xs">
              <Mail className="h-3.5 w-3.5" />
              Email Subscriptions
              {emailAlerts.length > 0 && (
                <span className="ml-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground px-1">
                  {emailAlerts.length}
                </span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── Smart Alerts Tab ── */}
          <TabsContent value="smart" className="space-y-4 mt-4">
            {/* Create form */}
            <Card className="border border-border">
              <CardContent className="p-5 space-y-4">
                <p className="text-sm font-semibold">Create New Alert</p>
                {/* Alert name */}
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">Alert Name (optional)</Label>
                  <Input value={alertName} onChange={e => setAlertName(e.target.value)}
                    placeholder="e.g. Senior React roles in Bangalore" className="h-9" />
                </div>
                {/* Keywords */}
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">Keywords</Label>
                  <div className="flex gap-2">
                    <Input value={keywordInput} onChange={e => setKeywordInput(e.target.value)}
                      onKeyDown={handleKeyDown} placeholder="e.g. React, Python, Marketing…" className="h-9 flex-1" />
                    <Button type="button" variant="outline" size="sm" className="h-9 px-3 shrink-0" onClick={addKeyword}>
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  {keywords.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {keywords.map(kw => (
                        <Badge key={kw} variant="secondary" className="gap-1 text-xs pr-1.5">
                          {kw}
                          <button type="button" onClick={() => setKeywords(k => k.filter(x => x !== kw))} className="ml-0.5 hover:text-destructive">
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                {/* Location */}
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">Location (optional)</Label>
                  <Input value={alertLocation} onChange={e => setAlertLocation(e.target.value)}
                    placeholder="e.g. Bangalore, Remote, Mumbai" className="h-9" />
                </div>
                {/* Salary range */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Min Salary (₹)</Label>
                    <Input type="number" value={alertSalaryMin} onChange={e => setAlertSalaryMin(e.target.value)}
                      placeholder="500000" className="h-9" />
                  </div>
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Max Salary (₹)</Label>
                    <Input type="number" value={alertSalaryMax} onChange={e => setAlertSalaryMax(e.target.value)}
                      placeholder="2000000" className="h-9" />
                  </div>
                </div>
                {/* Category + Frequency */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Category (optional)</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="any">Any Category</SelectItem>
                        {JOB_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Frequency</Label>
                    <Select value={frequency} onValueChange={v => setFrequency(v as 'instant' | 'daily')}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instant">Instant</SelectItem>
                        <SelectItem value="daily">Daily digest</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleCreate} disabled={saving} className="w-full gap-2">
                  <Bell className="h-4 w-4" />
                  {saving ? 'Creating…' : 'Create Alert'}
                </Button>
              </CardContent>
            </Card>

            {/* Alert list */}
            {alertsLoading ? (
              <div className="space-y-3">{[...Array(2)].map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 bg-muted" /></CardContent></Card>
              ))}</div>
            ) : alerts.length === 0 ? (
              <Card className="border border-dashed">
                <CardContent className="py-10 text-center">
                  <BellOff className="h-9 w-9 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-sm font-medium">No smart alerts yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Create an alert above to get notified instantly.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {alerts.map(a => (
                  <JobAlertCard key={a.id} alert={a}
                    onToggle={handleToggle} onDelete={handleDelete} onUpdate={handleUpdateAlert} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── Email Subscriptions Tab ── */}
          <TabsContent value="email" className="space-y-4 mt-4">
            <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
              These are subscriptions made via the landing page form. They send job digests to your email address.
            </div>
            {emailAlertsLoading ? (
              <div className="space-y-3">{[...Array(2)].map((_, i) => (
                <Card key={i}><CardContent className="p-4"><Skeleton className="h-12 bg-muted" /></CardContent></Card>
              ))}</div>
            ) : emailAlerts.length === 0 ? (
              <Card className="border border-dashed">
                <CardContent className="py-10 text-center">
                  <Mail className="h-9 w-9 mx-auto text-muted-foreground/30 mb-3" />
                  <p className="text-sm font-medium">No email subscriptions</p>
                  <p className="text-xs text-muted-foreground mt-1 mb-3">Subscribe from the home page to receive job digests.</p>
                  <Button variant="outline" size="sm" asChild>
                    <a href="/">Go to Home Page</a>
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {emailAlerts.map(a => (
                  <EmailAlertCard key={a.id} alert={a}
                    onDelete={handleDeleteEmailAlert} onUpdate={handleUpdateEmailAlert} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

