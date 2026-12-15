import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp, IndianRupee, CheckCircle2, Clock,
  BarChart2, Lock, AlertCircle, Zap, ArrowLeft,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { getEarningsSummary, getMyBookingsAsProvider } from '@/lib/rentmyskill';
import type { EarningsSummary, RmsBooking } from '@/lib/rentmyskill';
import BoostRoiChart from '@/components/rentmyskill/BoostRoiChart';

export default function RentMySkillEarnings() {
  const navigate          = useNavigate();
  const { user, profile } = useAuth();
  const { sub } = useSubscription();

  const [summary, setSummary] = useState<EarningsSummary | null>(null);
  const [bookings, setBookings] = useState<RmsBooking[]>([]);
  const [loading, setLoading] = useState(true);

  const hasAccess = !!sub;

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getEarningsSummary(user.id),
      getMyBookingsAsProvider(),
    ]).then(([s, b]) => {
      setSummary(s);
      setBookings(b.filter(b => b.status === 'completed').slice(0, 20));
    }).catch(() => toast.error('Failed to load earnings'))
      .finally(() => setLoading(false));
  }, [user]);

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-primary/30 bg-primary/5 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="h-10 w-10 text-primary mx-auto mb-4" />
            <p className="font-semibold mb-4">Subscription required to view earnings.</p>
            <Link to="/pricing"><Button>View Plans</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="border-b border-border bg-card/40 py-8">
        <div className="container mx-auto px-4 max-w-5xl">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" /> RentMySkill Earnings
          </h1>
          <p className="text-xs text-success mt-1">You keep 100% — zero platform commission.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl py-8 space-y-6">
        {loading ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
            </div>
            <Skeleton className="h-64 rounded-xl" />
          </>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: <IndianRupee className="h-5 w-5" />, label: 'Total Earned', value: `₹${(summary?.total ?? 0).toLocaleString()}`, color: 'text-success' },
                { icon: <Clock className="h-5 w-5" />, label: 'Pending', value: `₹${(summary?.pending ?? 0).toLocaleString()}`, color: 'text-warning' },
                { icon: <CheckCircle2 className="h-5 w-5" />, label: 'Completed Bookings', value: summary?.completed_bookings ?? 0, color: 'text-primary' },
              ].map(c => (
                <Card key={c.label} className="border border-border">
                  <CardContent className="p-5 flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ${c.color}`}>
                      {c.icon}
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{c.label}</p>
                      <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Earnings chart */}
            {summary && summary.monthly.length > 0 && (
              <Card className="border border-border">
                <CardHeader className="pb-2 pt-5 px-6">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart2 className="h-4 w-4 text-primary" /> Monthly Earnings (₹)
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-6 pb-5">
                  <div className="w-full min-w-0 overflow-hidden h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={summary.monthly}>
                        <defs>
                          <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip
                          contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }}
                          labelStyle={{ color: 'hsl(var(--foreground))' }}
                        />
                        <Area type="monotone" dataKey="amount" stroke="hsl(var(--primary))" fill="url(#earningsGrad)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Boost ROI chart */}
            {user && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Zap className="h-4 w-4 text-primary" />
                  <h2 className="text-base font-semibold">Boost ROI</h2>
                  <Badge className="text-[10px] bg-primary/10 text-primary border-primary/30">How boosts affected your enquiries &amp; bookings</Badge>
                </div>
                <BoostRoiChart providerId={user.id} />
              </div>
            )}

            {/* Recent transactions */}
            <Card className="border border-border">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base">Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                {bookings.length === 0 ? (
                  <div className="text-center py-10">
                    <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                    <p className="text-sm text-muted-foreground">No completed bookings yet.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap">
                      <thead>
                        <tr className="border-b border-border">
                          {['Date','Customer','Skill','Type','Amount'].map(h => (
                            <th key={h} className="text-left text-xs font-semibold text-muted-foreground py-2 pr-4">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {bookings.map(b => (
                          <tr key={b.id} className="border-b border-border/50 hover:bg-card/40 transition-colors">
                            <td className="py-2.5 pr-4 text-xs text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</td>
                            <td className="py-2.5 pr-4 text-sm">{b.customer?.full_name ?? '—'}</td>
                            <td className="py-2.5 pr-4 text-sm">{b.rms_skills?.title ?? '—'}</td>
                            <td className="py-2.5 pr-4">
                              <Badge variant="secondary" className="text-[10px]">{b.service_type}</Badge>
                            </td>
                            <td className="py-2.5 text-sm font-semibold text-success">₹{b.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
