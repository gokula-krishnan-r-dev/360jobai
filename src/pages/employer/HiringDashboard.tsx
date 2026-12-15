import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import {
  Users, BriefcaseBusiness, ChevronDown, Clock, Filter,
  MoreHorizontal, UserCheck, XCircle, CalendarPlus, ArrowRight,
  Star, TrendingUp,
} from 'lucide-react';
import DashboardLayout from '@/components/layouts/DashboardLayout';

const STAGES = ['applied', 'screened', 'interviewed', 'offered', 'hired', 'rejected'] as const;
type Stage = typeof STAGES[number];

const STAGE_CONFIG: Record<Stage, { label: string; color: string; bg: string }> = {
  applied:    { label: 'Applied',    color: 'text-primary',    bg: 'bg-primary/10 border-primary/30' },
  screened:   { label: 'Screened',   color: 'text-warning',   bg: 'bg-warning/10 border-warning/30' },
  interviewed:{ label: 'Interviewed',color: 'text-primary',  bg: 'bg-purple-500/10 border-purple-500/30' },
  offered:    { label: 'Offered',    color: 'text-success', bg: 'bg-success/10 border-success/30' },
  hired:      { label: 'Hired',      color: 'text-primary',     bg: 'bg-primary/10 border-primary/30' },
  rejected:   { label: 'Rejected',   color: 'text-muted-foreground', bg: 'bg-muted border-border' },
};

interface Applicant {
  id: string;
  pipeline_stage: Stage;
  status: string;
  created_at: string;
  cover_letter: string | null;
  job_id: string;
  applicant_id: string;
  jobs: { title: string; created_at: string } | null;
  profiles: { full_name: string | null; email: string; skills: string[] | null; avatar_url: string | null } | null;
  resumes?: { file_url: string | null } | null;
}

interface ProposeSlotForm { date: string; time: string; duration: string; notes: string }

export default function EmployerHiringDashboard() {
  const { user } = useAuth();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<{ id: string; title: string }[]>([]);
  const [filterJob, setFilterJob] = useState('all');
  const [filterStage, setFilterStage] = useState<Stage | 'all'>('all');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [proposingFor, setProposingFor] = useState<Applicant | null>(null);
  const [slots, setSlots] = useState<ProposeSlotForm[]>([{ date: '', time: '', duration: '60', notes: '' }]);
  const [proposing, setProposing] = useState(false);

  const fetchApplicants = async () => {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase
      .from('applications')
      .select(`
        id, pipeline_stage, status, created_at, cover_letter, job_id, applicant_id,
        jobs!inner(title, created_at, employer_id),
        profiles!applicant_id(full_name, email, skills, avatar_url),
        resumes(file_url)
      `)
      .eq('jobs.employer_id', user.id)
      .order('created_at', { ascending: false });

    const rows = (data ?? []) as unknown as Applicant[];
    setApplicants(rows);
    const uniqueJobs = Array.from(
      new Map(rows.map(r => [r.job_id, r.jobs?.title ?? ''])).entries()
    ).map(([id, title]) => ({ id, title }));
    setJobs(uniqueJobs);
    setLoading(false);
  };

  useEffect(() => { fetchApplicants(); }, [user]);

  const updateStage = async (ids: string[], stage: Stage) => {
    await supabase.from('applications').update({ pipeline_stage: stage }).in('id', ids);
    setApplicants(prev => prev.map(a => ids.includes(a.id) ? { ...a, pipeline_stage: stage } : a));
    toast.success(`${ids.length} applicant${ids.length !== 1 ? 's' : ''} moved to ${STAGE_CONFIG[stage].label}`);
    setSelected(new Set());
  };

  const filtered = applicants.filter(a => {
    const jobMatch = filterJob === 'all' || a.job_id === filterJob;
    const stageMatch = filterStage === 'all' || a.pipeline_stage === filterStage;
    return jobMatch && stageMatch;
  });

  // Pipeline counts
  const stageCounts = STAGES.reduce<Record<Stage, number>>((acc, s) => {
    acc[s] = applicants.filter(a => a.pipeline_stage === s).length;
    return acc;
  }, {} as Record<Stage, number>);

  // Time-to-fill (avg days from job posted to hired)
  const hiredApplicants = applicants.filter(a => a.pipeline_stage === 'hired');
  const avgTTF = hiredApplicants.length
    ? Math.round(hiredApplicants.reduce((s, a) => {
        const diff = (new Date(a.created_at).getTime() - new Date(a.jobs?.created_at ?? a.created_at).getTime()) / 86400000;
        return s + Math.abs(diff);
      }, 0) / hiredApplicants.length)
    : null;

  const handleProposeSlots = async () => {
    if (!proposingFor || !user) return;
    const validSlots = slots.filter(s => s.date && s.time);
    if (validSlots.length === 0) { toast.error('Add at least one slot'); return; }
    setProposing(true);

    for (const s of validSlots) {
      const start = new Date(`${s.date}T${s.time}:00`);
      const end = new Date(start.getTime() + parseInt(s.duration) * 60000);
      const { data: slotData } = await supabase.from('interview_slots').insert({
        employer_id: user.id,
        job_id: proposingFor.job_id,
        start_time: start.toISOString(),
        end_time: end.toISOString(),
        notes: s.notes || null,
      }).select().single();

      if (slotData) {
        await supabase.from('interview_bookings').insert({
          slot_id: slotData.id,
          application_id: proposingFor.id,
          applicant_id: proposingFor.applicant_id,
          status: 'pending',
        });
      }
    }

    // Move to interviewed stage
    await updateStage([proposingFor.id], 'interviewed');
    setProposing(false);
    setProposingFor(null);
    setSlots([{ date: '', time: '', duration: '60', notes: '' }]);
    toast.success('Interview slots proposed! Candidate has been notified.');
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
        <PageMeta title="Hiring Dashboard | 360JobAI" description="Track your hiring pipeline, candidate status, and interview schedules all in one place." />
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" /> Hiring Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your applicant pipeline and schedule interviews.</p>
        </div>
      </div>

      {/* Pipeline overview */}
      <div className="overflow-x-auto whitespace-nowrap pb-1">
        <div className="inline-flex gap-2 min-w-max">
          {(STAGES.filter(s => s !== 'rejected') as Stage[]).map((s, i, arr) => (
            <React.Fragment key={s}>
              <button
                onClick={() => setFilterStage(filterStage === s ? 'all' : s)}
                className={`flex flex-col items-center gap-1 rounded-xl border px-4 py-3 transition-all ${
                  filterStage === s ? STAGE_CONFIG[s].bg : 'border-border bg-card hover:border-primary/40'
                }`}
              >
                <span className={`text-xl font-bold ${STAGE_CONFIG[s].color}`}>{stageCounts[s]}</span>
                <span className="text-[11px] text-muted-foreground">{STAGE_CONFIG[s].label}</span>
              </button>
              {i < arr.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground/40 self-center" />}
            </React.Fragment>
          ))}
          {avgTTF !== null && (
            <div className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card px-4 py-3 ml-3">
              <span className="text-xl font-bold text-primary">{avgTTF}d</span>
              <span className="text-[11px] text-muted-foreground">Avg time-to-fill</span>
            </div>
          )}
        </div>
      </div>

      {/* Filters + bulk actions */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex gap-2 flex-1 min-w-0">
          <Select value={filterJob} onValueChange={setFilterJob}>
            <SelectTrigger className="flex-1 min-w-0">
              <SelectValue placeholder="All jobs" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Jobs</SelectItem>
              {jobs.map(j => <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStage} onValueChange={v => setFilterStage(v as Stage | 'all')}>
            <SelectTrigger className="w-36 shrink-0">
              <SelectValue placeholder="All stages" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stages</SelectItem>
              {STAGES.map(s => <SelectItem key={s} value={s}>{STAGE_CONFIG[s].label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        {selected.size > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-muted-foreground">{selected.size} selected</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline" className="gap-1">
                  Move to <ChevronDown className="h-3.5 w-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {STAGES.map(s => (
                  <DropdownMenuItem key={s} onClick={() => updateStage(Array.from(selected), s)}>
                    <span className={STAGE_CONFIG[s].color}>{STAGE_CONFIG[s].label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Applicant list */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <Card key={i}><CardContent className="p-4"><Skeleton className="h-16" /></CardContent></Card>)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Users className="h-10 w-10 mx-auto mb-3 text-muted-foreground/30" />
          <p className="font-semibold">No applicants found</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting filters or post a new job.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(a => {
            const isSelected = selected.has(a.id);
            const stageCfg = STAGE_CONFIG[a.pipeline_stage] ?? STAGE_CONFIG.applied;
            const name = a.profiles?.full_name ?? a.profiles?.email ?? 'Applicant';
            const skills = a.profiles?.skills?.slice(0, 3) ?? [];

            return (
              <Card key={a.id} className={`transition-all ${isSelected ? 'border-primary/60 bg-primary/5' : 'border-border hover:border-border/80'}`}>
                <CardContent className="p-3 flex items-center gap-3">
                  <Checkbox
                    checked={isSelected}
                    onCheckedChange={() => toggleSelect(a.id)}
                    className="shrink-0"
                  />
                  {/* Avatar */}
                  <div className="h-9 w-9 rounded-full bg-muted flex items-center justify-center shrink-0 text-sm font-semibold overflow-hidden">
                    {a.profiles?.avatar_url
                      ? <img src={a.profiles.avatar_url} className="w-full h-full object-cover" alt={name} />
                      : name.charAt(0).toUpperCase()
                    }
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold truncate">{name}</p>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${stageCfg.bg} ${stageCfg.color}`}>
                        {stageCfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">{a.jobs?.title ?? ''}</p>
                    {skills.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {skills.map(sk => (
                          <span key={sk} className="text-[10px] bg-muted rounded px-1.5 py-0.5 text-muted-foreground">{sk}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  {/* Date */}
                  <div className="hidden md:flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                    <Clock className="h-3 w-3" />
                    {new Date(a.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </div>
                  {/* Actions */}
                  <DropdownMenu>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent>More actions</TooltipContent>
                    </Tooltip>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => updateStage([a.id], 'screened')}>
                        <UserCheck className="h-4 w-4 mr-2" /> Screen
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => { setProposingFor(a); setSlots([{ date: '', time: '', duration: '60', notes: '' }]); }}>
                        <CalendarPlus className="h-4 w-4 mr-2" /> Propose Interview
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateStage([a.id], 'offered')}>
                        <Star className="h-4 w-4 mr-2" /> Send Offer
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateStage([a.id], 'hired')}>
                        <TrendingUp className="h-4 w-4 mr-2 text-success" /> Mark Hired
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateStage([a.id], 'rejected')} className="text-destructive">
                        <XCircle className="h-4 w-4 mr-2" /> Reject
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Propose interview dialog */}
      <Dialog open={!!proposingFor} onOpenChange={v => !v && setProposingFor(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-lg">
          <DialogHeader>
            <DialogTitle>Propose Interview Slots</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Proposing for <span className="font-semibold text-foreground">{proposingFor?.profiles?.full_name ?? 'Applicant'}</span>
            </p>
            {slots.map((s, i) => (
              <div key={i} className="rounded-lg border border-border p-3 space-y-2">
                <p className="text-xs font-semibold text-muted-foreground">Slot {i + 1}</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Date *</Label>
                    <Input type="date" value={s.date}
                      onChange={e => setSlots(prev => prev.map((sl, j) => j === i ? { ...sl, date: e.target.value } : sl))} />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Time *</Label>
                    <Input type="time" value={s.time}
                      onChange={e => setSlots(prev => prev.map((sl, j) => j === i ? { ...sl, time: e.target.value } : sl))} />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Duration (minutes)</Label>
                  <Select value={s.duration} onValueChange={v => setSlots(prev => prev.map((sl, j) => j === i ? { ...sl, duration: v } : sl))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['30','45','60','90','120'].map(d => <SelectItem key={d} value={d}>{d} minutes</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Notes (optional)</Label>
                  <Input placeholder="e.g. Video call via Zoom" value={s.notes}
                    onChange={e => setSlots(prev => prev.map((sl, j) => j === i ? { ...sl, notes: e.target.value } : sl))} />
                </div>
              </div>
            ))}
            {slots.length < 3 && (
              <Button variant="outline" size="sm" className="w-full"
                onClick={() => setSlots(prev => [...prev, { date: '', time: '', duration: '60', notes: '' }])}>
                + Add Another Slot
              </Button>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setProposingFor(null)}>Cancel</Button>
              <Button onClick={handleProposeSlots} disabled={proposing}>
                {proposing ? 'Sending…' : 'Propose Slots'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </DashboardLayout>
  );
}
