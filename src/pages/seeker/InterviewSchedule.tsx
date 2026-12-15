import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Calendar, Clock, Building2, CheckCircle, Download, BriefcaseBusiness } from 'lucide-react';

interface SlotWithJob {
  id: string;
  start_time: string;
  end_time: string;
  notes: string | null;
  employer_id: string;
  job_id: string;
  jobs?: { title: string } | null;
  profiles?: { company_name: string | null; full_name: string | null } | null;
}

interface Booking {
  id: string;
  slot_id: string;
  application_id: string;
  status: string;
  seeker_notes: string | null;
  created_at: string;
  interview_slots: SlotWithJob | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending:   { label: 'Proposed',  color: 'bg-warning/10 text-warning border-warning/30' },
  confirmed: { label: 'Confirmed', color: 'bg-success/10 text-success border-success/30' },
  cancelled: { label: 'Cancelled', color: 'bg-muted text-muted-foreground border-border' },
  completed: { label: 'Completed', color: 'bg-primary/10 text-primary border-primary/30' },
};

function formatDT(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function generateICS(slot: SlotWithJob) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const start = fmt(new Date(slot.start_time));
  const end = fmt(new Date(slot.end_time));
  const company = slot.profiles?.company_name ?? 'Company';
  const job = slot.jobs?.title ?? 'Interview';
  const content = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//360JobAI//Interview//EN',
    'BEGIN:VEVENT',
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Interview – ${job} at ${company}`,
    `DESCRIPTION:Interview for ${job} at ${company}${slot.notes ? '\\n\\n' + slot.notes : ''}`,
    `ORGANIZER:CN=${company}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const blob = new Blob([content], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `interview-${job.replace(/\s+/g, '-').toLowerCase()}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function InterviewSchedule() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [pendingSlots, setPendingSlots] = useState<SlotWithJob[]>([]);
  const [slotDialogOpen, setSlotDialogOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);

  const fetchBookings = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('interview_bookings')
      .select(`
        id, slot_id, application_id, status, seeker_notes, created_at,
        interview_slots(
          id, start_time, end_time, notes, employer_id, job_id,
          jobs(title),
          profiles!employer_id(company_name, full_name)
        )
      `)
      .eq('applicant_id', user.id)
      .order('created_at', { ascending: false });
    setBookings((data ?? []) as unknown as Booking[]);
    setLoading(false);
  };

  useEffect(() => { fetchBookings(); }, [user]);

  const confirmSlot = async (booking: Booking) => {
    if (!booking.interview_slots) return;
    // Load other pending slots for same application to pick from
    const { data } = await supabase
      .from('interview_bookings')
      .select('id, interview_slots(id, start_time, end_time, notes, employer_id, job_id, jobs(title), profiles!employer_id(company_name))')
      .eq('application_id', booking.application_id)
      .eq('status', 'pending')
      .eq('applicant_id', user!.id);

    const slots = ((data ?? []) as unknown as Booking[]).map(b => b.interview_slots).filter(Boolean) as SlotWithJob[];
    setPendingSlots(slots);
    setSelectedApplication(booking.application_id);
    setSlotDialogOpen(true);
  };

  const handleConfirmSlot = async (slotId: string) => {
    if (!selectedApplication || !user) return;
    setConfirmingId(slotId);

    // Confirm selected, cancel others
    const { data: allBookings } = await supabase
      .from('interview_bookings')
      .select('id, slot_id')
      .eq('application_id', selectedApplication)
      .eq('applicant_id', user.id);

    await Promise.all((allBookings ?? []).map(b =>
      supabase.from('interview_bookings').update({ status: b.slot_id === slotId ? 'confirmed' : 'cancelled' }).eq('id', b.id)
    ));

    toast.success('Interview confirmed! Check your schedule.');
    setConfirmingId(null);
    setSlotDialogOpen(false);
    await fetchBookings();
  };

  const groupByApplication = bookings.reduce<Record<string, Booking[]>>((acc, b) => {
    const key = b.application_id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(b);
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <PageMeta title="Interview Schedule | 360JobAI" description="View and manage your upcoming and past interview appointments on 360JobAI." />
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Calendar className="h-6 w-6 text-primary" /> Interview Schedule
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Confirm proposed time slots and download calendar invites.
        </p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-24" /></CardContent></Card>)}
        </div>
      ) : Object.keys(groupByApplication).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
            <Calendar className="h-7 w-7 text-muted-foreground/40" />
          </div>
          <p className="font-semibold">No interviews scheduled yet</p>
          <p className="text-sm text-muted-foreground max-w-xs text-pretty">
            When an employer shortlists your application and proposes interview slots, they'll appear here.
          </p>
        </div>
      ) : (
        Object.entries(groupByApplication).map(([appId, appBookings]) => {
          const slot = appBookings[0].interview_slots;
          const companyName = slot?.profiles?.company_name ?? 'Employer';
          const jobTitle = slot?.jobs?.title ?? 'Position';
          const hasPending = appBookings.some(b => b.status === 'pending');
          const confirmed = appBookings.find(b => b.status === 'confirmed');

          return (
            <Card key={appId} className={confirmed ? 'border-emerald-500/40' : hasPending ? 'border-amber-500/40' : 'border-border'}>
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-primary" /> {companyName}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <BriefcaseBusiness className="h-3 w-3" /> {jobTitle}
                    </p>
                  </div>
                  {hasPending && !confirmed && (
                    <Button size="sm" onClick={() => confirmSlot(appBookings[0])} className="gap-1.5">
                      <CheckCircle className="h-3.5 w-3.5" /> Confirm Slot
                    </Button>
                  )}
                  {confirmed && confirmed.interview_slots && (
                    <Button size="sm" variant="outline" onClick={() => generateICS(confirmed.interview_slots!)} className="gap-1.5">
                      <Download className="h-3.5 w-3.5" /> Download .ics
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {appBookings.map(b => {
                  const s = b.interview_slots;
                  const cfg = STATUS_CONFIG[b.status] ?? STATUS_CONFIG.pending;
                  return (
                    <div key={b.id} className={`rounded-lg border p-3 flex items-center justify-between gap-3 flex-wrap ${b.status === 'confirmed' ? 'border-success/30 bg-success/5' : 'border-border'}`}>
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div className="min-w-0">
                          {s ? (
                            <p className="text-sm font-medium">
                              {formatDT(s.start_time)} — {new Date(s.end_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          ) : <p className="text-sm text-muted-foreground">Slot details unavailable</p>}
                          {s?.notes && <p className="text-xs text-muted-foreground mt-0.5">{s.notes}</p>}
                        </div>
                      </div>
                      <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${cfg.color}`}>
                        {cfg.label}
                      </span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          );
        })
      )}

      {/* Slot picker dialog */}
      <Dialog open={slotDialogOpen} onOpenChange={setSlotDialogOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader><DialogTitle>Choose a Time Slot</DialogTitle></DialogHeader>
          <div className="space-y-3 pt-2">
            <p className="text-sm text-muted-foreground">Select one of the proposed slots to confirm your interview:</p>
            {pendingSlots.map(s => (
              <button
                key={s.id}
                disabled={confirmingId === s.id}
                onClick={() => handleConfirmSlot(s.id)}
                className="w-full text-left flex items-center gap-3 rounded-lg border border-border p-3 hover:border-primary/60 hover:bg-muted/40 transition-colors"
              >
                <Clock className="h-5 w-5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{formatDT(s.start_time)}</p>
                  <p className="text-xs text-muted-foreground">
                    Until {new Date(s.end_time).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    {s.notes ? ` · ${s.notes}` : ''}
                  </p>
                </div>
                <CheckCircle className="h-4 w-4 text-success shrink-0 opacity-0 group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
