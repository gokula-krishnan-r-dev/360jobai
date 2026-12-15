import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Trophy, Target, TrendingUp, Gavel, IndianRupee,
  CheckCircle2, XCircle, Clock, ArrowRight, Flame,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  LineChart, Line,
} from 'recharts';
import type { FreelanceBid } from '@/types/types';
import { cn } from '@/lib/utils';

// ── helpers ──────────────────────────────────────────────────────────────────
function fmtMonth(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}
function fmtAmt(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

// ── stat card ────────────────────────────────────────────────────────────────
function Stat({
  icon, label, value, sub, highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <Card className={cn('border', highlight && 'border-primary/40 bg-primary/5')}>
      <CardContent className="p-4 flex items-start gap-3">
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
          highlight ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground')}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={cn('text-lg font-bold tabular-nums', highlight && 'text-primary')}>{value}</p>
          {sub && <p className="text-[10px] text-muted-foreground">{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

// ── custom tooltip ────────────────────────────────────────────────────────────
function CustomBarTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover p-2.5 shadow-lg text-xs space-y-1 min-w-[120px]">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }} className="flex items-center justify-between gap-3">
          <span>{p.name}</span><span className="font-bold">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

function CustomPieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value, payload: d } = payload[0];
  return (
    <div className="rounded-lg border border-border bg-popover p-2.5 shadow-lg text-xs">
      <p className="font-semibold" style={{ color: d.fill }}>{name}</p>
      <p className="text-muted-foreground">{value} bid{value !== 1 ? 's' : ''} ({d.pct}%)</p>
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────
export default function BidWinRateAnalytics() {
  const [bids, setBids]     = useState<FreelanceBid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { if (!ignore) setLoading(false); return; }
      const { data } = await supabase
        .from('freelance_bids')
        .select('id, project_id, status, proposed_price, created_at, freelance_projects!project_id(id, title, category)')
        .eq('freelancer_id', user.id)
        .order('created_at', { ascending: true });
      if (!ignore) {
        setBids((data ?? []) as unknown as FreelanceBid[]);
        setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, []);

  // ── derived analytics ───────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total    = bids.length;
    const awarded  = bids.filter(b => b.status === 'awarded').length;
    const rejected = bids.filter(b => b.status === 'rejected').length;
    const pending  = bids.filter(b => b.status === 'pending').length;
    const winRate  = total > 0 ? Math.round((awarded / total) * 100) : 0;
    const totalEarned = bids
      .filter(b => b.status === 'awarded')
      .reduce((s, b) => s + (b.proposed_price ?? 0), 0);
    const avgBid = total > 0
      ? Math.round(bids.reduce((s, b) => s + (b.proposed_price ?? 0), 0) / total)
      : 0;
    return { total, awarded, rejected, pending, winRate, totalEarned, avgBid };
  }, [bids]);

  // Monthly bar chart: awarded vs rejected vs pending per month
  const monthlyData = useMemo(() => {
    const map: Record<string, { month: string; Awarded: number; Rejected: number; Pending: number }> = {};
    bids.forEach(b => {
      const key = fmtMonth(b.created_at);
      if (!map[key]) map[key] = { month: key, Awarded: 0, Rejected: 0, Pending: 0 };
      if (b.status === 'awarded')  map[key].Awarded++;
      else if (b.status === 'rejected') map[key].Rejected++;
      else map[key].Pending++;
    });
    return Object.values(map).slice(-8); // last 8 months
  }, [bids]);

  // Cumulative win-rate trend
  const trendData = useMemo(() => {
    let won = 0; let total = 0;
    return bids.slice(-20).map(b => {
      total++;
      if (b.status === 'awarded') won++;
      return {
        label: fmtMonth(b.created_at),
        'Win Rate %': total > 0 ? Math.round((won / total) * 100) : 0,
      };
    });
  }, [bids]);

  // Pie data
  const pieData = useMemo(() => {
    const t = bids.length || 1;
    return [
      { name: 'Won',     value: stats.awarded,  pct: Math.round(stats.awarded  / t * 100), fill: 'hsl(var(--primary))' },
      { name: 'Pending', value: stats.pending,  pct: Math.round(stats.pending  / t * 100), fill: 'hsl(var(--muted-foreground))' },
      { name: 'Rejected',value: stats.rejected, pct: Math.round(stats.rejected / t * 100), fill: 'hsl(var(--destructive))' },
    ].filter(d => d.value > 0);
  }, [stats, bids]);

  // Category win rates
  const categoryData = useMemo(() => {
    const map: Record<string, { cat: string; total: number; won: number }> = {};
    bids.forEach(b => {
      const cat = (b.freelance_projects as any)?.category ?? 'Other';
      if (!map[cat]) map[cat] = { cat, total: 0, won: 0 };
      map[cat].total++;
      if (b.status === 'awarded') map[cat].won++;
    });
    return Object.values(map)
      .map(d => ({ ...d, 'Win Rate %': Math.round((d.won / d.total) * 100) }))
      .sort((a, b) => b['Win Rate %'] - a['Win Rate %'])
      .slice(0, 6);
  }, [bids]);

  if (loading) {
    return (
      <Card className="border border-border">
        <CardHeader className="pb-3">
          <Skeleton className="h-5 w-48" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
          <Skeleton className="h-52 w-full rounded-xl" />
        </CardContent>
      </Card>
    );
  }

  if (bids.length === 0) {
    return (
      <Card className="border border-dashed bg-muted/30">
        <CardContent className="py-10 flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Gavel className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">No bid history yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Start bidding on freelance projects to see your win-rate analytics here.
            </p>
          </div>
          <Button asChild size="sm" className="mt-1 gap-1.5">
            <Link to="/bidding"><Gavel className="h-4 w-4" /> Browse Projects</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Section header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
            <TrendingUp className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">Bid Analytics</h2>
            <p className="text-[11px] text-muted-foreground">Your personal bidding performance</p>
          </div>
        </div>
        <Button variant="outline" size="sm" asChild className="gap-1.5 text-xs">
          <Link to="/bidding">View All <ArrowRight className="h-3.5 w-3.5" /></Link>
        </Button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat icon={<Gavel className="h-4 w-4" />}         label="Total Bids"   value={stats.total}         sub="All time" />
        <Stat icon={<Trophy className="h-4 w-4" />}        label="Win Rate"     value={`${stats.winRate}%`} sub={`${stats.awarded} won`} highlight={stats.winRate > 0} />
        <Stat icon={<IndianRupee className="h-4 w-4" />}   label="Total Earned" value={fmtAmt(stats.totalEarned)} sub="From won bids" highlight={stats.totalEarned > 0} />
        <Stat icon={<Target className="h-4 w-4" />}        label="Avg Bid"      value={fmtAmt(stats.avgBid)} sub="Per proposal" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Monthly bids bar chart */}
        <Card className="border border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Monthly Bid Outcomes
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} barSize={12} barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={24} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'hsl(var(--muted))' }} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
                <Bar dataKey="Awarded"  fill="hsl(var(--primary))"     radius={[3,3,0,0]} />
                <Bar dataKey="Pending"  fill="hsl(var(--muted-foreground))" radius={[3,3,0,0]} />
                <Bar dataKey="Rejected" fill="hsl(var(--destructive))" radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status breakdown pie */}
        <Card className="border border-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Bid Status Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 flex items-center justify-center">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData} cx="50%" cy="50%"
                  innerRadius={48} outerRadius={72}
                  paddingAngle={3} dataKey="value"
                >
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Win-rate trend line + category bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

        {/* Cumulative win-rate trend */}
        {trendData.length > 1 && (
          <Card className="border border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Win Rate Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={160}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={28} unit="%" />
                  <Tooltip formatter={(v: number) => [`${v}%`, 'Win Rate']} contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))', background: 'hsl(var(--popover))' }} />
                  <Line type="monotone" dataKey="Win Rate %" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3, fill: 'hsl(var(--primary))' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Win rate by category */}
        {categoryData.length > 0 && (
          <Card className="border border-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Win Rate by Category
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={160}>
                <BarChart data={categoryData} layout="vertical" barSize={10}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} unit="%" />
                  <YAxis type="category" dataKey="cat" tick={{ fontSize: 9, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} width={80} />
                  <Tooltip formatter={(v: number) => [`${v}%`, 'Win Rate']} contentStyle={{ fontSize: 11, borderRadius: 8, border: '1px solid hsl(var(--border))', background: 'hsl(var(--popover))' }} />
                  <Bar dataKey="Win Rate %" fill="hsl(var(--primary))" radius={[0,3,3,0]} background={{ fill: 'hsl(var(--muted))', radius: 3 }} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Performance badge */}
      <div className={cn(
        'rounded-xl border px-4 py-3 flex items-center gap-3',
        stats.winRate >= 50 ? 'border-primary/30 bg-primary/5' :
        stats.winRate >= 25 ? 'border-warning/30 bg-warning/5' :
        'border-border bg-muted/30'
      )}>
        {stats.winRate >= 50
          ? <Flame className="h-5 w-5 text-rose-500 shrink-0" />
          : stats.winRate >= 25
          ? <TrendingUp className="h-5 w-5 text-warning shrink-0" />
          : <Target className="h-5 w-5 text-muted-foreground shrink-0" />}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">
            {stats.winRate >= 50 ? `🔥 Top Performer — ${stats.winRate}% win rate!` :
             stats.winRate >= 25 ? `📈 Good Progress — ${stats.winRate}% win rate` :
             `Keep bidding — ${stats.total} bid${stats.total !== 1 ? 's' : ''} submitted`}
          </p>
          <p className="text-xs text-muted-foreground">
            {stats.awarded} won · {stats.pending} pending · {stats.rejected} not selected
          </p>
        </div>
        {stats.winRate < 50 && (
          <Button size="sm" variant="outline" asChild className="shrink-0 gap-1.5 text-xs">
            <Link to="/bidding"><Gavel className="h-3.5 w-3.5" /> Bid More</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
