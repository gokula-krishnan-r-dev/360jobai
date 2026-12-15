import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Trophy, MousePointerClick, BriefcaseBusiness, RefreshCw, Share2, Crown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getLeaderboard } from '@/lib/api';
import PageMeta from '@/components/common/PageMeta';
import { buildBreadcrumbJsonLd } from '@/lib/seo';
import type { LeaderboardEntry } from '@/lib/api';
import { computeEarnedBadges, RARITY_STYLES } from '@/lib/badges';
import { toast } from 'sonner';

const MEDAL = ['🥇', '🥈', '🥉'];
const MEDAL_COLORS = [
  'border-warning/50 bg-warning/10',
  'border-border bg-muted',
  'border-amber-600/60 bg-warning/10',
];

/** Inline badge pill strip for a leaderboard entry */
function EntryBadges({ entry }: { entry: LeaderboardEntry }) {
  const badges = computeEarnedBadges({
    totalClicks: entry.total_clicks,
    totalApplications: entry.total_apps,
    rank: entry.rank,
  });
  if (badges.length === 0) return null;
  return (
    <div className="flex items-center gap-0.5 flex-wrap">
        {badges.map(b => {
          const style = RARITY_STYLES[b.rarity];
          return (
            <Tooltip key={b.id}>
              <TooltipTrigger asChild>
                <span className={`inline-flex items-center justify-center h-5 w-5 rounded-full border text-[11px] cursor-default ${style.border} ${style.bg} ${style.glow}`}>
                  {b.emoji}
                </span>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs max-w-[160px] text-center">
                <p className="font-semibold">{b.label}</p>
                <p className="text-muted-foreground">{b.description}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
  );
}
function monthLabel() {
  return new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}

export default function LeaderboardPage() {
  const { user, profile } = useAuth();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'daily' | 'weekly' | 'monthly' | 'all-time'>('monthly');

  const load = async () => {
    setLoading(true);
    try { setEntries(await getLeaderboard()); }
    catch { toast.error('Failed to load leaderboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [timeFilter]);

  const myEntry = user ? entries.find(e => e.user_id === user.id) : null;
  const podium = entries.slice(0, 3);
  const rest   = entries.slice(3);

  return (
    <MainLayout>
      <PageMeta
        title="Freelancer Leaderboard | Top Talent in India | 360JobAI"
        description="Discover India's top-rated freelancers and job seekers on 360JobAI's leaderboard. Track rankings, bid wins, and career achievements across all categories."
        keywords="freelancer leaderboard India, top talent India, 360JobAI rankings, best freelancers India"
        url="https://360jobai.com/leaderboard"
        jsonLd={buildBreadcrumbJsonLd([
          { name: 'Home', url: 'https://360jobai.com' },
          { name: 'Leaderboard' },
        ])}
      />
      <div className="mx-auto max-w-5xl px-4 md:px-6 py-10 space-y-8">

        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-primary/10 mb-2">
            <Trophy className="h-7 w-7 text-primary" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">Micro Jobs Leaderboard</h1>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Top earners and most active micro job workers on the platform.
            Complete tasks in the Live Marketplace to climb the ranks!
          </p>
          
          <div className="flex items-center justify-center gap-2 pt-4">
             <div className="bg-muted p-1 rounded-lg inline-flex items-center text-sm font-medium">
                <button onClick={() => setTimeFilter('daily')} className={`px-4 py-1.5 rounded-md ${timeFilter === 'daily' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Daily</button>
                <button onClick={() => setTimeFilter('weekly')} className={`px-4 py-1.5 rounded-md ${timeFilter === 'weekly' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Weekly</button>
                <button onClick={() => setTimeFilter('monthly')} className={`px-4 py-1.5 rounded-md ${timeFilter === 'monthly' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>Monthly</button>
                <button onClick={() => setTimeFilter('all-time')} className={`px-4 py-1.5 rounded-md ${timeFilter === 'all-time' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>All-Time</button>
             </div>
          </div>
          <div className="flex items-center justify-center gap-2 pt-1 mt-4">
            <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={load} disabled={loading}>
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            {profile?.role === 'job_seeker' && (
              <Link to="/live-marketplace">
                <Button size="sm" className="gap-1.5 h-8 text-xs bg-purple-600 hover:bg-purple-700 text-white border-0">
                  <BriefcaseBusiness className="h-3.5 w-3.5" /> Start Micro Tasks
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* My rank banner (logged-in seekers) */}
        {myEntry && (
          <Card className="border border-primary/30 bg-primary/5">
            <CardContent className="p-4 flex items-center gap-3">
              <Crown className="h-5 w-5 text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-primary">
                  You're #{myEntry.rank} this month!
                </p>
                <p className="text-xs text-muted-foreground">
                  {myEntry.total_apps} application{myEntry.total_apps !== 1 ? 's' : ''} · {myEntry.total_clicks} click{myEntry.total_clicks !== 1 ? 's' : ''}
                </p>
              </div>
              <Badge className="shrink-0 bg-primary/20 text-primary border-0 text-xs">
                Rank #{myEntry.rank}
              </Badge>
            </CardContent>
          </Card>
        )}

        {/* Podium top 3 */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i}><CardContent className="p-4 flex flex-col items-center gap-2">
                <Skeleton className="h-12 w-12 rounded-full bg-muted" />
                <Skeleton className="h-4 w-20 bg-muted" />
                <Skeleton className="h-3 w-12 bg-muted" />
              </CardContent></Card>
            ))}
          </div>
        ) : podium.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {podium.map((entry, i) => (
              <Card key={entry.user_id}
                className={`border ${MEDAL_COLORS[i]} ${entry.user_id === user?.id ? 'ring-2 ring-primary' : ''}`}>
                <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                  <div className="text-2xl">{MEDAL[i]}</div>
                  <Avatar className="h-12 w-12 border-2 border-border">
                    <AvatarImage src={entry.avatar_url ?? ''} />
                    <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                      {entry.display_name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold truncate max-w-[120px] md:max-w-[90px]">{entry.display_name}</p>
                    <p className="text-xs text-muted-foreground">{entry.total_apps} tasks done</p>
                  </div>
                  <EntryBadges entry={entry} />
                  <div className="flex gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-0.5 text-emerald-500 font-semibold">
                      ₹{entry.total_clicks * 10}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <BriefcaseBusiness className="h-3 w-3" />{entry.total_apps}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : null}

        {/* Full ranked table */}
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Card key={i}><CardContent className="p-3">
                <Skeleton className="h-10 w-full bg-muted" />
              </CardContent></Card>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <Card className="border border-border">
            <CardContent className="py-16 text-center">
              <Trophy className="h-12 w-12 mx-auto text-muted-foreground/20 mb-4" />
              <p className="font-medium">No entries yet in this category</p>
              <p className="text-sm text-muted-foreground mt-1">Be the first to complete a task and top the board!</p>
              {profile?.role === 'job_seeker' && (
                <Link to="/live-marketplace" className="inline-block mt-4">
                  <Button size="sm" className="gap-1.5 bg-purple-600 hover:bg-purple-700 text-white border-0">
                    <BriefcaseBusiness className="h-3.5 w-3.5" /> Start Micro Tasks
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide w-12">Rank</th>
                    <th className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wide">Worker</th>
                    <th className="whitespace-nowrap px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tasks Completed</th>
                    <th className="whitespace-nowrap px-4 py-3 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wide">Total Earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {entries.map(entry => (
                    <tr
                      key={entry.user_id}
                      className={`transition-colors ${entry.user_id === user?.id
                        ? 'bg-primary/5 font-medium'
                        : 'hover:bg-muted/20'}`}
                    >
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        {entry.rank <= 3
                          ? <span className="text-base">{MEDAL[entry.rank - 1]}</span>
                          : <span className="text-xs font-mono text-muted-foreground">#{entry.rank}</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar className="h-7 w-7 shrink-0">
                            <AvatarImage src={entry.avatar_url ?? ''} />
                            <AvatarFallback className="text-xs bg-primary/10 text-primary">
                              {entry.display_name[0]}
                            </AvatarFallback>
                          </Avatar>
                          <span className="truncate max-w-[120px]">{entry.display_name}</span>
                          {entry.user_id === user?.id && (
                            <Badge variant="secondary" className="text-xs px-1.5 py-0 shrink-0">You</Badge>
                          )}
                          <EntryBadges entry={entry} />
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center">
                        <span className="inline-flex items-center justify-center h-6 min-w-6 rounded-full bg-primary/10 text-primary text-xs font-semibold tabular-nums px-2">
                          {entry.total_apps}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-center tabular-nums text-emerald-500 font-medium">₹{entry.total_clicks * 10}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* CTA footer */}
        <div className="text-center text-sm text-muted-foreground">
          Leaderboard shows the most active workers completing tasks in the Live Marketplace.
        </div>
      </div>
    </MainLayout>
  );
}
