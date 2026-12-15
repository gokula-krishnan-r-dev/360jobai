/**
 * HomeSectionSkeletons
 * --------------------
 * Section-specific skeleton placeholders used as `fallback` props on
 * every <LazySection> in Home.tsx.  Each skeleton closely mirrors the
 * real component's layout so there is zero layout shift when the real
 * component mounts.
 */
import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

/* ── shared helpers ─────────────────────────────────────────── */

/** Thin section-header skeleton: badge chip + heading + optional sub */
function SectionHeader({ sub = false }: { sub?: boolean }) {
  return (
    <div className="mb-6 space-y-2">
      <Skeleton className="h-5 w-32 rounded-full" />
      <Skeleton className="h-7 w-56 rounded-md" />
      {sub && <Skeleton className="h-4 w-44 rounded-md" />}
    </div>
  );
}

/* ── 1. LiveBiddingSection skeleton ─────────────────────────── */
export function LiveBiddingSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
                <div className="space-y-1.5 min-w-0">
                  <Skeleton className="h-4 w-40 rounded" />
                  <Skeleton className="h-3 w-24 rounded" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full shrink-0" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-8 w-20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 2. HotBidSection skeleton ──────────────────────────────── */
export function HotBidSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            </div>
            <Skeleton className="h-3 w-full rounded" />
            <Skeleton className="h-3 w-5/6 rounded" />
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-7 w-16 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 3. MicroTaskFeedSection skeleton ───────────────────────── */
export function MicroTaskFeedSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4 flex items-center gap-4">
            <Skeleton className="h-10 w-10 rounded-lg shrink-0" />
            <div className="flex-1 min-w-0 space-y-1.5">
              <Skeleton className="h-4 w-2/3 rounded" />
              <Skeleton className="h-3 w-1/3 rounded" />
            </div>
            <div className="shrink-0 space-y-1 text-right">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-3 w-12 rounded ml-auto" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 4. LiveBidFeedSection skeleton ─────────────────────────── */
export function LiveBidFeedSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader />
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-0"
          >
            <Skeleton className="h-8 w-8 rounded-full shrink-0" />
            <div className="flex-1 min-w-0 space-y-1">
              <Skeleton className="h-3.5 w-3/5 rounded" />
              <Skeleton className="h-3 w-2/5 rounded" />
            </div>
            <Skeleton className="h-5 w-16 rounded-full shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 5. BrowseCompanies skeleton ────────────────────────────── */
export function BrowseCompaniesSkeleton() {
  return (
    <section className="py-8 px-4 md:px-6 overflow-hidden">
      <div className="flex gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="shrink-0 flex flex-col items-center gap-2 w-20">
            <Skeleton className="h-12 w-12 rounded-xl" />
            <Skeleton className="h-3 w-14 rounded" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 6. RmsLiveFeedSection skeleton ─────────────────────────── */
export function RmsLiveFeedSkeleton() {
  return (
    <div className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-3">
              <Skeleton className="h-11 w-11 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            </div>
            <div className="flex gap-1.5">
              <Skeleton className="h-5 w-14 rounded-full" />
              <Skeleton className="h-5 w-18 rounded-full" />
            </div>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-8 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── 7. FeaturedJobs skeleton ───────────────────────────────── */
export function FeaturedJobsSkeleton() {
  return (
    <section className="py-12 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-5 space-y-3">
            <div className="flex items-start gap-3">
              <Skeleton className="h-11 w-11 rounded-xl shrink-0" />
              <div className="flex-1 min-w-0 space-y-1.5">
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
              <Skeleton className="h-6 w-6 rounded shrink-0" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-8 w-20 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 8. TrendingJobs skeleton ───────────────────────────────── */
export function TrendingJobsSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card px-4 py-3 flex items-center gap-4">
            <Skeleton className="h-5 w-5 rounded shrink-0" />
            <Skeleton className="h-9 w-9 rounded-lg shrink-0" />
            <div className="flex-1 min-w-0 space-y-1.5">
              <Skeleton className="h-4 w-1/2 rounded" />
              <Skeleton className="h-3 w-1/3 rounded" />
            </div>
            <div className="shrink-0 space-y-1 text-right">
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-3 w-14 rounded ml-auto" />
            </div>
            <Skeleton className="h-8 w-16 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 9. TopBiddingEarners skeleton ──────────────────────────── */
export function TopBiddingEarnersSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-6xl mx-auto">
      <SectionHeader sub />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-card p-4 flex flex-col items-center gap-3 text-center">
            <Skeleton className="h-14 w-14 rounded-full" />
            <div className="space-y-1.5 w-full">
              <Skeleton className="h-4 w-3/4 rounded mx-auto" />
              <Skeleton className="h-3 w-1/2 rounded mx-auto" />
            </div>
            <Skeleton className="h-5 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 10. JobAlertSubscription skeleton ──────────────────────── */
export function JobAlertSkeleton() {
  return (
    <section className="py-10 px-4 md:px-6 max-w-2xl mx-auto text-center space-y-4">
      <Skeleton className="h-6 w-48 rounded-md mx-auto" />
      <Skeleton className="h-4 w-64 rounded mx-auto" />
      <div className="flex gap-2 justify-center">
        <Skeleton className="h-10 w-56 rounded-lg" />
        <Skeleton className="h-10 w-28 rounded-lg" />
      </div>
    </section>
  );
}

/* ── 11. SiteReviews skeleton ───────────────────────────────── */
export function SiteReviewsSkeleton() {
  return (
    <section className="py-8 px-4 md:px-6 overflow-hidden">
      <div className="flex gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="shrink-0 w-72 rounded-xl border border-border bg-card p-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Skeleton className="h-4 w-2/3 rounded" />
                <Skeleton className="h-3 w-1/3 rounded" />
              </div>
            </div>
            <Skeleton className="h-3 w-full rounded" />
            <Skeleton className="h-3 w-5/6 rounded" />
            <Skeleton className="h-3 w-3/4 rounded" />
            <div className="flex gap-0.5 pt-1">
              {Array.from({ length: 5 }).map((_, s) => (
                <Skeleton key={s} className="h-3.5 w-3.5 rounded-sm" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
