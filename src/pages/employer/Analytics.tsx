import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback } from 'react';
import { DateRange } from 'react-day-picker';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Eye, Users, Briefcase, TrendingUp, ArrowUpRight, BarChart2,
  RefreshCw, AlertCircle, CalendarDays, ChevronDown,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  getJobMetrics, getWeeklyTrends, computeEmployerSummary,
  type JobMetric, type DailyStat, type EmployerSummary,
} from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

// ── Date helpers ───────────────────────────────────────────────────────────

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - (n - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function today(): Date {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

function fmtShort(d: Date) {
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface Preset { label: string; days: number }
const PRESETS: Preset[] = [
  { label: '7 days',  days: 7  },
  { label: '14 days', days: 14 },
  { label: '30 days', days: 30 },
  { label: '90 days', days: 90 },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function fmt(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'outline'> = {
  active: 'default',
  closed: 'secondary',
  draft: 'outline',
};

// ── Date Range Picker ──────────────────────────────────────────────────────

interface DateRangePickerProps {
  from: Date;
  to: Date;
  activePreset: number | null;
  onChange: (from: Date, to: Date, preset: number | null) => void;
}

function DateRangePicker({ from, to, activePreset, onChange }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<DateRange>({ from, to });

  // Sync when parent resets
  useEffect(() => { setRange({ from, to }); }, [from, to]);

  const applyCustom = () => {
    if (range?.from && range?.to) {
      onChange(range.from, range.to, null);
      setOpen(false);
    }
  };

  const label = activePreset
    ? `Last ${activePreset} days`
    : `${fmtShort(from)} – ${fmtShort(to)}`;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Preset chips */}
      <div className="flex items-center gap-1 flex-wrap">
        {PRESETS.map(p => (
          <button
            key={p.days}
            onClick={() => onChange(daysAgo(p.days), today(), p.days)}
            className={`h-7 px-3 rounded text-xs font-medium border transition-colors ${
              activePreset === p.days
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background text-muted-foreground border-border hover:border-primary/60 hover:text-foreground'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Custom range popover */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button className={`flex items-center gap-1.5 h-7 px-3 rounded text-xs font-medium border transition-colors ${
            activePreset === null
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-background text-muted-foreground border-border hover:border-primary/60 hover:text-foreground'
          }`}>
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            {activePreset === null ? label : 'Custom'}
            <ChevronDown className="h-3 w-3 shrink-0" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3" align="end">
          <Calendar
            mode="range"
            selected={range}
            onSelect={(r) => r && setRange(r)}
            numberOfMonths={2}
            disabled={{ after: new Date() }}
            initialFocus
          />
          <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground">
              {range?.from && range?.to
                ? `${fmtShort(range.from)} – ${fmtShort(range.to)}`
                : range?.from ? `From ${fmtShort(range.from)}` : 'Select start date'}
            </p>
            <Button
              size="sm"
              className="h-7 text-xs"
              disabled={!range?.from || !range?.to}
              onClick={applyCustom}
            >
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

// ── KPI Card ───────────────────────────────────────────────────────────────

interface KpiCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  delay: number;
}

function KpiCard({ icon, label, value, sub, delay }: KpiCardProps) {
  return (
    <div
      className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both"
      style={{ animationDuration: '300ms', animationDelay: `${delay}ms` }}
    >
      <Card className="border border-border h-full">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
              {icon}
            </div>
            <ArrowUpRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
          </div>
          <p className="mt-4 text-2xl font-bold text-foreground tracking-tight">{value}</p>
          <p className="text-sm font-medium text-foreground/70 mt-0.5">{label}</p>
          {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
        </CardContent>
      </Card>
    </div>
  );
}

// ── Skeleton loaders ───────────────────────────────────────────────────────

function KpiSkeleton() {
  return (
    <Card className="border border-border h-full">
      <CardContent className="p-5 space-y-3">
        <Skeleton className="h-10 w-10 rounded-md bg-muted" />
        <Skeleton className="h-7 w-24 bg-muted" />
        <Skeleton className="h-4 w-32 bg-muted" />
      </CardContent>
    </Card>
  );
}

// ── Custom Tooltip ─────────────────────────────────────────────────────────

function ChartTooltip({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-card shadow-md px-3 py-2 text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} className="flex items-center gap-1.5" style={{ color: p.color }}>
          <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-medium text-foreground">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function EmployerAnalytics() {
  const { profile } = useAuth();

  // Default: last 7 days
  const [rangeFrom, setRangeFrom]   = useState<Date>(daysAgo(7));
  const [rangeTo, setRangeTo]       = useState<Date>(today());
  const [activePreset, setActivePreset] = useState<number | null>(7);

  const [metrics, setMetrics]   = useState<JobMetric[]>([]);
  const [trends, setTrends]     = useState<DailyStat[]>([]);
  const [summary, setSummary]   = useState<EmployerSummary | null>(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());

  const load = useCallback(async (from: Date, to: Date) => {
    setLoading(true);
    setError(false);
    try {
      const toEnd = new Date(to);
      toEnd.setHours(23, 59, 59, 999);
      const [m, t] = await Promise.all([
        getJobMetrics(from, toEnd),
        getWeeklyTrends(from, toEnd),
      ]);
      setMetrics(m);
      setTrends(t);
      setSummary(computeEmployerSummary(m));
      setLastRefreshed(new Date());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(rangeFrom, rangeTo); }, [load, rangeFrom, rangeTo]);

  const handleRangeChange = (from: Date, to: Date, preset: number | null) => {
    setRangeFrom(from);
    setRangeTo(to);
    setActivePreset(preset);
  };

  const hasData      = metrics.length > 0;
  const hasTrendData = trends.some(d => d.views > 0 || d.applications > 0);

  // Tick interval for long ranges: show every Nth label to avoid crowding
  const dayCount = Math.round((rangeTo.getTime() - rangeFrom.getTime()) / 86_400_000) + 1;
  const tickInterval = dayCount > 60 ? 13 : dayCount > 30 ? 6 : dayCount > 14 ? 2 : 0;

  // Chart title
  const chartLabel = activePreset
    ? `Last ${activePreset} Days`
    : `${fmtShort(rangeFrom)} – ${fmtShort(rangeTo)}`;

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground/30" />
          <p className="font-semibold text-foreground">Failed to load analytics</p>
          <p className="text-sm text-muted-foreground">Check your connection and try again.</p>
          <Button size="sm" variant="outline" onClick={() => load(rangeFrom, rangeTo)} className="gap-2">
            <RefreshCw className="h-4 w-4" /> Retry
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <PageMeta title="Employer Analytics | 360JobAI" description="Deep-dive analytics on job post performance, applicant quality, and hiring funnel metrics." />
      <div className="space-y-6 max-w-6xl">

        {/* Page header */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl md:text-2xl font-bold">Analytics</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                {profile?.company_name
                  ? `Performance overview for ${profile.company_name}`
                  : 'Track views, applications, and hiring trends'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <p className="text-xs text-muted-foreground hidden md:block">
                Updated {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 h-7 text-xs"
                onClick={() => load(rangeFrom, rangeTo)}
                disabled={loading}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>

          {/* Date range picker row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground shrink-0 flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" /> Range:
            </span>
            <DateRangePicker
              from={rangeFrom}
              to={rangeTo}
              activePreset={activePreset}
              onChange={handleRangeChange}
            />
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
          ) : (
            <>
              <KpiCard icon={<Eye className="h-5 w-5" />}       label="Total Views"       value={fmt(summary?.totalViews ?? 0)}          sub={chartLabel} delay={0} />
              <KpiCard icon={<Users className="h-5 w-5" />}     label="Applications"      value={fmt(summary?.totalApplications ?? 0)}   sub={chartLabel} delay={0.06} />
              <KpiCard icon={<Briefcase className="h-5 w-5" />} label="Active Jobs"       value={summary?.activeJobs ?? 0}               sub={`of ${metrics.length} total posted`} delay={0.12} />
              <KpiCard icon={<TrendingUp className="h-5 w-5" />} label="Avg Apps / Job"   value={summary?.avgApplicationsPerJob ?? 0}    sub="Applications per listing" delay={0.18} />
            </>
          )}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <Card className="border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Applications — {chartLabel}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              {loading ? <Skeleton className="h-48 w-full bg-muted rounded" />
                : !hasTrendData ? <EmptyChart message="No application data yet" />
                : (
                  <div className="w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height={200}>
                      <AreaChart data={trends} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="appGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%"  stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={tickInterval} />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Area type="monotone" dataKey="applications" name="Applications" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#appGradient)" dot={dayCount > 14 ? false : { r: 3, fill: 'hsl(var(--primary))', strokeWidth: 0 }} activeDot={{ r: 5 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
            </CardContent>
          </Card>

          <Card className="border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart2 className="h-4 w-4 text-accent" />
                Job Views — {chartLabel}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              {loading ? <Skeleton className="h-48 w-full bg-muted rounded" />
                : !hasTrendData ? <EmptyChart message="No view data yet" />
                : (
                  <div className="w-full min-w-0 overflow-hidden">
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={trends} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                        <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={tickInterval} />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} />
                        <Bar dataKey="views" name="Views" fill="hsl(var(--accent))" radius={[3, 3, 0, 0]} maxBarSize={dayCount > 30 ? 8 : 40} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
            </CardContent>
          </Card>
        </div>

        {/* Combined comparison chart */}
        {!loading && hasTrendData && (
          <Card className="border border-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Views vs Applications — {chartLabel}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <div className="w-full min-w-0 overflow-hidden">
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={trends} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="viewGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="hsl(var(--accent))"   stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(var(--accent))"   stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="appGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} interval={tickInterval} />
                    <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconType="circle" iconSize={8} />
                    <Area type="monotone" dataKey="views"        name="Views"        stroke="hsl(var(--accent))"   strokeWidth={2} fill="url(#viewGrad)"  dot={false} />
                    <Area type="monotone" dataKey="applications" name="Applications" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#appGrad2)" dot={false} activeDot={{ r: 5 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top 5 Leaderboards */}
        <TopJobsLeaderboard metrics={metrics} loading={loading} />

        {/* Per-job metrics table */}
        <Card className="border border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-primary" />
              Per-Job Performance
              <span className="ml-auto text-xs font-normal text-muted-foreground">{chartLabel}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-5 space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full bg-muted rounded" />)}
              </div>
            ) : !hasData ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 gap-3 text-center">
                <Briefcase className="h-12 w-12 text-muted-foreground/20" />
                <p className="font-semibold text-foreground">No jobs posted yet</p>
                <p className="text-sm text-muted-foreground max-w-xs">Post your first job to start tracking views and applications here.</p>
              </div>
            ) : (
              <div className="w-full max-w-full overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40">
                      <th className="whitespace-nowrap text-left px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Job Title</th>
                      <th className="whitespace-nowrap text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                      <th className="whitespace-nowrap text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Views</th>
                      <th className="whitespace-nowrap text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Applications</th>
                      <th className="whitespace-nowrap text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">App Rate</th>
                      <th className="whitespace-nowrap text-right px-5 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Posted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.map((m, i) => (
                      <tr key={m.jobId} className={`border-b border-border transition-colors hover:bg-muted/30 ${i % 2 === 0 ? '' : 'bg-muted/10'}`}>
                        <td className="whitespace-nowrap px-5 py-3 font-medium text-foreground max-w-[220px] truncate">{m.title}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-center">
                          <Badge variant={STATUS_VARIANT[m.status] ?? 'outline'} className="capitalize text-xs">{m.status}</Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                          <span className="flex items-center justify-end gap-1">
                            <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                            {m.views.toLocaleString()}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-foreground">
                          <span className="flex items-center justify-end gap-1">
                            <Users className="h-3.5 w-3.5 text-muted-foreground" />
                            {m.applications.toLocaleString()}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                          <AppRateBadge rate={m.appRate} views={m.views} />
                        </td>
                        <td className="whitespace-nowrap px-5 py-3 text-right text-muted-foreground text-xs">{fmtDate(m.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </DashboardLayout>
  );
}

// ── Medal colors for rank 1-3 ──────────────────────────────────────────────

const MEDAL: Record<number, { bg: string; text: string; label: string }> = {
  1: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-warning dark:text-yellow-400', label: '1st' },
  2: { bg: 'bg-muted dark:bg-slate-800',      text: 'text-muted-foreground dark:text-slate-300',   label: '2nd' },
  3: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-400', label: '3rd' },
};

interface TopJobsLeaderboardProps {
  metrics: JobMetric[];
  loading: boolean;
}

function TopJobsLeaderboard({ metrics, loading }: TopJobsLeaderboardProps) {
  const topByViews = [...metrics].sort((a, b) => b.views - a.views).slice(0, 5);
  const topByApps  = [...metrics].sort((a, b) => b.applications - a.applications).slice(0, 5);

  const maxViews = topByViews[0]?.views  || 1;
  const maxApps  = topByApps[0]?.applications || 1;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

      {/* Top 5 by Views */}
      <Card className="border border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Eye className="h-4 w-4 text-accent" />
            Top 5 Jobs by Views
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full bg-muted rounded" />
              ))}
            </div>
          ) : topByViews.length === 0 ? (
            <LeaderboardEmpty metric="views" />
          ) : (
            <ol className="space-y-2">
              {topByViews.map((m, i) => {
                const rank = i + 1;
                const pct  = maxViews > 0 ? Math.round((m.views / maxViews) * 100) : 0;
                const medal = MEDAL[rank];
                return (
                  <li key={m.jobId} className="flex items-center gap-3 group">
                    {/* Rank badge */}
                    <span className={`flex h-6 w-8 shrink-0 items-center justify-center rounded text-xs font-bold
                      ${medal ? `${medal.bg} ${medal.text}` : 'bg-muted text-muted-foreground'}`}>
                      {medal ? medal.label : `${rank}th`}
                    </span>
                    {/* Title + bar */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-medium text-foreground truncate">{m.title}</p>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    {/* Count */}
                    <span className="shrink-0 tabular-nums text-xs font-semibold text-foreground w-10 text-right">
                      {m.views.toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      {/* Top 5 by Applications */}
      <Card className="border border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            Top 5 Jobs by Applications
          </CardTitle>
        </CardHeader>
        <CardContent className="p-5 pt-0">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full bg-muted rounded" />
              ))}
            </div>
          ) : topByApps.length === 0 ? (
            <LeaderboardEmpty metric="applications" />
          ) : (
            <ol className="space-y-2">
              {topByApps.map((m, i) => {
                const rank = i + 1;
                const pct  = maxApps > 0 ? Math.round((m.applications / maxApps) * 100) : 0;
                const medal = MEDAL[rank];
                return (
                  <li key={m.jobId} className="flex items-center gap-3">
                    {/* Rank badge */}
                    <span className={`flex h-6 w-8 shrink-0 items-center justify-center rounded text-xs font-bold
                      ${medal ? `${medal.bg} ${medal.text}` : 'bg-muted text-muted-foreground'}`}>
                      {medal ? medal.label : `${rank}th`}
                    </span>
                    {/* Title + bar */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-xs font-medium text-foreground truncate">{m.title}</p>
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    {/* Count + app-rate */}
                    <div className="shrink-0 text-right w-16">
                      <p className="tabular-nums text-xs font-semibold text-foreground">
                        {m.applications.toLocaleString()}
                      </p>
                      {m.views > 0 && (
                        <p className="text-[10px] text-muted-foreground">{m.appRate}%</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

    </div>
  );
}

function LeaderboardEmpty({ metric }: { metric: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
      <TrendingUp className="h-8 w-8 text-muted-foreground/20" />
      <p className="text-sm text-muted-foreground">No {metric} data yet</p>
      <p className="text-xs text-muted-foreground/60">Rankings appear once your jobs receive {metric}</p>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-48 items-center justify-center flex-col gap-2 text-center">
      <BarChart2 className="h-8 w-8 text-muted-foreground/20" />
      <p className="text-sm text-muted-foreground">{message}</p>
      <p className="text-xs text-muted-foreground/60">Data appears once seekers view your jobs</p>
    </div>
  );
}

function AppRateBadge({ rate, views }: { rate: number; views: number }) {
  if (views === 0) {
    return <span className="text-xs text-muted-foreground">N/A</span>;
  }
  const color =
    rate >= 10 ? 'text-accent' :
    rate >= 5  ? 'text-primary' :
                 'text-muted-foreground';
  return <span className={`font-medium text-xs ${color}`}>{rate}%</span>;
}
