import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Award, Star, Calendar, Zap, CheckCircle } from 'lucide-react';

interface BadgeWithAssessment {
  id: string;
  score: number;
  earned_at: string;
  skill_assessments: {
    skill_name: string;
    description: string | null;
    category: string | null;
    passing_score: number;
  } | null;
}

const CATEGORY_COLORS: Record<string, string> = {
  Frontend: 'from-blue-500/20 to-blue-500/5 border-primary/30 text-primary',
  Backend:  'from-emerald-500/20 to-emerald-500/5 border-success/30 text-success',
  Database: 'from-amber-500/20 to-amber-500/5 border-warning/30 text-warning',
  Data:     'from-purple-500/20 to-purple-500/5 border-purple-500/30 text-primary',
  DevOps:   'from-orange-500/20 to-orange-500/5 border-orange-500/30 text-orange-600',
  Design:   'from-rose-500/20 to-rose-500/5 border-rose-500/30 text-rose-600',
  'Soft Skills': 'from-teal-500/20 to-teal-500/5 border-teal-500/30 text-teal-600',
};

export default function MyBadges() {
  const { user } = useAuth();
  const [badges, setBadges] = useState<BadgeWithAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    (async () => {
      const { data } = await supabase
        .from('skill_badges')
        .select('id, score, earned_at, skill_assessments(skill_name, description, category, passing_score)')
        .eq('user_id', user.id)
        .order('earned_at', { ascending: false });
      if (!ignore) {
        setBadges((data ?? []) as unknown as BadgeWithAssessment[]);
        setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [user]);

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <PageMeta title="My Badges | 360JobAI" description="View all skill and achievement badges you've earned on 360JobAI." />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="h-6 w-6 text-primary" /> My Badges
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Verified skill certifications from your completed assessments.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="gap-1.5 shrink-0">
          <Link to="/skill-assessments"><Zap className="h-3.5 w-3.5" /> Take More Assessments</Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-32" /></CardContent></Card>)}
        </div>
      ) : badges.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <Award className="h-8 w-8 text-muted-foreground/40" />
          </div>
          <div>
            <p className="font-semibold">No badges yet</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-xs text-pretty">
              Complete skill assessments to earn verified badges that appear on your profile.
            </p>
          </div>
          <Button asChild className="gap-1.5">
            <Link to="/skill-assessments"><Zap className="h-4 w-4" /> Browse Assessments</Link>
          </Button>
        </div>
      ) : (
        <>
          {/* Stats bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: 'Badges Earned', value: badges.length },
              { label: 'Avg Score', value: `${Math.round(badges.reduce((s, b) => s + b.score, 0) / badges.length)}%` },
              { label: 'Categories', value: new Set(badges.map(b => b.skill_assessments?.category)).size },
            ].map(s => (
              <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center">
                <div className="text-xl font-bold text-primary">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {badges.map(b => {
              const category = b.skill_assessments?.category ?? 'Other';
              const gradCls = CATEGORY_COLORS[category] ?? 'from-primary/20 to-primary/5 border-primary/30 text-primary';
              return (
                <div key={b.id} className={`relative rounded-2xl border bg-gradient-to-br p-4 space-y-3 ${gradCls}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-lg font-bold">
                      {b.skill_assessments?.skill_name.charAt(0) ?? '?'}
                    </div>
                    <div className="flex items-center gap-0.5 text-xs font-bold">
                      <Star className="h-3 w-3 fill-current" />
                      {b.score}%
                    </div>
                  </div>
                  <div>
                    <p className="font-bold text-sm leading-snug">{b.skill_assessments?.skill_name ?? 'Skill'}</p>
                    {b.skill_assessments?.category && (
                      <p className="text-[11px] opacity-70 mt-0.5">{b.skill_assessments.category}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] opacity-60">
                    <Calendar className="h-3 w-3" />
                    {new Date(b.earned_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </div>
                  {/* Verified mark */}
                  <div className="absolute top-2 right-2 flex items-center gap-0.5 text-[9px] font-semibold opacity-70">
                    <CheckCircle className="h-3 w-3" /> Verified
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
