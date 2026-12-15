import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/db/supabase';

export interface ActiveSub {
  id: string;
  plan: 'basic' | 'gold' | 'premium' | 'basic_yearly' | 'gold_yearly' | 'premium_yearly';
  status: 'active';
  applications_used: number;
  bids_used: number;
  current_period_end: string;
}

const PLAN_LIMITS: Record<ActiveSub['plan'], { applications: number; bids: number }> = {
  basic:           { applications: 10, bids: 5  },
  gold:            { applications: 50, bids: 25 },
  premium:         { applications: -1, bids: -1 },
  basic_yearly:   { applications: 10, bids: 5  },
  gold_yearly:    { applications: 50, bids: 25 },
  premium_yearly: { applications: -1, bids: -1 },
};

export interface SubStatus {
  loading: boolean;
  sub: ActiveSub | null;
  canApply: boolean;
  canBid: boolean;
  appsLeft: number | null;   // null = unlimited
  bidsLeft: number | null;
}

export function useSubscription(): SubStatus {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [sub, setSub] = useState<ActiveSub | null>(null);

  useEffect(() => {
    if (!user || profile?.role !== 'job_seeker') {
      setLoading(false);
      setSub(null);
      return;
    }
    setLoading(true); // reset before each async fetch to avoid stale state
    supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        setSub(data as ActiveSub | null);
        setLoading(false);
      });
  }, [user, profile]);

  if (!sub) return { loading, sub: null, canApply: false, canBid: false, appsLeft: 0, bidsLeft: 0 };

  const limits = PLAN_LIMITS[sub.plan];
  const appsLeft = limits.applications === -1 ? null : Math.max(0, limits.applications - sub.applications_used);
  const bidsLeft = limits.bids       === -1 ? null : Math.max(0, limits.bids       - sub.bids_used);

  return {
    loading,
    sub,
    canApply: appsLeft === null || appsLeft > 0,
    canBid:   bidsLeft === null || bidsLeft > 0,
    appsLeft,
    bidsLeft,
  };
}
