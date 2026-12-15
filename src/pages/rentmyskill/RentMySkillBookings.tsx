import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  CheckCircle2, XCircle, MessageSquare, Star, AlertCircle,
  CalendarDays, Lock, Clock, Zap, Layers, ChevronRight,
  User, Briefcase, ArrowUpRight, ReceiptText, SlidersHorizontal,
  ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import {
  getMyBookingsAsCustomer, getMyBookingsAsProvider,
  updateBookingStatus, createReview,
} from '@/lib/rentmyskill';
import type { RmsBooking } from '@/lib/rentmyskill';

// ── Constants ──────────────────────────────────────────────────────────────────
const STATUS_META: Record<string, { label: string; cls: string; dot: string }> = {
  pending:     { label: 'Pending',     cls: 'bg-warning/10 text-warning border-warning/30',     dot: 'bg-warning' },
  confirmed:   { label: 'Confirmed',   cls: 'bg-info/10 text-info border-info/30',               dot: 'bg-info' },
  in_progress: { label: 'In Progress', cls: 'bg-primary/10 text-primary border-primary/30',     dot: 'bg-primary animate-pulse' },
  completed:   { label: 'Completed',   cls: 'bg-success/10 text-success border-success/30',     dot: 'bg-success' },
  cancelled:   { label: 'Cancelled',   cls: 'bg-muted text-muted-foreground border-border',     dot: 'bg-muted-foreground' },
};

const SERVICE_ICON: Record<string, React.ReactNode> = {
  hourly:  <Clock className="h-4 w-4" />,
  daily:   <CalendarDays className="h-4 w-4" />,
  project: <Layers className="h-4 w-4" />,
};

type StatusFilter = 'upcoming' | 'completed' | 'cancelled';
type RoleTab      = 'customer' | 'provider';

// ── Helpers ────────────────────────────────────────────────────────────────────
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}
function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

// ── Booking Detail Sheet ───────────────────────────────────────────────────────
function BookingDetailSheet({
  booking, asProvider, open, onClose, onComplete, onCancel, onReview,
}: {
  booking: RmsBooking | null;
  asProvider: boolean;
  open: boolean;
  onClose: () => void;
  onComplete: (id: string) => void;
  onCancel: (id: string) => void;
  onReview: (b: RmsBooking) => void;
}) {
  if (!booking) return null;
  const other     = asProvider ? booking.customer : booking.provider;
  const otherName = other?.full_name ?? (asProvider ? 'Customer' : 'Provider');
  const initials  = otherName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const meta      = STATUS_META[booking.status] ?? STATUS_META.pending;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-primary" /> Booking Details
          </DialogTitle>
        </DialogHeader>

        {/* Status banner */}
        <div className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 ${meta.cls}`}>
          <span className={`h-2 w-2 rounded-full shrink-0 ${meta.dot}`} />
          <span className="text-sm font-semibold">{meta.label}</span>
          <span className="ml-auto text-xs opacity-70">#{booking.id.slice(0, 8).toUpperCase()}</span>
        </div>

        {/* Person row */}
        <div className="flex items-center gap-3 rounded-xl bg-card border border-border p-3.5">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarImage src={other?.avatar_url ?? ''} />
            <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{otherName}</p>
            <p className="text-xs text-muted-foreground">{asProvider ? 'Customer' : 'Provider'}</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 shrink-0">
            <Link to="/messages">
              <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs">
                <MessageSquare className="h-3.5 w-3.5" /> Message
              </Button>
            </Link>
          </div>
        </div>

        {/* Details grid */}
        <div className="rounded-xl border border-border divide-y divide-border overflow-hidden text-sm">
          {[
            { label: 'Service',   value: booking.rms_skills?.title ?? 'Skill Service' },
            { label: 'Type',      value: <span className="flex items-center gap-1.5 capitalize">{SERVICE_ICON[booking.service_type]}{booking.service_type}</span> },
            { label: 'Amount',    value: <span className="font-bold text-primary">₹{booking.amount.toLocaleString()}</span> },
            ...(booking.scheduled_at ? [
              { label: 'Date', value: fmtDate(booking.scheduled_at) },
              { label: 'Time', value: fmtTime(booking.scheduled_at) },
            ] : []),
            ...(booking.notes ? [{ label: 'Notes', value: booking.notes }] : []),
          ].map(row => (
            <div key={row.label} className="flex items-center px-4 py-2.5 gap-4">
              <span className="text-xs text-muted-foreground w-16 shrink-0">{row.label}</span>
              <span className="text-xs font-medium flex-1 min-w-0">{row.value}</span>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <DialogFooter className="flex-col gap-2 sm:flex-row">
          {booking.status === 'confirmed' && !asProvider && (
            <Button className="gap-1.5 w-full sm:w-auto" onClick={() => { onComplete(booking.id); onClose(); }}>
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Complete
            </Button>
          )}
          {(booking.status === 'pending' || booking.status === 'confirmed') && (
            <Button variant="outline" className="gap-1.5 w-full sm:w-auto text-destructive border-destructive/30 hover:bg-destructive/5"
              onClick={() => { onCancel(booking.id); onClose(); }}>
              <XCircle className="h-3.5 w-3.5" /> Cancel Booking
            </Button>
          )}
          {booking.status === 'completed' && !asProvider && (
            <Button variant="outline" className="gap-1.5 w-full sm:w-auto"
              onClick={() => { onReview(booking); onClose(); }}>
              <Star className="h-3.5 w-3.5 text-yellow-400" /> Leave Review
            </Button>
          )}
          <Button variant="ghost" onClick={onClose} className="w-full sm:w-auto">Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Booking Card ───────────────────────────────────────────────────────────────
function BookingCard({
  booking, asProvider, onViewDetails,
}: {
  booking: RmsBooking;
  asProvider: boolean;
  onViewDetails: (b: RmsBooking) => void;
}) {
  const other     = asProvider ? booking.customer : booking.provider;
  const otherName = other?.full_name ?? (asProvider ? 'Customer' : 'Provider');
  const initials  = otherName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const meta      = STATUS_META[booking.status] ?? STATUS_META.pending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="border border-border hover:border-primary/30 transition-colors group">
        <CardContent className="p-0">
          {/* Top row */}
          <div className="flex items-start gap-4 p-4 pb-3">
            {/* Service type icon */}
            <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
              {SERVICE_ICON[booking.service_type]}
            </div>

            {/* Main info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate leading-tight">
                    {booking.rms_skills?.title ?? 'Skill Service'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5 capitalize">{booking.service_type} booking</p>
                </div>
                {/* Status badge */}
                <Badge className={`text-[10px] shrink-0 border gap-1 ${meta.cls}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                  {meta.label}
                </Badge>
              </div>

              {/* Provider / Customer row */}
              <div className="flex items-center gap-2 mt-2.5">
                <Avatar className="h-5 w-5 shrink-0">
                  <AvatarImage src={other?.avatar_url ?? ''} />
                  <AvatarFallback className="bg-primary/10 text-primary text-[9px] font-bold">{initials}</AvatarFallback>
                </Avatar>
                <span className="text-xs text-muted-foreground truncate">
                  {asProvider ? 'from' : 'with'} <span className="text-foreground font-medium">{otherName}</span>
                </span>
              </div>
            </div>
          </div>

          <Separator />

          {/* Bottom row: date + amount + CTA */}
          <div className="flex items-center gap-3 px-4 py-3 flex-wrap">
            {booking.scheduled_at ? (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{fmtDate(booking.scheduled_at)}</span>
                <span className="text-border">·</span>
                <Clock className="h-3 w-3 shrink-0" />
                <span>{fmtTime(booking.scheduled_at)}</span>
              </div>
            ) : (
              <span className="text-xs text-muted-foreground">No schedule set</span>
            )}

            <div className="ml-auto flex items-center gap-3 shrink-0">
              <span className="text-base font-bold text-primary">₹{booking.amount.toLocaleString()}</span>
              <Button
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1 group-hover:border-primary/50 group-hover:text-primary transition-colors"
                onClick={() => onViewDetails(booking)}
              >
                View Details <ChevronRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ── Empty state ────────────────────────────────────────────────────────────────
function EmptyState({ filter }: { filter: StatusFilter }) {
  const messages: Record<StatusFilter, { icon: React.ReactNode; text: string; sub: string }> = {
    upcoming:  { icon: <CalendarDays className="h-10 w-10" />, text: 'No upcoming bookings', sub: 'Browse providers and hire a skill to get started.' },
    completed: { icon: <CheckCircle2 className="h-10 w-10" />, text: 'No completed bookings yet', sub: 'Completed sessions will appear here.' },
    cancelled: { icon: <XCircle className="h-10 w-10" />, text: 'No cancelled bookings', sub: 'Cancelled or declined sessions appear here.' },
  };
  const m = messages[filter];
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="text-muted-foreground/30 mb-4">{m.icon}</div>
      <p className="font-semibold text-foreground mb-1">{m.text}</p>
      <p className="text-sm text-muted-foreground max-w-xs">{m.sub}</p>
      {filter === 'upcoming' && (
        <Link to="/rent-my-skill/search" className="mt-5">
          <Button size="sm" className="gap-1.5"><Zap className="h-3.5 w-3.5" /> Find Providers</Button>
        </Link>
      )}
    </div>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function RentMySkillBookings() {
  const navigate    = useNavigate();
  const { profile } = useAuth();
  const { sub }     = useSubscription();

  const [customerBookings, setCustomerBookings] = useState<RmsBooking[]>([]);
  const [providerBookings, setProviderBookings] = useState<RmsBooking[]>([]);
  const [loading,          setLoading]          = useState(true);
  const [roleTab,          setRoleTab]          = useState<RoleTab>('customer');
  const [statusFilter,     setStatusFilter]     = useState<StatusFilter>('upcoming');

  // Detail sheet
  const [detailBooking, setDetailBooking] = useState<RmsBooking | null>(null);
  const [detailOpen,    setDetailOpen]    = useState(false);

  // Review dialog
  const [reviewBooking,    setReviewBooking]    = useState<RmsBooking | null>(null);
  const [reviewRating,     setReviewRating]     = useState(5);
  const [reviewText,       setReviewText]       = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const hasAccess = !!sub;

  const load = () => {
    setLoading(true);
    Promise.all([getMyBookingsAsCustomer(), getMyBookingsAsProvider()])
      .then(([c, p]) => { setCustomerBookings(c); setProviderBookings(p); })
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleComplete = async (id: string) => {
    await updateBookingStatus(id, 'completed');
    toast.success('Booking marked as completed!');
    load();
  };

  const handleCancel = async (id: string) => {
    await updateBookingStatus(id, 'cancelled');
    toast.success('Booking cancelled.');
    load();
  };

  const handleReviewSubmit = async () => {
    if (!reviewBooking) return;
    setSubmittingReview(true);
    try {
      await createReview({
        booking_id: reviewBooking.id,
        skill_id:   reviewBooking.skill_id,
        provider_id: reviewBooking.provider_id,
        rating:      reviewRating,
        review_text: reviewText || undefined,
      });
      toast.success('Review submitted! Thank you.');
      setReviewBooking(null); setReviewText(''); setReviewRating(5);
    } catch {
      toast.error('Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const openDetail = (b: RmsBooking) => { setDetailBooking(b); setDetailOpen(true); };

  const UPCOMING  = ['pending', 'confirmed', 'in_progress'];
  const filterMap: Record<StatusFilter, string[]> = {
    upcoming:  UPCOMING,
    completed: ['completed'],
    cancelled: ['cancelled'],
  };

  const list       = roleTab === 'customer' ? customerBookings : providerBookings;
  const asProvider = roleTab === 'provider';
  const filtered   = list.filter(b => filterMap[statusFilter].includes(b.status));

  // Sorted: newest first for completed/cancelled, nearest-date first for upcoming
  const sorted = [...filtered].sort((a, b) => {
    if (statusFilter === 'upcoming') {
      const da = a.scheduled_at ? new Date(a.scheduled_at).getTime() : Infinity;
      const db = b.scheduled_at ? new Date(b.scheduled_at).getTime() : Infinity;
      return da - db;
    }
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  // Counts for tab badges
  const counts = (src: RmsBooking[]) => ({
    upcoming:  src.filter(b => UPCOMING.includes(b.status)).length,
    completed: src.filter(b => b.status === 'completed').length,
    cancelled: src.filter(b => b.status === 'cancelled').length,
  });
  const cc = counts(customerBookings);
  const pc = counts(providerBookings);
  const cur = roleTab === 'customer' ? cc : pc;

  // ── Gated access ──────────────────────────────────────────────────────────
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-primary/30 bg-primary/5 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="h-10 w-10 text-primary mx-auto mb-4" />
            <p className="font-bold text-lg mb-1">Subscription Required</p>
            <p className="text-sm text-muted-foreground mb-5">Upgrade your plan to view and manage bookings.</p>
            <Link to="/pricing"><Button className="gap-1.5"><Zap className="h-3.5 w-3.5" />View Plans</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">

      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="border-b border-border bg-card/40">
        <div className="container mx-auto px-4 max-w-5xl py-7">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" /> My Bookings
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Manage your upcoming and past skill sessions
              </p>
            </div>
            <Link to="/rent-my-skill/search">
              <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                <ArrowUpRight className="h-3.5 w-3.5" /> Browse Providers
              </Button>
            </Link>
          </div>

          {/* ── Role tabs ───────────────────────────────────────────────── */}
          <div className="flex gap-1 mt-5 border border-border rounded-lg p-1 w-fit bg-background">
            {([
              { key: 'customer', label: 'My Bookings',       icon: <User className="h-3.5 w-3.5" />,     count: cc.upcoming + cc.completed },
              { key: 'provider', label: 'Bookings Received', icon: <Briefcase className="h-3.5 w-3.5" />, count: pc.upcoming + pc.completed },
            ] as const).map(tab => (
              <button
                key={tab.key}
                onClick={() => { setRoleTab(tab.key); setStatusFilter('upcoming'); }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  roleTab === tab.key
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.count > 0 && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    roleTab === tab.key ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}>{tab.count}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-5xl py-6">

        {/* ── Status filter pills ─────────────────────────────────────── */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
          {([
            { key: 'upcoming',  label: 'Upcoming',  count: cur.upcoming  },
            { key: 'completed', label: 'Completed', count: cur.completed },
            { key: 'cancelled', label: 'Cancelled', count: cur.cancelled },
          ] as const).map(f => (
            <button
              key={f.key}
              onClick={() => setStatusFilter(f.key)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                statusFilter === f.key
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
              }`}
            >
              {f.label}
              <span className={`rounded-full px-1.5 text-[10px] font-bold ${
                statusFilter === f.key ? 'bg-primary-foreground/20' : 'bg-muted'
              }`}>{f.count}</span>
            </button>
          ))}
        </div>

        {/* ── Content ────────────────────────────────────────────────── */}
        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : sorted.length === 0 ? (
          <EmptyState filter={statusFilter} />
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {sorted.map(b => (
                <BookingCard
                  key={b.id}
                  booking={b}
                  asProvider={asProvider}
                  onViewDetails={openDetail}
                />
              ))}
            </div>
          </AnimatePresence>
        )}
      </div>

      {/* ── Booking Detail Sheet ─────────────────────────────────────── */}
      <BookingDetailSheet
        booking={detailBooking}
        asProvider={asProvider}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onComplete={handleComplete}
        onCancel={handleCancel}
        onReview={b => { setReviewBooking(b); setReviewRating(5); setReviewText(''); }}
      />

      {/* ── Review Dialog ────────────────────────────────────────────── */}
      <Dialog open={!!reviewBooking} onOpenChange={open => !open && setReviewBooking(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-400 fill-current" /> Leave a Review
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Your Rating</label>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(r => (
                  <button key={r} onClick={() => setReviewRating(r)} className="p-0.5 transition-transform hover:scale-110">
                    <Star className={`h-7 w-7 transition-colors ${r <= reviewRating ? 'text-yellow-400 fill-current' : 'text-muted-foreground'}`} />
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][reviewRating]}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium mb-1.5 block">Review (optional)</label>
              <Textarea
                rows={4}
                placeholder="Share your experience with this provider…"
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewBooking(null)}>Cancel</Button>
            <Button onClick={handleReviewSubmit} disabled={submittingReview} className="gap-1.5">
              <Star className="h-3.5 w-3.5" />
              {submittingReview ? 'Submitting…' : 'Submit Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
