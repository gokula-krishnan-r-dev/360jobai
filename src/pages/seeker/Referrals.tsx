import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  Share2, Copy, Check, MousePointerClick,
  UserPlus, BriefcaseBusiness, TrendingUp, RefreshCw, Trophy,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  getOrCreateReferralCode, getReferralStats, getMyJobs,
} from '@/lib/api';
import type { ReferralStats } from '@/lib/api';
import type { Job } from '@/types/types';
import { ALL_BADGES, computeEarnedBadgeIds, RARITY_STYLES } from '@/lib/badges';
import { toast } from 'sonner';

export default function ReferralPage() {
  const { user } = useAuth();
  const [code, setCode] = useState<string>('');
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>('none');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const appUrl = window.location.origin;

  const referralLink = selectedJobId && selectedJobId !== 'none'
    ? `${appUrl}/jobs/${selectedJobId}?ref=${code}`
    : `${appUrl}/jobs?ref=${code}`;

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [c, s, j] = await Promise.all([
        getOrCreateReferralCode(user.id),
        getReferralStats(user.id),
        getMyJobs(user.id),
      ]);
      setCode(c);
      setStats(s);
      setJobs(j);
    } catch {
      toast.error('Failed to load referral data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Referral link copied!');
    } catch {
      toast.error('Could not copy — please copy manually');
    }
  };

  const statCards = [
    { label: 'Total Clicks', value: stats?.totalClicks ?? 0, icon: <MousePointerClick className="h-5 w-5 text-primary" />, desc: 'Times your link was visited' },
    { label: 'Signups', value: stats?.totalSignups ?? 0, icon: <UserPlus className="h-5 w-5 text-primary" />, desc: 'New users who joined via your link' },
    { label: 'Applications', value: stats?.totalApplications ?? 0, icon: <BriefcaseBusiness className="h-5 w-5 text-primary" />, desc: 'Jobs applied via your referral' },
  ];

  return (
    <DashboardLayout>
      <PageMeta title="Referrals | 360JobAI" description="Invite friends to 360JobAI, track your referrals, and earn rewards for every successful sign-up." />
      <div className="space-y-6 max-w-2xl">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2">
              <Share2 className="h-5 w-5 text-primary" /> Referrals
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Share job links and track everyone you've helped find work.
            </p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5 shrink-0" onClick={load} disabled={loading}>
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {statCards.map(s => (
            <Card key={s.label} className="border border-border">
              <CardContent className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  {s.icon}
                  {loading
                    ? <Skeleton className="h-7 w-10 bg-muted" />
                    : <span className="text-2xl font-bold tabular-nums">{s.value}</span>}
                </div>
                <p className="text-xs font-medium text-foreground">{s.label}</p>
                <p className="text-xs text-muted-foreground hidden md:block">{s.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Conversion rate */}
        {stats && stats.totalClicks > 0 && (
          <Card className="border border-primary/20 bg-primary/5">
            <CardContent className="p-4 flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-medium text-primary">
                  {((stats.totalApplications / stats.totalClicks) * 100).toFixed(1)}% conversion rate
                </p>
                <p className="text-xs text-muted-foreground">
                  {stats.totalApplications} applications from {stats.totalClicks} link visits
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Share link generator */}
        <Card className="border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your Referral Link</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Optional: target a specific job */}
            <div>
              <Label className="text-sm font-normal mb-1.5 block">
                Link to a specific job <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Select value={selectedJobId} onValueChange={setSelectedJobId}>
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="General jobs page" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">General jobs page</SelectItem>
                  {jobs.map(j => (
                    <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Generated link */}
            <div>
              <Label className="text-sm font-normal mb-1.5 block">Your shareable link</Label>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={loading ? 'Loading…' : referralLink}
                  className="h-9 text-xs font-mono flex-1 bg-muted/30 cursor-text"
                  onClick={e => (e.target as HTMLInputElement).select()}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 px-3 shrink-0 gap-1.5"
                  onClick={handleCopy}
                  disabled={loading || !code}
                >
                  {copied
                    ? <><Check className="h-3.5 w-3.5 text-success" /> Copied!</>
                    : <><Copy className="h-3.5 w-3.5" /> Copy</>}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Share this link with friends. When they sign up and apply for jobs, it counts as your referral.
              </p>
            </div>

            {/* Referral code badge */}
            {code && (
              <div className="flex items-center gap-2 pt-1">
                <span className="text-xs text-muted-foreground">Your code:</span>
                <Badge variant="secondary" className="font-mono text-xs tracking-wider">{code}</Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Your Badges */}
        <Card className="border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" /> Your Badges
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex gap-2 flex-wrap">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-16 rounded-xl bg-muted" />)}
              </div>
            ) : (() => {
              const earnedIds = new Set(computeEarnedBadgeIds({
                totalClicks: stats?.totalClicks ?? 0,
                totalApplications: stats?.totalApplications ?? 0,
              }));
              return (
                <div className="grid grid-cols-4 md:grid-cols-7 gap-2">
                    {ALL_BADGES.map(b => {
                      const earned = earnedIds.has(b.id);
                      const style = RARITY_STYLES[b.rarity];
                      return (
                        <Tooltip key={b.id}>
                          <TooltipTrigger asChild>
                            <div className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all cursor-default
                              ${earned
                                ? `${style.border} ${style.bg} ${style.glow}`
                                : 'border-border bg-muted/10 opacity-35 grayscale'}`}>
                              <span className="text-2xl leading-none">{b.emoji}</span>
                              <span className={`text-[10px] font-medium text-center leading-tight line-clamp-2
                                ${earned ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {b.label}
                              </span>
                            </div>
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-xs max-w-[160px] text-center">
                            <p className="font-semibold">{b.label}</p>
                            <p className="text-muted-foreground">{b.description}</p>
                            {!earned && <p className="text-primary mt-0.5">Not yet earned</p>}
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                  </div>
              );
            })()}
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                {loading ? '—' : (() => {
                  const count = computeEarnedBadgeIds({
                    totalClicks: stats?.totalClicks ?? 0,
                    totalApplications: stats?.totalApplications ?? 0,
                  }).length;
                  return `${count} / ${ALL_BADGES.length} badges earned`;
                })()}
              </p>
              <Link to="/leaderboard">
                <Button variant="ghost" size="sm" className="h-7 text-xs gap-1.5 text-muted-foreground hover:text-primary">
                  <Trophy className="h-3 w-3" /> View Leaderboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Recent conversions */}
        {stats && stats.recentConversions.length > 0 && (
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Recent Referrals</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {stats.recentConversions.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 px-5 py-3">
                    <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <UserPlus className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {c.job_title ?? 'General signup'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(c.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs shrink-0 border-emerald-400 text-success">
                      Applied
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
