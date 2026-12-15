import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Lock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { getMyReviewsAsProvider } from '@/lib/rentmyskill';
import type { RmsReview } from '@/lib/rentmyskill';

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5 text-yellow-400">
      {[1,2,3,4,5].map(i => (
        <Star key={i} className={`h-4 w-4 ${i <= rating ? 'fill-current' : 'opacity-25'}`} />
      ))}
    </span>
  );
}

export default function RentMySkillReviews() {
  const { profile } = useAuth();
  const { sub } = useSubscription();

  const [reviews, setReviews] = useState<RmsReview[]>([]);
  const [loading, setLoading] = useState(true);

  const hasAccess = !!sub;

  useEffect(() => {
    getMyReviewsAsProvider()
      .then(setReviews)
      .catch(() => toast.error('Failed to load reviews'))
      .finally(() => setLoading(false));
  }, []);

  const avgRating = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0;

  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-primary/30 bg-primary/5 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="h-10 w-10 text-primary mx-auto mb-4" />
            <p className="font-semibold mb-4">Subscription required.</p>
            <Link to="/pricing"><Button>View Plans</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="border-b border-border bg-card/40 py-8">
        <div className="container mx-auto px-4 max-w-3xl flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-400 fill-current" /> My Reviews
            </h1>
            {reviews.length > 0 ? (
              <p className="text-muted-foreground text-sm mt-1">
                Average: <span className="text-yellow-400 font-semibold">{avgRating.toFixed(1)}★</span> from {reviews.length} review{reviews.length !== 1 ? 's' : ''}
              </p>
            ) : (
              <p className="text-muted-foreground text-sm mt-1">No ratings yet — complete bookings to receive reviews.</p>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-3xl py-8">
        {loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-24">
            <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-40" />
            <p className="font-semibold mb-2">No reviews yet</p>
            <p className="text-sm text-muted-foreground">Complete bookings and ask customers to leave reviews.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(r => (
              <Card key={r.id} className="border border-border">
                <CardContent className="p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarImage src={r.customer?.avatar_url ?? ''} />
                      <AvatarFallback className="text-xs">{r.customer?.full_name?.[0] ?? 'C'}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                          <p className="font-semibold text-sm">{r.customer?.full_name ?? 'Customer'}</p>
                          {r.booking_id && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-400/40 bg-emerald-400/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-500 shrink-0">
                              <svg className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none">
                                <path d="M2 6.5L4.5 9L10 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              Verified Hire
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">{new Date(r.created_at).toLocaleDateString()}</span>
                      </div>
                      <StarRow rating={r.rating} />
                    </div>
                  </div>
                  {r.review_text && <p className="text-sm text-muted-foreground leading-relaxed">{r.review_text}</p>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
