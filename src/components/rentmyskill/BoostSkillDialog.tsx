import React, { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Zap, Flame, Star, CheckCircle2, X, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { boostSkill, cancelBoost, BOOST_PLANS, type BoostPlan } from '@/lib/rentmyskill';
import type { RmsSkill } from '@/lib/rentmyskill';

const PLAN_ICONS: Record<BoostPlan, React.ReactNode> = {
  basic:     <Zap className="h-5 w-5 text-primary" />,
  premium:   <Flame className="h-5 w-5 text-orange-400" />,
  spotlight: <Star className="h-5 w-5 text-yellow-400" />,
};

const PLAN_BORDER: Record<BoostPlan, string> = {
  basic:     'border-primary/40',
  premium:   'border-orange-400/50',
  spotlight: 'border-yellow-400/60',
};

const PLAN_BG: Record<BoostPlan, string> = {
  basic:     'bg-primary/5',
  premium:   'bg-orange-400/5',
  spotlight: 'bg-yellow-400/5',
};

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  skill: RmsSkill;
  onSuccess: () => void;
}

export default function BoostSkillDialog({ open, onOpenChange, skill, onSuccess }: Props) {
  const [selected, setSelected] = useState<BoostPlan>('basic');
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const isBoosted = skill.is_boosted && skill.boost_expires_at && new Date(skill.boost_expires_at) > new Date();

  const handleBoost = async () => {
    setLoading(true);
    try {
      await boostSkill(skill.id, selected);
      toast.success(`🚀 "${skill.title}" is now boosted!`);
      onSuccess();
      onOpenChange(false);
    } catch {
      toast.error('Failed to activate boost. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setCancelling(true);
    try {
      await cancelBoost(skill.id);
      toast.success('Boost cancelled');
      onSuccess();
      onOpenChange(false);
    } catch {
      toast.error('Failed to cancel boost');
    } finally {
      setCancelling(false);
    }
  };

  const expiresIn = isBoosted && skill.boost_expires_at
    ? Math.max(0, Math.ceil((new Date(skill.boost_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" /> Boost Skill Listing
          </DialogTitle>
        </DialogHeader>

        {/* Current boost status */}
        {isBoosted && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-3 flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">
                Currently boosted — <span className="text-primary capitalize">{skill.boost_plan} plan</span>
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                <Clock className="h-3 w-3" /> {expiresIn} day{expiresIn !== 1 ? 's' : ''} remaining
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-destructive hover:text-destructive shrink-0"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling…' : 'Cancel Boost'}
            </Button>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          Boost <span className="font-semibold text-foreground">"{skill.title}"</span> to appear at the top of search results and the marketplace homepage. Boost is free — included in your existing subscription.
        </p>

        {/* Plan cards */}
        <div className="space-y-3">
          {BOOST_PLANS.map(plan => (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelected(plan.id)}
              className={cn(
                'w-full text-left rounded-xl border-2 p-4 transition-all',
                selected === plan.id
                  ? `${PLAN_BORDER[plan.id]} ${PLAN_BG[plan.id]}`
                  : 'border-border hover:border-border/80 bg-card/40',
              )}
            >
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">{PLAN_ICONS[plan.id]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">{plan.label}</span>
                    <Badge variant="secondary" className="text-[10px]">{plan.durationDays} days</Badge>
                    {plan.highlight && (
                      <Badge className="text-[10px] bg-primary/20 text-primary border-primary/30">Most Popular</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
                </div>
                <div className={cn(
                  'h-4 w-4 rounded-full border-2 shrink-0 mt-0.5 transition-all',
                  selected === plan.id ? 'border-primary bg-primary' : 'border-muted-foreground/40',
                )} />
              </div>
            </button>
          ))}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleBoost} disabled={loading} className="gap-2">
            {loading ? 'Activating…' : (
              <><Zap className="h-4 w-4" /> Activate {BOOST_PLANS.find(p => p.id === selected)?.label}</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
