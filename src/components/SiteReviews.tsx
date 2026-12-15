import React, { useEffect, useState } from 'react';
import LazyImage from '@/components/ui/LazyImage';
import { Star, Quote } from 'lucide-react';
import InfiniteMarquee from '@/components/InfiniteMarquee';
import { supabase } from '@/db/supabase';

interface Review {
  id: string;
  name: string;
  role: string;
  location: string;
  avatar_url: string | null;
  rating: number;
  review_text: string;
}

function avatarFallback(name: string) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=64&background=6366f1&color=ffffff&bold=true&rounded=true&format=svg`;
}

function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-150 shrink-0 w-[280px] sm:w-[300px] md:w-[340px]">
      {/* Quote icon */}
      <Quote className="absolute top-4 right-4 h-5 w-5 text-primary/20" />

      {/* Stars */}
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`}
          />
        ))}
      </div>

      {/* Review text */}
      <p className="text-sm text-foreground/80 leading-relaxed line-clamp-4 text-pretty flex-1">
        "{review.review_text}"
      </p>

      {/* Author */}
      <div className="flex items-center gap-2.5 pt-1 border-t border-border mt-auto">
        <LazyImage
          src={review.avatar_url ?? avatarFallback(review.name)}
          alt={review.name}
          className="h-8 w-8 rounded-full object-cover shrink-0 bg-muted"
          wrapperClassName="h-8 w-8 rounded-full shrink-0"
          onError={e => { (e.target as HTMLImageElement).src = avatarFallback(review.name); }}
        />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-foreground truncate">{review.name}</p>
          <p className="text-xs text-muted-foreground truncate">{review.role} · {review.location}</p>
        </div>
      </div>
    </div>
  );
}

function ReviewSkeleton() {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shrink-0 w-[280px] sm:w-[300px] md:w-[340px] animate-pulse">
      <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-3.5 w-3.5 rounded bg-muted" />)}</div>
      <div className="space-y-2 flex-1">
        <div className="h-3 rounded bg-muted w-full" />
        <div className="h-3 rounded bg-muted w-5/6" />
        <div className="h-3 rounded bg-muted w-4/6" />
        <div className="h-3 rounded bg-muted w-3/6" />
      </div>
      <div className="flex items-center gap-2 pt-1 border-t border-border">
        <div className="h-8 w-8 rounded-full bg-muted shrink-0" />
        <div className="space-y-1 flex-1"><div className="h-3 rounded bg-muted w-24" /><div className="h-2.5 rounded bg-muted w-32" /></div>
      </div>
    </div>
  );
}

export default function SiteReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('site_reviews')
      .select('id, name, role, location, avatar_url, rating, review_text')
      .order('created_at', { ascending: true })
      .limit(30)
      .then(({ data }) => {
        setReviews(Array.isArray(data) ? data : []);
        setLoading(false);
      });
  }, []);

  // Split into two rows
  const mid = Math.ceil(reviews.length / 2);
  const row1 = reviews.slice(0, mid);
  const row2 = reviews.slice(mid);

  const skeletonRow = Array.from({ length: 8 });

  // Average rating
  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : '5.0';

  return (
    <section className="py-14 border-b border-border overflow-hidden bg-background">
      <div className="mx-auto max-w-5xl px-4 md:px-6 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-yellow-400/10 px-3 py-1 text-xs font-medium text-yellow-600 mb-3">
              <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" /> Trusted Worldwide
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-balance">What Our Community Says</h2>
            <p className="text-sm text-muted-foreground mt-1">Real stories from job seekers and freelancers around the world</p>
          </div>
          {/* Rating summary */}
          <div className="flex items-center gap-3 shrink-0 bg-card border border-border rounded-xl px-4 py-2.5">
            <div className="text-3xl font-bold tabular-nums text-foreground">{avg}</div>
            <div>
              <div className="flex gap-0.5 mb-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">{reviews.length}+ verified reviews</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Row 1: scroll left */}
        <InfiniteMarquee direction="left" speed={32} gap={16} pauseOnHover>
          {loading
            ? skeletonRow.map((_, i) => <ReviewSkeleton key={i} />)
            : row1.map(r => <ReviewCard key={r.id} review={r} />)
          }
        </InfiniteMarquee>

        {/* Row 2: scroll right */}
        <InfiniteMarquee direction="right" speed={26} gap={16} pauseOnHover>
          {loading
            ? skeletonRow.map((_, i) => <ReviewSkeleton key={i} />)
            : row2.map(r => <ReviewCard key={r.id} review={r} />)
          }
        </InfiniteMarquee>
      </div>
    </section>
  );
}
