import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import {
  Zap, Star, Crown, Calendar, CreditCard, BarChart3,
  ArrowUpRight, CheckCircle, XCircle, Clock,
  Briefcase, Send, Sparkles,
} from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────────────
interface Subscription {
  id: string;
  plan: 'basic' | 'gold' | 'premium';
  status: 'active' | 'cancelled' | 'expired';
  applications_used: number;
  bids_used: number;
  current_period_start: string;
  current_period_end: string;
  cancelled_at: string | null;
  created_at: string;
}

interface Order {
  id: string;
  plan: string | null;
  total_amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  customer_email: string | null;
  completed_at: string | null;
  created_at: string;
}

// ── Plan config ──────────────────────────────────────────────────────────────
const PLAN_CONFIG = {
  basic:   { name: 'Starter',      icon: <Zap className="h-4 w-4" />,   color: '#60a5fa', glow: 'rgba(96,165,250,0.18)',   price: 249,  applications: 10, bids: 5  },
  gold:    { name: 'Professional', icon: <Star className="h-4 w-4" />,  color: '#a78bfa', glow: 'rgba(167,139,250,0.22)',  price: 729,  applications: 50, bids: 25 },
  premium: { name: 'Enterprise',   icon: <Crown className="h-4 w-4" />, color: '#f472b6', glow: 'rgba(244,114,182,0.18)',  price: 2419, applications: -1, bids: -1 },
} as const;

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
function daysLeft(iso: string) {
  return Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
}

// ── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: Order['status'] | Subscription['status'] }) {
  if (status === 'completed' || status === 'active')
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
        style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399', border: '1px solid rgba(52,211,153,0.25)' }}>
        <CheckCircle className="h-3 w-3" />{status}
      </span>
    );
  if (status === 'pending')
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
        style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}>
        <Clock className="h-3 w-3" />pending
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold"
      style={{ background: 'rgba(248,113,113,0.12)', color: '#f87171', border: '1px solid rgba(248,113,113,0.25)' }}>
      <XCircle className="h-3 w-3" />{status}
    </span>
  );
}

// ── Quota bar ─────────────────────────────────────────────────────────────────
function QuotaBar({ used, max, label, icon, accentColor }: { used: number; max: number; label: string; icon: React.ReactNode; accentColor: string }) {
  const unlimited = max === -1;
  const pct = unlimited ? 100 : Math.min(100, Math.round((used / max) * 100));
  const barColor = pct >= 90 ? '#f87171' : pct >= 70 ? '#fbbf24' : accentColor;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1.5" style={{ color: 'rgba(255,255,255,0.55)' }}>{icon}{label}</span>
        <span className="font-semibold tabular-nums text-xs" style={{ color: unlimited ? accentColor : 'rgba(255,255,255,0.8)' }}>
          {unlimited ? '∞ Unlimited' : `${used} / ${max}`}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full" style={{ background: 'rgba(255,255,255,0.07)' }}>
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${unlimited ? 100 : pct}%`, background: unlimited ? `linear-gradient(90deg,${accentColor},${accentColor}99)` : barColor, boxShadow: `0 0 8px ${barColor}55` }} />
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function SubscriptionPage() {
  const { user } = useAuth();
  const [sub, setSub] = useState<Subscription | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [subRes, ordersRes] = await Promise.all([
        supabase.from('subscriptions').select('*').eq('user_id', user.id).eq('status', 'active').order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(20),
      ]);
      setSub(subRes.data as Subscription | null);
      setOrders((ordersRes.data ?? []) as Order[]);
    } catch {
      toast.error('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (loading) return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl animate-pulse"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }} />
        ))}
      </div>
    </DashboardLayout>
  );

  const plan = sub ? PLAN_CONFIG[sub.plan] : null;
  const remaining = sub ? daysLeft(sub.current_period_end) : 0;

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.45, delay, ease: [0.0, 0.0, 0.2, 1] as const },
  });

  return (
    <DashboardLayout>
      <PageMeta title="Subscription | 360JobAI" description="Manage your 360JobAI premium subscription plan, billing, and benefits." />
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6">

        {/* ── Header ── */}
        <motion.div {...fadeUp(0)} className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black text-white">Subscription</h1>
            <p className="text-sm mt-0.5" style={{ color: 'rgba(255,255,255,0.45)' }}>Manage your plan and view payment history</p>
          </div>
          <Link to="/pricing">
            <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90 shrink-0"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
              <ArrowUpRight className="h-4 w-4" />
              {sub ? 'Upgrade Plan' : 'Subscribe Now'}
            </button>
          </Link>
        </motion.div>

        {/* ── Active subscription card ── */}
        {sub && plan ? (
          <motion.div {...fadeUp(0.1)}
            className="rounded-2xl p-5 space-y-5 relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.12) 0%,rgba(13,8,32,0.9) 100%)', border: '1px solid rgba(167,139,250,0.25)' }}>
            {/* glow */}
            <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full opacity-20"
              style={{ background: `radial-gradient(ellipse,${plan.color} 0%,transparent 70%)` }} />

            {/* Plan header */}
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: plan.glow, color: plan.color }}>
                  {plan.icon}
                </div>
                <div>
                  <p className="text-base font-black text-white">{plan.name}</p>
                  <p className="text-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>₹{plan.price}/month</p>
                </div>
              </div>
              <StatusBadge status={sub.status} />
            </div>

            {/* Quota bars */}
            <div className="rounded-xl p-4 space-y-4"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <p className="text-[11px] font-semibold uppercase tracking-widest flex items-center gap-1.5"
                style={{ color: 'rgba(255,255,255,0.4)' }}>
                <BarChart3 className="h-3.5 w-3.5" /> Monthly Usage
              </p>
              <QuotaBar used={sub.applications_used} max={plan.applications} label="Job Applications"
                icon={<Briefcase className="h-3.5 w-3.5" />} accentColor={plan.color} />
              <QuotaBar used={sub.bids_used} max={plan.bids} label="Freelance Bids"
                icon={<Send className="h-3.5 w-3.5" />} accentColor={plan.color} />
            </div>

            {/* Period grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Period start', value: fmt(sub.current_period_start), icon: <Calendar className="h-3.5 w-3.5" /> },
                { label: 'Renews on',    value: fmt(sub.current_period_end),   icon: <Calendar className="h-3.5 w-3.5" /> },
                { label: 'Days left',    value: `${remaining}d`,               icon: <Clock className="h-3.5 w-3.5" />, highlight: remaining <= 5 },
              ].map(item => (
                <div key={item.label} className="rounded-xl p-3 text-center"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <p className="text-[10px] flex items-center justify-center gap-1 mb-1"
                    style={{ color: 'rgba(255,255,255,0.4)' }}>{item.icon}{item.label}</p>
                  <p className="text-sm font-bold"
                    style={{ color: item.highlight ? '#f87171' : 'rgba(255,255,255,0.85)' }}>{item.value}</p>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link to="/pricing">
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                  style={{ background: 'rgba(167,139,250,0.12)', color: '#a78bfa', border: '1px solid rgba(167,139,250,0.25)' }}>
                  <ArrowUpRight className="h-3.5 w-3.5" /> Upgrade
                </button>
              </Link>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Renews every 30 days.{' '}
                <Link to="/contact" className="hover:underline" style={{ color: '#a78bfa' }}>Contact support</Link> to cancel.
              </p>
            </div>
          </motion.div>
        ) : (
          /* ── No subscription empty state ── */
          <motion.div {...fadeUp(0.1)}
            className="rounded-2xl p-10 flex flex-col items-center text-center gap-5"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px dashed rgba(255,255,255,0.1)' }}>
            <div className="h-16 w-16 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.25)' }}>
              <Sparkles className="h-7 w-7" style={{ color: '#a78bfa' }} />
            </div>
            <div className="space-y-1.5">
              <p className="text-lg font-black text-white">No active subscription</p>
              <p className="text-sm max-w-xs" style={{ color: 'rgba(255,255,255,0.45)' }}>
                Subscribe to apply for jobs and submit bids on freelance projects.
              </p>
            </div>
            <Link to="/pricing">
              <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#9333ea)' }}>
                <Zap className="h-4 w-4" /> View Plans
              </button>
            </Link>
          </motion.div>
        )}

        {/* ── Payment history ── */}
        <motion.div {...fadeUp(0.2)}
          className="rounded-2xl overflow-hidden"
          style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
          {/* Section header */}
          <div className="flex items-center gap-2 px-5 py-4"
            style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="h-7 w-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'rgba(167,139,250,0.15)' }}>
              <CreditCard className="h-3.5 w-3.5" style={{ color: '#a78bfa' }} />
            </div>
            <h2 className="text-sm font-bold text-white">Payment History</h2>
          </div>

          {orders.length === 0 ? (
            <div className="py-12 text-center" style={{ color: 'rgba(255,255,255,0.35)' }}>
              <CreditCard className="h-8 w-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No transactions yet.</p>
            </div>
          ) : (
            <div>
              {orders.map((order, i) => {
                const planCfg = order.plan ? PLAN_CONFIG[order.plan as keyof typeof PLAN_CONFIG] : null;
                return (
                  <div key={order.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors"
                    style={{
                      borderBottom: i < orders.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                      background: 'rgba(13,8,32,0.6)',
                    }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(13,8,32,0.6)'}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 shrink-0 rounded-lg flex items-center justify-center"
                        style={{ background: planCfg ? planCfg.glow : 'rgba(255,255,255,0.06)', color: planCfg?.color ?? 'rgba(255,255,255,0.4)' }}>
                        {planCfg?.icon ?? <CreditCard className="h-3.5 w-3.5" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{planCfg?.name ?? 'Subscription'}</p>
                        <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>{fmt(order.created_at)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-bold tabular-nums text-white">
                        ₹{order.total_amount.toLocaleString('en-IN')}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>

      </div>
    </DashboardLayout>
  );
}
