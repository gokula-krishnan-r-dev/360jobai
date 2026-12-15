import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { getAvailableSlots, bookSlot, getMyBookingForApplication, cancelBooking } from '@/lib/api';
import type { InterviewSlot, InterviewBooking } from '@/lib/api';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: string;
  jobTitle: string;
  applicationId: string;
  companyName?: string;
}

function fmtDt(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function duration(start: string, end: string) {
  const mins = Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000);
  return mins >= 60 ? `${Math.floor(mins / 60)}h${mins % 60 ? ` ${mins % 60}m` : ''}` : `${mins}m`;
}

export default function BookInterviewDialog({
  open, onOpenChange, jobId, jobTitle, applicationId, companyName,
}: Props) {
  const [slots, setSlots] = useState<InterviewSlot[]>([]);
  const [existing, setExisting] = useState<InterviewBooking | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [seekerNotes, setSeekerNotes] = useState('');
  const [booking, setBooking] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = async () => {
    if (!jobId || !applicationId) return;
    setLoading(true);
    try {
      const [avail, myBooking] = await Promise.all([
        getAvailableSlots(jobId),
        getMyBookingForApplication(applicationId),
      ]);
      setSlots(avail);
      setExisting(myBooking);
    } catch { toast.error('Failed to load interview slots'); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (open) load(); }, [open, jobId, applicationId]);

  const handleBook = async () => {
    if (!selectedSlot) { toast.error('Please select a time slot'); return; }
    setBooking(true);
    try {
      const b = await bookSlot(selectedSlot, applicationId, seekerNotes);
      setExisting(b);
      setSlots(prev => prev.filter(s => s.id !== selectedSlot));
      setSelectedSlot(null);
      setSeekerNotes('');
      toast.success('Interview booked! Confirmation emails sent to both parties.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to book slot';
      toast.error(msg.includes('unique') ? 'You already have a booking for this application.' : msg);
    } finally { setBooking(false); }
  };

  const handleCancel = async () => {
    if (!existing) return;
    setCancelling(true);
    try {
      await cancelBooking(existing.id);
      setExisting(null);
      await load(); // refresh available slots
      toast.success('Interview cancelled');
    } catch { toast.error('Failed to cancel interview'); }
    finally { setCancelling(false); }
  };

  // Existing confirmed booking view
  const existingSlot = (existing as any)?.interview_slots as {
    start_time: string; end_time: string; notes?: string;
  } | undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            Book Interview
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-1 mb-2">
          <p className="font-semibold text-sm">{jobTitle}</p>
          {companyName && <p className="text-xs text-muted-foreground">{companyName}</p>}
        </div>

        {loading ? (
          <Skeleton className="h-40 bg-muted" />
        ) : existing && existing.status === 'confirmed' ? (
          /* ── Already booked ── */
          <div className="space-y-4">
            <div className="rounded-md border border-success/30 bg-success/5 p-4 space-y-2">
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <p className="text-sm font-semibold">Interview Confirmed</p>
              </div>
              {existingSlot && (
                <>
                  <p className="text-sm text-foreground">{fmtDt(existingSlot.start_time)}</p>
                  <p className="text-xs text-muted-foreground">
                    Duration: {duration(existingSlot.start_time, existingSlot.end_time)}
                    {existingSlot.notes && ` · ${existingSlot.notes}`}
                  </p>
                </>
              )}
            </div>
            <Button
              variant="outline"
              className="w-full text-destructive border-destructive/40 hover:bg-destructive/5"
              onClick={handleCancel}
              disabled={cancelling}
            >
              {cancelling ? 'Cancelling...' : 'Cancel Interview'}
            </Button>
          </div>
        ) : slots.length === 0 ? (
          /* ── No slots available ── */
          <div className="text-center py-10 text-muted-foreground">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm font-medium">No available slots</p>
            <p className="text-xs mt-1">The employer hasn't added any interview slots yet. Check back soon.</p>
          </div>
        ) : (
          /* ── Pick a slot ── */
          <div className="space-y-4">
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {slots.map(slot => {
                const selected = selectedSlot === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlot(slot.id)}
                    className={`w-full text-left p-3 rounded-md border transition-all duration-150 ${
                      selected
                        ? 'border-primary bg-primary/10 ring-1 ring-primary'
                        : 'border-border hover:border-primary/40 hover:bg-muted/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{fmtDt(slot.start_time)}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Clock className="h-3 w-3" />
                          {duration(slot.start_time, slot.end_time)} · ends {fmtTime(slot.end_time)}
                        </p>
                        {slot.notes && <p className="text-xs text-muted-foreground italic mt-0.5">"{slot.notes}"</p>}
                      </div>
                      {selected && <Badge className="shrink-0 text-xs">Selected</Badge>}
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <Label className="text-sm font-normal mb-1.5 block">Notes for employer (optional)</Label>
              <Textarea
                value={seekerNotes}
                onChange={e => setSeekerNotes(e.target.value)}
                placeholder="Any questions, timezone notes, or preferences..."
                className="min-h-[72px] text-sm"
              />
            </div>

            <Button
              onClick={handleBook}
              disabled={!selectedSlot || booking}
              className="w-full gap-2"
            >
              <CalendarDays className="h-4 w-4" />
              {booking ? 'Booking...' : 'Confirm Booking'}
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              A confirmation email will be sent to you and the employer.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
