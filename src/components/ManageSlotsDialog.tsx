import React, { useEffect, useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Plus, Trash2, CalendarDays, Users, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { getSlotsByJob, createSlot, deleteSlot } from '@/lib/api';
import type { InterviewSlot } from '@/lib/api';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: string;
  jobTitle: string;
}

function fmtDt(iso: string) {
  return new Date(iso).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export default function ManageSlotsDialog({ open, onOpenChange, jobId, jobTitle }: Props) {
  const [slots, setSlots] = useState<InterviewSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // New slot form
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [notes, setNotes] = useState('');

  const load = async () => {
    if (!jobId) return;
    setLoading(true);
    try { setSlots(await getSlotsByJob(jobId)); }
    catch { toast.error('Failed to load slots'); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (open) load(); }, [open, jobId]);

  const handleCreate = async () => {
    if (!date || !startTime || !endTime) { toast.error('Please fill in date, start and end time'); return; }
    const start = `${date}T${startTime}:00`;
    const end = `${date}T${endTime}:00`;
    if (new Date(end) <= new Date(start)) { toast.error('End time must be after start time'); return; }
    setSaving(true);
    try {
      const slot = await createSlot(jobId, start, end, notes);
      setSlots(prev => [...prev, { ...slot, interview_bookings: [] }].sort(
        (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime(),
      ));
      setDate(''); setStartTime(''); setEndTime(''); setNotes('');
      toast.success('Interview slot created');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to create slot');
    } finally { setSaving(false); }
  };

  const handleDelete = async (slotId: string) => {
    try {
      await deleteSlot(slotId);
      setSlots(prev => prev.filter(s => s.id !== slotId));
      toast.success('Slot deleted');
    } catch { toast.error('Failed to delete slot'); }
  };

  const bookedSlots = slots.filter(s => s.interview_bookings?.some(b => b.status === 'confirmed'));
  const openSlots = slots.filter(s => !s.interview_bookings?.some(b => b.status === 'confirmed'));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            Interview Slots — {jobTitle}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="slots">
          <TabsList className="w-full">
            <TabsTrigger value="slots" className="flex-1">
              Available Slots <Badge variant="secondary" className="ml-1.5 text-xs">{openSlots.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="booked" className="flex-1">
              Booked <Badge variant="secondary" className="ml-1.5 text-xs">{bookedSlots.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="add" className="flex-1">Add Slot</TabsTrigger>
          </TabsList>

          {/* ── Available Slots ── */}
          <TabsContent value="slots" className="pt-4 space-y-2">
            {loading ? <Skeleton className="h-32 bg-muted" /> : openSlots.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No open slots yet — add one below.</p>
              </div>
            ) : openSlots.map(slot => (
              <div key={slot.id} className="flex items-center gap-3 p-3 rounded-md border border-border">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{fmtDt(slot.start_time)}</p>
                  <p className="text-xs text-muted-foreground">until {fmtTime(slot.end_time)}</p>
                  {slot.notes && <p className="text-xs text-muted-foreground italic mt-0.5">"{slot.notes}"</p>}
                </div>
                <Badge variant="outline" className="text-xs shrink-0 border-emerald-400 text-success">Open</Badge>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive hover:text-destructive shrink-0">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this slot?</AlertDialogTitle>
                      <AlertDialogDescription>This will permanently remove the interview slot.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDelete(slot.id)} className="bg-destructive text-destructive-foreground">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </TabsContent>

          {/* ── Booked ── */}
          <TabsContent value="booked" className="pt-4 space-y-2">
            {loading ? <Skeleton className="h-32 bg-muted" /> : bookedSlots.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Users className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No bookings yet.</p>
              </div>
            ) : bookedSlots.map(slot => {
              const booking = slot.interview_bookings?.find(b => b.status === 'confirmed');
              const applicant = (booking as any)?.profiles;
              return (
                <div key={slot.id} className="p-3 rounded-md border border-border space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{fmtDt(slot.start_time)} – {fmtTime(slot.end_time)}</p>
                    <Badge variant="secondary" className="text-xs shrink-0">Booked</Badge>
                  </div>
                  {applicant && (
                    <p className="text-xs text-muted-foreground">
                      👤 {applicant.full_name || applicant.email}
                      {applicant.full_name && <span className="ml-1 opacity-60">({applicant.email})</span>}
                    </p>
                  )}
                  {booking?.seeker_notes && (
                    <p className="text-xs text-muted-foreground italic">Note: "{booking.seeker_notes}"</p>
                  )}
                </div>
              );
            })}
          </TabsContent>

          {/* ── Add Slot ── */}
          <TabsContent value="add" className="pt-4">
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="md:col-span-3">
                  <Label className="text-sm font-normal mb-1.5 block">Date *</Label>
                  <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="h-9" />
                </div>
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">Start Time *</Label>
                  <Input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="h-9" />
                </div>
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">End Time *</Label>
                  <Input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="h-9" />
                </div>
                <div className="md:col-span-3">
                  <Label className="text-sm font-normal mb-1.5 block">Notes (optional)</Label>
                  <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. Video call via Zoom" className="h-9" />
                </div>
              </div>
              <Button onClick={handleCreate} disabled={saving} className="w-full gap-2">
                <Plus className="h-4 w-4" />{saving ? 'Creating...' : 'Create Slot'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
