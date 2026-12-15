import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, X, ArrowRight, MapPin, IndianRupee } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRealtimeChannel } from '@/hooks/useRealtimeChannel';
import type { Job } from '@/types/types';

// Max notifications queued at once — oldest is evicted when exceeded
const MAX_QUEUE = 3;
// Auto-dismiss each popup after this many ms
const AUTO_DISMISS_MS = 8000;

interface NotifItem {
  id: string;       // unique key for React list
  job: Job;
  insertedAt: number;
}

// ─── single card ─────────────────────────────────────────────────────────────
function JobNotifCard({
  item,
  onDismiss,
  user,
}: {
  item: NotifItem;
  onDismiss: (id: string) => void;
  user: ReturnType<typeof useAuth>['user'];
}) {
  const { job } = item;
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    setExiting(true);
    // Wait for slide-out animation before removing from DOM
    setTimeout(() => onDismiss(item.id), 300);
  }, [item.id, onDismiss]);

  // Auto-dismiss timer
  useEffect(() => {
    const t = setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [dismiss]);

  const salaryText =
    job.salary_min && job.salary_max
      ? `₹${(job.salary_min / 1000).toFixed(0)}k–${(job.salary_max / 1000).toFixed(0)}k`
      : job.salary_min
      ? `₹${(job.salary_min / 1000).toFixed(0)}k+`
      : null;

  const jobHref = job.slug ? `/jobs/${job.slug}` : `/jobs?id=${job.id}`;
  const isGuest = !user;

  return (
    <div
      className={`
        w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-border
        bg-background/95 backdrop-blur-md shadow-2xl shadow-black/20
        overflow-hidden transition-all duration-300
        ${exiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'}
      `}
    >
      {/* Progress bar — shrinks over AUTO_DISMISS_MS */}
      <div className="h-0.5 w-full bg-muted overflow-hidden">
        <div
          className="h-full bg-primary origin-left"
          style={{ animation: `shrink-bar ${AUTO_DISMISS_MS}ms linear forwards` }}
        />
      </div>

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="shrink-0 h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Briefcase className="h-4 w-4 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-primary uppercase tracking-wider leading-none mb-0.5">
                New Job Posted
              </p>
              <p className="text-sm font-bold text-foreground truncate leading-tight">
                {job.title}
              </p>
            </div>
          </div>
          <button
            onClick={dismiss}
            className="shrink-0 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Meta */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 mb-3 text-xs text-muted-foreground">
          {job.profiles?.company_name && (
            <span className="font-medium text-foreground/80 truncate max-w-[140px]">
              {job.profiles.company_name}
            </span>
          )}
          {job.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate max-w-[100px]">{job.location}</span>
            </span>
          )}
          {salaryText && (
            <span className="flex items-center gap-0.5">
              <IndianRupee className="h-3 w-3 shrink-0" />
              {salaryText}
            </span>
          )}
        </div>

        {/* CTA — "Apply Now" for logged-in, "Sign in to apply" for guests */}
        <Link
          to={isGuest ? `/login?redirect=${encodeURIComponent(jobHref)}` : jobHref}
          onClick={dismiss}
          className="
            flex items-center justify-center gap-1.5
            w-full py-2 rounded-xl
            bg-primary hover:bg-primary/90 active:scale-[0.98]
            text-primary-foreground text-sm font-semibold
            transition-all duration-150
          "
        >
          {isGuest ? 'Sign in to Apply' : 'Apply Now'}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

// ─── main component ───────────────────────────────────────────────────────────
export default function NewJobNotification() {
  const { user } = useAuth();
  const [queue, setQueue] = useState<NotifItem[]>([]);
  const seenRef = useRef<Set<string>>(new Set());

  const handleDismiss = useCallback((id: string) => {
    setQueue(prev => prev.filter(n => n.id !== id));
  }, []);

  // Only subscribe when logged in
  useRealtimeChannel(
    'new-job-notif',
    [
      {
        event: 'INSERT',
        table: 'jobs',
        callback: (payload) => {
          const job = payload.new as Job;
          // Only show active jobs; deduplicate
          if (!job?.id || job.status !== 'active') return;
          if (seenRef.current.has(job.id)) return;
          seenRef.current.add(job.id);

          setQueue(prev => {
            const next: NotifItem[] = [
              ...prev,
              { id: `${job.id}-${Date.now()}`, job, insertedAt: Date.now() },
            ];
            // Evict oldest if over limit
            return next.length > MAX_QUEUE ? next.slice(next.length - MAX_QUEUE) : next;
          });
        },
      },
    ],
    // Re-subscribe only when login state changes
    [user?.id],
  );

  if (queue.length === 0) return null;

  return (
    <>
      {/* Inject shrink-bar keyframe once */}
      <style>{`
        @keyframes shrink-bar {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>

      {/* Stack of notifications — bottom-right on desktop, bottom-centre on mobile */}
      <div
        className="
          fixed z-50
          bottom-24 md:bottom-6
          right-0 md:right-6
          left-0 md:left-auto
          flex flex-col-reverse gap-3
          items-center md:items-end
          px-4 md:px-0
          pointer-events-none
        "
        aria-live="polite"
        aria-label="New job notifications"
      >
        {queue.map(item => (
          <div key={item.id} className="pointer-events-auto w-full md:w-auto">
            <JobNotifCard item={item} onDismiss={handleDismiss} user={user} />
          </div>
        ))}
      </div>
    </>
  );
}
