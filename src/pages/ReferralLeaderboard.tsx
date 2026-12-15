import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Trophy, Copy, Gift, Users, Star, TrendingUp, Check } from 'lucide-react';
import { toast } from 'sonner';
import PageMeta from '@/components/common/PageMeta';

interface ReferralCode { id: string; code: string }
interface ReferralConversion { id: string; referred_user_id: string; created_at: string; referral_code: string }
interface PointLedger { id: string; points: number; transaction_type: string; description: string | null; created_at: string }
interface LeaderEntry { code: string; conversions: number; user_name: string | null }

export default function ReferralLeaderboard() {
  const { user, profile } = useAuth();
  const [myCode, setMyCode] = useState<ReferralCode | null>(null);
  const [conversions, setConversions] = useState<ReferralConversion[]>([]);
  const [points, setPoints] = useState<PointLedger[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let ignore = false;
    (async () => {
      // Load leaderboard (public)
      const { data: leaders } = await supabase
        .from('referral_codes')
        .select('code, referral_conversions(id), profiles!user_id(full_name)')
        .order('created_at', { ascending: true })
        .limit(20);

      const lb: LeaderEntry[] = ((leaders ?? []) as unknown as Array<{
        code: string;
        referral_conversions: { id: string }[];
        profiles: { full_name: string | null } | null;
      }>)
        .map(r => ({
          code: r.code,
          conversions: r.referral_conversions?.length ?? 0,
          user_name: r.profiles?.full_name ?? null,
        }))
        .filter(e => e.conversions > 0)
        .sort((a, b) => b.conversions - a.conversions)
        .slice(0, 10);

      if (!ignore) setLeaderboard(lb);

      if (user) {
        const [codeRes, convRes, ptRes] = await Promise.all([
          supabase.from('referral_codes').select('id, code').eq('user_id', user.id).single(),
          supabase.from('referral_conversions').select('id, referred_user_id, created_at, referral_code').limit(20),
          supabase.from('referral_points').select('id, points, transaction_type, description, created_at').eq('user_id', user.id).order('created_at', { ascending: false }),
        ]);

        if (!ignore) {
          if (codeRes.data) {
            setMyCode(codeRes.data as ReferralCode);
            // filter conversions by my code
            const myConversions = (convRes.data ?? []).filter(
              (c: ReferralConversion) => c.referral_code === (codeRes.data as ReferralCode).code
            );
            setConversions(myConversions as ReferralConversion[]);
          } else {
            // Auto-create referral code
            const code = `${(profile?.full_name ?? 'user').toLowerCase().replace(/\s+/g, '').slice(0, 8)}${Math.random().toString(36).slice(2, 7)}`;
            const { data: newCode } = await supabase.from('referral_codes').insert({ user_id: user.id, code }).select().single();
            if (!ignore && newCode) setMyCode(newCode as ReferralCode);
          }
          setPoints((ptRes.data ?? []) as PointLedger[]);
        }
      }
      if (!ignore) setLoading(false);
    })();
    return () => { ignore = true; };
  }, [user, profile]);

  const totalPoints = points.filter(p => p.transaction_type === 'earned').reduce((s, p) => s + p.points, 0)
    - points.filter(p => p.transaction_type === 'redeemed').reduce((s, p) => s + p.points, 0);

  const referralUrl = myCode ? `${window.location.origin}/register?ref=${myCode.code}` : '';

  const copyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    toast.success('Referral link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRedeem = async () => {
    if (!user) return;
    if (totalPoints < 100) { toast.error('You need at least 100 points to redeem'); return; }
    const { error } = await supabase.from('referral_points').insert({
      user_id: user.id,
      points: -100,
      transaction_type: 'redeemed',
      description: 'Redeemed for Featured Profile (7 days)',
    });
    if (!error) {
      toast.success('Redeemed! Your profile will be featured for 7 days.');
      const { data } = await supabase.from('referral_points').select('id, points, transaction_type, description, created_at').eq('user_id', user.id).order('created_at', { ascending: false });
      setPoints((data ?? []) as PointLedger[]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Refer & Earn | 360JobAI — Invite Friends, Earn Rewards"
        description="Invite friends to 360JobAI and earn points for every successful referral. Redeem points for premium features and career tools."
        keywords="referral program India, refer and earn jobs, 360JobAI referral, job portal referral rewards"
      />
      {/* Hero */}
      <section className="bg-card border-b border-border py-12 md:py-16">
        <div className="mx-auto max-w-4xl px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-warning/10 px-3 py-1 text-xs font-medium text-warning mb-4">
            <Gift className="h-3.5 w-3.5" /> Refer & Earn
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-balance mb-3">Invite Friends, Earn Rewards</h1>
          <p className="text-muted-foreground text-sm md:text-base text-pretty max-w-lg mx-auto mb-8">
            Share your unique link. When a friend signs up and applies to their first job, you earn points redeemable for premium features.
          </p>

          {user && myCode && (
            <div className="mx-auto max-w-md flex items-center gap-2">
              <input
                readOnly
                value={referralUrl}
                className="flex-1 min-w-0 h-11 rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground"
              />
              <Button onClick={copyLink} className="gap-1.5 shrink-0">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </Button>
            </div>
          )}
          {!user && (
            <Button asChild size="lg" className="gap-2">
              <Link to="/register"><Gift className="h-4 w-4" /> Join & Get Your Link</Link>
            </Button>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 md:px-6 py-8 space-y-6">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-20" /></CardContent></Card>)}
          </div>
        ) : (
          <>
            {/* My stats (if logged in) */}
            {user && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: 'Total Referrals', value: conversions.length, icon: Users, color: 'text-primary' },
                  { label: 'Points Balance', value: totalPoints, icon: Star, color: 'text-warning' },
                  { label: 'Points Earned', value: points.filter(p => p.transaction_type === 'earned').reduce((s, p) => s + p.points, 0), icon: TrendingUp, color: 'text-success' },
                ].map(s => (
                  <Card key={s.label}>
                    <CardContent className="p-5 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center shrink-0">
                        <s.icon className={`h-5 w-5 ${s.color}`} />
                      </div>
                      <div>
                        <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                        <div className="text-xs text-muted-foreground">{s.label}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* How it works */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4">How It Works</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { step: '1', title: 'Share Your Link', desc: 'Copy your unique referral link and share it with friends.' },
                    { step: '2', title: 'Friend Signs Up', desc: 'Your friend registers using your referral link.' },
                    { step: '3', title: 'Earn Points', desc: 'Get 50 points when they apply to their first job.' },
                  ].map(s => (
                    <div key={s.step} className="flex gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">{s.step}</div>
                      <div>
                        <p className="text-sm font-semibold">{s.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Redeem */}
            {user && (
              <Card className="border-warning/30 bg-warning/5">
                <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold flex items-center gap-1.5"><Gift className="h-4 w-4 text-warning" /> Redeem Points</p>
                    <p className="text-xs text-muted-foreground mt-0.5">100 points = Featured profile for 7 days</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm font-semibold text-warning">{totalPoints} pts available</span>
                    <Button size="sm" onClick={handleRedeem} disabled={totalPoints < 100} variant="outline" className="border-amber-500/40 text-warning hover:bg-warning/10">
                      Redeem 100 pts
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Leaderboard */}
            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-warning" /> Top Referrers
                </h3>
                {leaderboard.length === 0 ? (
                  <div className="text-center py-8">
                    <Trophy className="h-8 w-8 mx-auto mb-2 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">Be the first to climb the leaderboard!</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {leaderboard.map((entry, i) => (
                      <div key={entry.code} className={`flex items-center justify-between gap-3 rounded-lg p-2.5 ${i === 0 ? 'bg-warning/10 border border-warning/30' : 'hover:bg-muted/40'} transition-colors`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            i === 0 ? 'bg-warning text-white' :
                            i === 1 ? 'bg-muted-foreground/20 text-foreground' :
                            i === 2 ? 'bg-orange-500/20 text-orange-600' : 'bg-muted text-muted-foreground'
                          }`}>
                            {i === 0 ? <Trophy className="h-3.5 w-3.5" /> : i + 1}
                          </div>
                          <p className="text-sm font-medium truncate">
                            {entry.user_name ?? `User …${entry.code.slice(-4)}`}
                          </p>
                        </div>
                        <Badge variant="secondary" className="shrink-0 text-[11px]">
                          {entry.conversions} referral{entry.conversions !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                    ))}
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
