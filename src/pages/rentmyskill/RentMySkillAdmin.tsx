import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  ShieldCheck, CheckCircle2, XCircle,
  BookOpen, Briefcase, Flag, Search, Lock, Zap, Flame, Star,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import {
  adminGetAllSkills, adminUpdateSkillStatus, adminGetReports, adminGetBookings,
  adminGetBoosts, adminCancelBoost,
  getCategories, deleteSkill,
} from '@/lib/rentmyskill';
import type { RmsSkill, RmsCategory, RmsBoost } from '@/lib/rentmyskill';

const STATUS_BADGE: Record<string, string> = {
  active:   'bg-success/10 text-success border-success/30',
  pending:  'bg-warning/10 text-warning border-warning/30',
  draft:    'bg-muted text-muted-foreground',
  paused:   'bg-muted text-muted-foreground',
  rejected: 'bg-destructive/10 text-destructive border-destructive/30',
};

// ── Skills Tab ────────────────────────────────────────────────────────────────
function SkillsTab() {
  const [skills, setSkills] = useState<RmsSkill[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [rejectDialog, setRejectDialog] = useState<{ id: string } | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    adminGetAllSkills(page, 15)
      .then(r => { setSkills(r.skills); setTotal(r.count); })
      .catch(() => toast.error('Failed to load skills'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { load(); }, [load]);

  const approve = async (id: string) => {
    await adminUpdateSkillStatus(id, 'active');
    toast.success('Skill approved');
    load();
  };

  const reject = async () => {
    if (!rejectDialog) return;
    await adminUpdateSkillStatus(rejectDialog.id, 'rejected', rejectReason);
    toast.success('Skill rejected');
    setRejectDialog(null);
    setRejectReason('');
    load();
  };

  const handleDelete = async (id: string) => {
    await deleteSkill(id);
    toast.success('Skill deleted');
    load();
  };

  const filtered = search
    ? skills.filter(s => s.title.toLowerCase().includes(search.toLowerCase()) || s.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()))
    : skills;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills…" className="pl-9 h-9 text-sm" />
        </div>
        <Badge variant="secondary">{total} total</Badge>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-border">
                {['Provider','Title','Category','Status','Rating','Actions'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-muted-foreground py-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id} className="border-b border-border/50 hover:bg-card/40">
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarImage src={s.profiles?.avatar_url ?? ''} />
                        <AvatarFallback className="text-xs">{s.profiles?.full_name?.[0] ?? 'P'}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm">{s.profiles?.full_name ?? '—'}</span>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4 text-sm max-w-[200px] truncate">{s.title}</td>
                  <td className="py-2.5 pr-4 text-xs text-muted-foreground">{s.rms_categories?.name ?? '—'}</td>
                  <td className="py-2.5 pr-4">
                    <Badge className={`text-[10px] ${STATUS_BADGE[s.status]}`}>{s.status}</Badge>
                  </td>
                  <td className="py-2.5 pr-4 text-sm">
                    <span className="text-yellow-400">★</span> {s.avg_rating.toFixed(1)} ({s.total_reviews})
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-1.5">
                      {s.status === 'pending' && (
                        <>
                          <Button size="sm" className="h-7 text-xs gap-1" onClick={() => approve(s.id)}>
                            <CheckCircle2 className="h-3 w-3" /> Approve
                          </Button>
                          <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => setRejectDialog({ id: s.id })}>
                            <XCircle className="h-3 w-3" /> Reject
                          </Button>
                        </>
                      )}
                      {s.status === 'active' && (
                        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => adminUpdateSkillStatus(s.id, 'paused').then(load)}>
                          Pause
                        </Button>
                      )}
                      {s.status === 'paused' && (
                        <Button size="sm" className="h-7 text-xs" onClick={() => adminUpdateSkillStatus(s.id, 'active').then(load)}>
                          Activate
                        </Button>
                      )}
                      <Link to={`/rent-my-skill/provider/${s.id}`}>
                        <Button variant="ghost" size="sm" className="h-7 text-xs">View</Button>
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {total > 15 && (
        <div className="flex items-center gap-2 justify-center mt-4">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</Button>
          <span className="text-sm text-muted-foreground">Page {page}</span>
          <Button variant="outline" size="sm" disabled={page * 15 >= total} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}

      {/* Reject Dialog */}
      <Dialog open={!!rejectDialog} onOpenChange={open => !open && setRejectDialog(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <DialogHeader><DialogTitle>Reject Skill</DialogTitle></DialogHeader>
          <Textarea rows={3} placeholder="Reason for rejection…" value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialog(null)}>Cancel</Button>
            <Button variant="destructive" onClick={reject}>Reject</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ── Categories Tab ────────────────────────────────────────────────────────────
function CategoriesTab() {
  const [categories, setCategories] = useState<RmsCategory[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getCategories().then(setCategories).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-border">
                {['#','Name','Slug','Status','Order'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-muted-foreground py-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {categories.map((c, i) => (
                <tr key={c.id} className="border-b border-border/50">
                  <td className="py-2 pr-4 text-xs text-muted-foreground">{i + 1}</td>
                  <td className="py-2 pr-4 text-sm font-medium">{c.name}</td>
                  <td className="py-2 pr-4 text-xs text-muted-foreground">{c.slug}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={c.is_active ? 'default' : 'secondary'} className="text-[10px]">
                      {c.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="py-2 text-xs text-muted-foreground">{c.sort_order}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Reports Tab ───────────────────────────────────────────────────────────────
function ReportsTab() {
  const [reports, setReports] = useState<unknown[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    adminGetReports()
      .then(r => { setReports(r.reports); setTotal(r.count); })
      .catch(() => toast.error('Failed to load reports'))
      .finally(() => setLoading(false));
  }, []);

  type Report = { id: string; reason: string; status: string; created_at: string };

  return (
    <div>
      <Badge variant="secondary" className="mb-4">{total} total</Badge>
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">No reports.</div>
      ) : (
        <div className="space-y-3">
          {(reports as Report[]).map(r => (
            <Card key={r.id} className="border border-border">
              <CardContent className="p-4 flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-sm font-medium">{r.reason}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{new Date(r.created_at).toLocaleDateString()}</p>
                </div>
                <Badge className={`text-[10px] ${STATUS_BADGE[r.status] ?? ''}`}>{r.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Bookings Tab ──────────────────────────────────────────────────────────────
function BookingsTab() {
  const [bookings, setBookings] = useState<unknown[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    adminGetBookings()
      .then(r => { setBookings(r.bookings); setTotal(r.count); })
      .catch(() => toast.error('Failed to load bookings'))
      .finally(() => setLoading(false));
  }, []);

  type Booking = { id: string; amount: number; status: string; service_type: string; created_at: string; rms_skills?: { title: string }; customer?: { full_name: string | null }; provider?: { full_name: string | null } };

  return (
    <div>
      <Badge variant="secondary" className="mb-4">{total} total bookings</Badge>
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-border">
                {['Date','Skill','Customer','Provider','Type','Amount','Status'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-muted-foreground py-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(bookings as Booking[]).map(b => (
                <tr key={b.id} className="border-b border-border/50 hover:bg-card/40">
                  <td className="py-2.5 pr-4 text-xs text-muted-foreground">{new Date(b.created_at).toLocaleDateString()}</td>
                  <td className="py-2.5 pr-4 text-sm">{b.rms_skills?.title ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm">{b.customer?.full_name ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm">{b.provider?.full_name ?? '—'}</td>
                  <td className="py-2.5 pr-4"><Badge variant="secondary" className="text-[10px]">{b.service_type}</Badge></td>
                  <td className="py-2.5 pr-4 text-sm font-semibold text-success">₹{b.amount}</td>
                  <td className="py-2.5"><Badge className={`text-[10px] ${STATUS_BADGE[b.status] ?? ''}`}>{b.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Boosts Tab ────────────────────────────────────────────────────────────────
function BoostsTab() {
  const [boosts, setBoosts] = useState<(RmsBoost & { rms_skills?: { title: string }; profiles?: { full_name: string | null } })[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminGetBoosts()
      .then(r => { setBoosts(r.boosts); setTotal(r.count); })
      .catch(() => toast.error('Failed to load boosts'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleCancel = async (boostId: string, skillId: string) => {
    await adminCancelBoost(boostId, skillId);
    toast.success('Boost cancelled');
    load();
  };

  const PLAN_BADGE: Record<string, React.ReactNode> = {
    spotlight: <Badge className="text-[10px] bg-yellow-400/20 text-yellow-400 border-yellow-400/40 gap-0.5 whitespace-nowrap"><Star className="h-2.5 w-2.5 fill-current" />Spotlight</Badge>,
    premium:   <Badge className="text-[10px] bg-orange-400/20 text-orange-400 border-orange-400/40 gap-0.5 whitespace-nowrap"><Flame className="h-2.5 w-2.5" />Premium</Badge>,
    basic:     <Badge className="text-[10px] bg-primary/20 text-primary border-primary/40 gap-0.5 whitespace-nowrap"><Zap className="h-2.5 w-2.5" />Basic</Badge>,
  };

  return (
    <div>
      <Badge variant="secondary" className="mb-4">{total} total boosts</Badge>
      {loading ? (
        <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      ) : boosts.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">No boosts yet.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap">
            <thead>
              <tr className="border-b border-border">
                {['Provider','Skill','Plan','Duration','Expires','Active','Action'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-muted-foreground py-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {boosts.map(b => (
                <tr key={b.id} className="border-b border-border/50 hover:bg-card/40">
                  <td className="py-2.5 pr-4 text-sm">{b.profiles?.full_name ?? '—'}</td>
                  <td className="py-2.5 pr-4 text-sm max-w-[160px] truncate">{b.rms_skills?.title ?? '—'}</td>
                  <td className="py-2.5 pr-4">{PLAN_BADGE[b.plan] ?? b.plan}</td>
                  <td className="py-2.5 pr-4 text-xs text-muted-foreground">{b.duration_days}d</td>
                  <td className="py-2.5 pr-4 text-xs text-muted-foreground">{new Date(b.expires_at).toLocaleDateString()}</td>
                  <td className="py-2.5 pr-4">
                    <Badge className={b.is_active ? 'bg-success/10 text-success border-success/30 text-[10px]' : 'bg-muted text-muted-foreground text-[10px]'}>
                      {b.is_active ? 'Active' : 'Expired'}
                    </Badge>
                  </td>
                  <td className="py-2.5">
                    {b.is_active && (
                      <Button
                        variant="outline" size="sm" className="h-7 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                        onClick={() => handleCancel(b.id, b.skill_id)}
                      >
                        Cancel
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Main Admin Panel ──────────────────────────────────────────────────────────
export default function RentMySkillAdmin() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  if (profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-destructive/30 bg-destructive/5 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="h-10 w-10 text-destructive mx-auto mb-4" />
            <p className="font-semibold mb-2">Admin Access Required</p>
            <p className="text-sm text-muted-foreground mb-4">You don't have permission to view this page.</p>
            <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="border-b border-border bg-card/40 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" /> RentMySkill Admin Panel
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Manage skill listings, categories, reports, bookings and boosts.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-6xl py-8">
        <Tabs defaultValue="skills">
          <TabsList className="mb-6 flex flex-wrap h-auto gap-1">
            <TabsTrigger value="skills" className="gap-1.5"><Briefcase className="h-3.5 w-3.5" />Skills</TabsTrigger>
            <TabsTrigger value="categories" className="gap-1.5"><BookOpen className="h-3.5 w-3.5" />Categories</TabsTrigger>
            <TabsTrigger value="bookings" className="gap-1.5"><CheckCircle2 className="h-3.5 w-3.5" />Bookings</TabsTrigger>
            <TabsTrigger value="reports" className="gap-1.5"><Flag className="h-3.5 w-3.5" />Reports</TabsTrigger>
            <TabsTrigger value="boosts" className="gap-1.5"><Zap className="h-3.5 w-3.5" />Boosts</TabsTrigger>
          </TabsList>

          <TabsContent value="skills">
            <Card className="border border-border">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base">All Skill Listings</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <SkillsTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories">
            <Card className="border border-border">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base">Skill Categories</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <CategoriesTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bookings">
            <Card className="border border-border">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base">All Bookings</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <BookingsTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports">
            <Card className="border border-border">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base">Reported Profiles</CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <ReportsTab />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="boosts">
            <Card className="border border-border">
              <CardHeader className="pb-3 pt-5 px-6">
                <CardTitle className="text-base flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" /> Active & Past Boosts
                </CardTitle>
              </CardHeader>
              <CardContent className="px-6 pb-5">
                <BoostsTab />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
