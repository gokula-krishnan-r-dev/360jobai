import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Lock, Zap, Star, Crown, ArrowRight } from 'lucide-react';

interface Props {
  type: 'apply' | 'bid';
  reason: 'no_subscription' | 'quota_exceeded';
  appsLeft?: number | null;
  bidsLeft?: number | null;
}

const PLANS = [
  { key: 'basic',   icon: <Zap className="h-3.5 w-3.5" />,   name: 'Basic',   price: 249,  color: 'text-primary',   bg: 'bg-primary/10'   },
  { key: 'gold',    icon: <Star className="h-3.5 w-3.5" />,   name: 'Gold',    price: 729,  color: 'text-yellow-500', bg: 'bg-yellow-500/10', badge: 'Popular' },
  { key: 'premium', icon: <Crown className="h-3.5 w-3.5" />,  name: 'Premium', price: 2419, color: 'text-primary', bg: 'bg-primary/10', badge: 'Unlimited' },
];

export default function SubscriptionPaywall({ type, reason }: Props) {
  const action = type === 'apply' ? 'apply for this job' : 'submit a bid';

  return (
    <Card className="border-2 border-primary/30 bg-primary/5">
      <CardContent className="p-6 space-y-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <p className="font-semibold">
              {reason === 'no_subscription'
                ? 'Subscription required'
                : 'Monthly limit reached'}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {reason === 'no_subscription'
                ? `Choose a plan to ${action} and unlock unlimited career opportunities.`
                : `You've used all your ${type === 'apply' ? 'applications' : 'bids'} this month. Upgrade for more.`}
            </p>
          </div>
        </div>

        {/* Mini plan cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {PLANS.map(p => (
            <div key={p.key} className={`relative rounded-lg border ${p.badge === 'Popular' ? 'border-primary/50 bg-primary/5' : 'border-border bg-card'} p-3 text-center space-y-1`}>
              {p.badge && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2">
                  <Badge className="text-[10px] px-1.5 py-0 bg-primary text-primary-foreground">{p.badge}</Badge>
                </div>
              )}
              <div className={`flex items-center justify-center gap-1 text-xs font-semibold ${p.color}`}>
                {p.icon} {p.name}
              </div>
              <p className="text-sm font-bold tabular-nums">₹{p.price}</p>
              <p className="text-[10px] text-muted-foreground">/month</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <Link to="/pricing" className="flex-1">
            <Button className="w-full gap-1.5">
              View All Plans <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
          <Link to="/subscription" className="flex-1">
            <Button variant="outline" className="w-full">My Subscription</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
