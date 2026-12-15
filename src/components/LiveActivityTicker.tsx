import React, { useEffect, useRef, useState } from 'react';
import { Gavel, Zap } from 'lucide-react';
import { getRecentPublicBids, getProjectTitleById } from '@/lib/api';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';

// ── Types ───────────────────────────────────────────────────────────────────
interface ActivityEvent {
  id: string;
  label: string;     // e.g. "Someone just bid on React Native App"
  amount: string;    // e.g. "₹42,000"
  category: string;
  ts: number;        // epoch ms — used to age-sort
}

// ── Anonymised label helpers ─────────────────────────────────────────────────
const OPENERS = [
  'Someone just bid on',
  'A freelancer proposed on',
  'New proposal for',
  'Just submitted a bid on',
  'A developer bid on',
];
function opener(seed: number) { return OPENERS[seed % OPENERS.length]; }

// ── Inner scrolling strip ───────────────────────────────────────────────────
function TickerStrip({ events }: { events: ActivityEvent[] }) {
  // Duplicate list so the scroll loops seamlessly
  const items = [...events, ...events];
  const speed = Math.max(30, events.length * 8); // seconds for one full pass

  return (
    <div className="flex gap-0 overflow-hidden whitespace-nowrap w-full">
      <div
        className="flex gap-4 shrink-0 animate-none"
        style={{
          animation: `activity-ticker-scroll ${speed}s linear infinite`,
          willChange: 'transform',
        }}
      >
        {items.map((ev, i) => (
          <span
            key={`${ev.id}-${i}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-1.5 text-xs font-medium text-white/80 backdrop-blur-sm shrink-0"
          >
            <Gavel className="h-3 w-3 text-warning shrink-0" />
            <span className="text-white/60">{opener(ev.ts)}</span>
            <span className="font-semibold text-white truncate max-w-[160px]">{ev.label}</span>
            <span className="text-warning font-bold">{ev.amount}</span>
            <span className="inline-flex items-center gap-1 text-[10px] text-white/40">
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="animate-ping absolute h-full w-full rounded-full bg-accent opacity-60" />
                <span className="relative rounded-full h-1.5 w-1.5 bg-accent" />
              </span>
              live
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────
export default function LiveActivityTicker() {
  const { formatAmount } = useCurrency();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const seedCounterRef = useRef(0);

  // ── Seed from recent bids ─────────────────────────────────────────────
  useEffect(() => {
    getRecentPublicBids(16).then(raw => {
      const seeded: ActivityEvent[] = raw
        .filter((b: any) => b.freelance_projects?.title)
        .map((b: any) => ({
          id: b.id,
          label: b.freelance_projects.title as string,
          amount: formatAmount(b.proposed_price as number),
          category: (b.freelance_projects.category as string) ?? 'Freelance',
          ts: new Date(b.created_at).getTime(),
        }));
      if (seeded.length > 0) setEvents(seeded);
    }).catch(() => {/* silent */});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Supabase Realtime: prepend new events (via shared hook — prevents duplicate channels) ──
  useRealtimeChannel('activity-ticker-bids', [
    {
      event: 'INSERT',
      table: 'freelance_bids',
      callback: async (payload) => {
        const newRow = payload.new as { id: string; project_id: string; proposed_price: number; created_at: string };
        if (!newRow?.project_id) return;
        try {
          const proj = await getProjectTitleById(newRow.project_id);
          if (!proj) return;
          const ev: ActivityEvent = {
            id: newRow.id,
            label: proj.title,
            amount: formatAmount(newRow.proposed_price),
            category: proj.category,
            ts: Date.now(),
          };
          setEvents(prev => [ev, ...prev].slice(0, 20));
        } catch { /* silent */ }
      },
    },
  ], [formatAmount]);

  if (events.length === 0) return null;

  return (
    <div className="relative z-10 border-t border-white/10 bg-black/25 backdrop-blur-sm py-2.5 overflow-hidden">
      {/* Left fade */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-16 z-10 bg-gradient-to-r from-black/40 to-transparent" />
      {/* Right fade */}
      <div className="pointer-events-none absolute right-0 top-0 h-full w-16 z-10 bg-gradient-to-l from-black/40 to-transparent" />

      <div className="flex items-center gap-3 px-4">
        {/* Label pill */}
        <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-warning/20 border border-warning/30 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-warning z-20">
          <Zap className="h-3 w-3 fill-warning" /> Live Bids
        </span>
        <div className="flex-1 min-w-0 overflow-hidden">
          <TickerStrip events={events} />
        </div>
      </div>
    </div>
  );
}
