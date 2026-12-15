import React, { useEffect, useState } from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceArea,
  TooltipProps,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Zap, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getBoostRoiData } from '@/lib/rentmyskill';
import type { BoostRoiSummary, BoostRoiPoint } from '@/lib/rentmyskill';

// ── Custom tooltip ─────────────────────────────────────────────────────────────
function RoiTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const isBoosted = payload[0]?.payload?.boosted as boolean;
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3 shadow-lg text-sm space-y-1 min-w-[160px]">
      <p className="font-semibold text-foreground flex items-center gap-1.5">
        {label}
        {isBoosted && (
          <Badge className="text-[10px] bg-primary/20 text-primary border-primary/40 gap-0.5 py-0">
            <Zap className="h-2.5 w-2.5" />Boosted
          </Badge>
        )}
      </p>
      {payload.map(p => (
        <p key={p.dataKey} className="text-xs text-muted-foreground flex items-center justify-between gap-3">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: p.color }} />
            {p.name}
          </span>
          <span className="font-semibold text-foreground">{p.value}</span>
        </p>
      ))}
    </div>
  );
}

// ── Stat pill ──────────────────────────────────────────────────────────────────
function StatPill({
  label, boosted, baseline, unit = '',
}: {
  label: string;
  boosted: number;
  baseline: number;
  unit?: string;
}) {
  const lift = baseline === 0
    ? boosted > 0 ? 100 : 0
    : ((boosted - baseline) / baseline) * 100;
  const positive = lift > 0;
  const neutral  = lift === 0;

  return (
    <div className="rounded-xl border border-border bg-card/60 p-4 flex flex-col gap-2">
      <p className="text-xs text-muted-foreground font-medium">{label}</p>
      <div className="flex items-end gap-3 flex-wrap">
        <div>
          <p className="text-[10px] text-muted-foreground mb-0.5">During boost</p>
          <p className="text-xl font-bold text-primary">
            {boosted.toFixed(2)}{unit}
            <span className="text-xs font-normal text-muted-foreground ml-1">/ day</span>
          </p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground mb-0.5">Baseline</p>
          <p className="text-lg font-semibold text-foreground">
            {baseline.toFixed(2)}{unit}
            <span className="text-xs font-normal text-muted-foreground ml-1">/ day</span>
          </p>
        </div>
      </div>
      <div className={`inline-flex items-center gap-1 text-xs font-semibold w-fit px-2 py-0.5 rounded-full ${
        neutral  ? 'bg-muted text-muted-foreground'
        : positive ? 'bg-success/10 text-success'
        : 'bg-destructive/10 text-destructive'
      }`}>
        {neutral  ? <Minus className="h-3 w-3" />
        : positive ? <TrendingUp className="h-3 w-3" />
        : <TrendingDown className="h-3 w-3" />}
        {neutral ? 'No change' : `${positive ? '+' : ''}${lift.toFixed(0)}% vs baseline`}
      </div>
    </div>
  );
}

// ── Shared reference-area layer: boost windows ─────────────────────────────────
function BoostReferenceAreas({ series }: { series: BoostRoiPoint[] }) {
  // Collect contiguous boosted ranges
  const ranges: { start: string; end: string }[] = [];
  let rangeStart: string | null = null;
  series.forEach((p, i) => {
    if (p.boosted && rangeStart === null) rangeStart = p.date;
    if (!p.boosted && rangeStart !== null) {
      ranges.push({ start: rangeStart, end: series[i - 1].date });
      rangeStart = null;
    }
  });
  if (rangeStart !== null) ranges.push({ start: rangeStart, end: series[series.length - 1].date });

  return (
    <>
      {ranges.map(r => (
        <ReferenceArea
          key={r.start}
          x1={r.start} x2={r.end}
          fill="hsl(var(--primary))"
          fillOpacity={0.08}
          strokeOpacity={0}
        />
      ))}
    </>
  );
}

// ── Tick formatter: show only every Nth label to avoid crowding ───────────────
function makeTickFormatter(series: BoostRoiPoint[]) {
  const step = Math.max(1, Math.floor(series.length / 10));
  return (value: string, index: number) =>
    index % step === 0 ? value.slice(5) : ''; // show MM-DD only
}

// ── Main component ─────────────────────────────────────────────────────────────
interface Props {
  providerId: string;
}

export default function BoostRoiChart({ providerId }: Props) {
  const [data, setData]     = useState<BoostRoiSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(false);

  useEffect(() => {
    setLoading(true);
    getBoostRoiData(providerId)
      .then(setData)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [providerId]);

  if (loading) return <Skeleton className="h-80 rounded-xl w-full" />;
  if (error)   return null;
  if (!data?.hasBoostData) {
    return (
      <Card className="border border-border">
        <CardContent className="p-8 text-center">
          <Zap className="h-8 w-8 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-semibold mb-1">No boost data yet</p>
          <p className="text-sm text-muted-foreground">
            Boost a skill listing to see how it affects enquiries and bookings over time.
          </p>
        </CardContent>
      </Card>
    );
  }

  const tickFmt = makeTickFormatter(data.series);

  return (
    <div className="space-y-4">
      {/* Summary pills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatPill
          label="Enquiries per day"
          boosted={data.avgEnquiriesBoosted}
          baseline={data.avgEnquiriesBaseline}
        />
        <StatPill
          label="Bookings per day"
          boosted={data.avgBookingsBoosted}
          baseline={data.avgBookingsBaseline}
        />
      </div>

      {/* Chart */}
      <Card className="border border-border">
        <CardHeader className="pb-2 pt-5 px-6">
          <CardTitle className="text-base flex items-center gap-2">
            <Zap className="h-4 w-4 text-primary" /> Boost ROI — Enquiries &amp; Bookings Over Time
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            <span
              className="inline-block h-2.5 w-6 rounded-sm mr-1 align-middle opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            />
            Shaded areas = active boost windows
          </p>
        </CardHeader>
        <CardContent className="px-4 pb-5">
          <div className="w-full min-w-0 overflow-hidden h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.series} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="enqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />

                <XAxis
                  dataKey="date"
                  tickFormatter={tickFmt}
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                  axisLine={false}
                  tickLine={false}
                  width={28}
                />

                <Tooltip content={<RoiTooltip />} />

                <Legend
                  layout="horizontal"
                  wrapperStyle={{ paddingTop: 12, fontSize: 12 }}
                  formatter={(value) => <span className="text-muted-foreground">{value}</span>}
                />

                {/* Boost window shading */}
                <BoostReferenceAreas series={data.series} />

                {/* Enquiries bars */}
                <Bar
                  dataKey="enquiries"
                  name="Enquiries"
                  fill="url(#enqGrad)"
                  radius={[3, 3, 0, 0]}
                  maxBarSize={18}
                />

                {/* Bookings line */}
                <Line
                  type="monotone"
                  dataKey="bookings"
                  name="Bookings"
                  stroke="hsl(var(--success, 142 71% 45%))"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
