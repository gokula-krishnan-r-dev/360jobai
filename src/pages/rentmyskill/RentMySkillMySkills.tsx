import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Plus, Edit2, Trash2, Star, Sparkles, Lock, Zap, Clock,
  MoreVertical, Eye, Search, Briefcase, TrendingUp,
  CheckCircle2, AlertCircle, PauseCircle, FileText, XCircle,
  ArrowUpRight, User, DollarSign, Layers, X, Rocket, ArrowLeft,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { getMySkills, deleteSkill, upsertSkill } from '@/lib/rentmyskill';
import type { RmsSkill } from '@/lib/rentmyskill';
import BoostSkillDialog from '@/components/rentmyskill/BoostSkillDialog';
import type { Profile } from '@/types/types';

// ── Onboarding checklist banner ────────────────────────────────────────────────
const DISMISS_KEY = 'rms_onboarding_dismissed';

interface OnboardingStep {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  done: boolean;
  cta: string;
  to: string;
}

function OnboardingBanner({
  profile,
  skills,
  onDismiss,
}: {
  profile: Profile | null;
  skills: RmsSkill[];
  onDismiss: () => void;
}) {
  const hasName      = !!(profile?.full_name?.trim());
  const hasBio       = !!(profile?.bio?.trim());
  const hasAvatar    = !!(profile?.avatar_url?.trim());
  const hasLocation  = !!(profile?.location?.trim());
  const profileDone  = hasName && hasBio && hasAvatar && hasLocation;

  const hasPricing   = skills.some(s =>
    s.hourly_price != null || s.daily_price != null || s.project_price != null,
  );
  const hasFirstSkill = skills.length > 0;

  const steps: OnboardingStep[] = [
    {
      id: 'profile',
      label: 'Complete your profile',
      description: 'Add your name, bio, avatar and location so clients trust you.',
      icon: <User className="h-4 w-4" />,
      done: profileDone,
      cta: 'Edit Profile',
      to: '/profile',
    },
    {
      id: 'skill',
      label: 'Create your first skill',
      description: 'List a skill you want to offer and describe your experience.',
      icon: <Sparkles className="h-4 w-4" />,
      done: hasFirstSkill,
      cta: 'Create Skill',
      to: '/rent-my-skill/create',
    },
    {
      id: 'pricing',
      label: 'Set your pricing',
      description: 'Add hourly, daily or project rates so clients can book you.',
      icon: <DollarSign className="h-4 w-4" />,
      done: hasPricing,
      cta: 'Add Pricing',
      to: '/rent-my-skill/create',
    },
  ];

  const completedCount = steps.filter(s => s.done).length;
  const pct            = Math.round((completedCount / steps.length) * 100);
  const allDone        = completedCount === steps.length;

  // Auto-dismiss once everything is done
  useEffect(() => {
    if (allDone) {
      const t = setTimeout(onDismiss, 2000);
      return () => clearTimeout(t);
    }
  }, [allDone, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="border border-primary/25 bg-gradient-to-br from-primary/5 via-background to-background overflow-hidden">
        <CardContent className="p-0">
          {/* Header row */}
          <div className="flex items-start justify-between gap-4 px-5 pt-5 pb-3">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
                <Rocket className="h-4 w-4" />
              </div>
              <div>
                <p className="font-bold text-sm">
                  {allDone ? '🎉 You\'re all set!' : 'Get started on RentMySkill'}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {allDone
                    ? 'Your provider profile is complete. Clients can now find and hire you.'
                    : `Complete ${steps.length - completedCount} more step${steps.length - completedCount !== 1 ? 's' : ''} to start earning.`
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold text-primary">{completedCount}/{steps.length}</span>
              <button
                onClick={onDismiss}
                className="h-6 w-6 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                title="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="px-5 pb-4">
            <Progress value={pct} className="h-1.5" />
          </div>

          <Separator />

          {/* Steps list */}
          <div className="divide-y divide-border">
            {steps.map((step, idx) => (
              <div
                key={step.id}
                className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${
                  step.done ? 'opacity-60' : 'hover:bg-muted/40'
                }`}
              >
                {/* Step number / check */}
                <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                  step.done
                    ? 'bg-success/15 border-success/30 text-success'
                    : 'bg-primary/10 border-primary/25 text-primary'
                }`}>
                  {step.done
                    ? <CheckCircle2 className="h-4 w-4" />
                    : <span className="text-xs font-bold">{idx + 1}</span>
                  }
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`text-sm font-medium ${step.done ? 'line-through text-muted-foreground' : ''}`}>
                      {step.label}
                    </p>
                    {step.done && (
                      <Badge className="text-[10px] bg-success/10 text-success border-success/25 py-0">Done</Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 hidden md:block">{step.description}</p>
                </div>

                {/* CTA */}
                {!step.done && (
                  <Link to={step.to} className="shrink-0">
                    <Button size="sm" variant="outline" className="h-7 text-xs gap-1 border-primary/30 text-primary hover:bg-primary/8">
                      {step.icon}
                      {step.cta}
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ── Status config ──────────────────────────────────────────────────────────────
const STATUS_META: Record<RmsSkill['status'], { label: string; cls: string; dot: string; icon: React.ReactNode }> = {
  active:   { label: 'Active',   cls: 'bg-success/10 text-success border-success/30',           dot: 'bg-success',            icon: <CheckCircle2 className="h-3 w-3" /> },
  pending:  { label: 'Pending',  cls: 'bg-warning/10 text-warning border-warning/30',           dot: 'bg-warning animate-pulse', icon: <Clock className="h-3 w-3" /> },
  draft:    { label: 'Draft',    cls: 'bg-muted text-muted-foreground border-border',           dot: 'bg-muted-foreground',   icon: <FileText className="h-3 w-3" /> },
  paused:   { label: 'Paused',   cls: 'bg-muted text-muted-foreground border-border',           dot: 'bg-muted-foreground',   icon: <PauseCircle className="h-3 w-3" /> },
  rejected: { label: 'Rejected', cls: 'bg-destructive/10 text-destructive border-destructive/30', dot: 'bg-destructive',      icon: <XCircle className="h-3 w-3" /> },
};

// ── Skill row card ─────────────────────────────────────────────────────────────
function SkillRow({
  skill, togglingId,
  onToggle, onDelete, onBoost,
}: {
  skill: RmsSkill;
  togglingId: string | null;
  onToggle: (s: RmsSkill) => void;
  onDelete: (id: string) => void;
  onBoost: (s: RmsSkill) => void;
}) {
  const meta      = STATUS_META[skill.status];
  const isActive  = skill.status === 'active';
  const isPaused  = skill.status === 'paused';
  const canToggle = isActive || isPaused;

  // Thumbnail: first letter of title in a gradient tile
  const initial = skill.title[0]?.toUpperCase() ?? 'S';

  const boostDaysLeft = skill.boost_expires_at
    ? Math.max(0, Math.ceil((new Date(skill.boost_expires_at).getTime() - Date.now()) / 86400000))
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18 }}
    >
      <Card className="border border-border hover:border-primary/25 transition-colors group">
        <CardContent className="p-0">
          {/* ── Main row ────────────────────────────────────────────────── */}
          <div className="flex items-start gap-4 p-4">

            {/* Thumbnail tile */}
            <div
              className="h-14 w-14 rounded-xl shrink-0 flex items-center justify-center text-xl font-bold text-primary-foreground overflow-hidden"
              style={{ background: 'linear-gradient(135deg, hsl(270 60% 30%), hsl(270 80% 50%))' }}
            >
              {initial}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 space-y-1.5">
              {/* Title + status */}
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-semibold truncate leading-tight">{skill.title}</p>
                <Badge className={`text-[10px] shrink-0 border gap-1 ${meta.cls}`}>
                  {meta.icon}{meta.label}
                </Badge>
                {skill.is_boosted && (
                  <Badge className="text-[10px] shrink-0 bg-primary/10 text-primary border-primary/30 gap-1">
                    <Zap className="h-3 w-3" />
                    Boosted
                    {boostDaysLeft > 0 && <span className="text-muted-foreground ml-0.5">{boostDaysLeft}d</span>}
                  </Badge>
                )}
              </div>

              {/* Category */}
              <p className="text-xs text-muted-foreground">{skill.rms_categories?.name ?? 'Uncategorized'}</p>

              {/* Tag chips */}
              {skill.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {skill.tags.slice(0, 4).map(tag => (
                    <span key={tag} className="text-[10px] bg-muted text-muted-foreground rounded-full px-2 py-0.5 border border-border">
                      {tag}
                    </span>
                  ))}
                  {skill.tags.length > 4 && (
                    <span className="text-[10px] text-muted-foreground px-1">+{skill.tags.length - 4}</span>
                  )}
                </div>
              )}

              {/* Rejection reason */}
              {skill.status === 'rejected' && skill.rejection_reason && (
                <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3 shrink-0" /> {skill.rejection_reason}
                </p>
              )}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-2 shrink-0 pt-0.5">
              {/* Active/Inactive toggle */}
              <div className="flex items-center gap-1.5" title={canToggle ? (isActive ? 'Pause listing' : 'Resume listing') : 'Cannot toggle'}>
                <Switch
                  checked={isActive}
                  disabled={!canToggle || togglingId === skill.id}
                  onCheckedChange={() => onToggle(skill)}
                  className="scale-90"
                />
                <span className="text-[10px] text-muted-foreground w-12 hidden md:block">
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Boost button — desktop only */}
              {isActive && (
                <Button
                  variant="outline"
                  size="sm"
                  className={`hidden md:flex h-8 gap-1.5 text-xs ${skill.is_boosted ? 'border-primary/50 text-primary bg-primary/5' : ''}`}
                  onClick={() => onBoost(skill)}
                >
                  <Zap className="h-3.5 w-3.5" />
                  {skill.is_boosted ? 'Boosted' : 'Boost'}
                </Button>
              )}

              {/* Edit button — desktop */}
              <Link to={`/rent-my-skill/create?edit=${skill.id}`} className="hidden md:block">
                <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                  <Edit2 className="h-3.5 w-3.5" /> Edit
                </Button>
              </Link>

              {/* ⋮ overflow menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem asChild>
                    <Link to={`/rent-my-skill/provider/${skill.id}`} className="flex items-center gap-2 cursor-pointer">
                      <Eye className="h-3.5 w-3.5" /> View Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to={`/rent-my-skill/create?edit=${skill.id}`} className="flex items-center gap-2 cursor-pointer">
                      <Edit2 className="h-3.5 w-3.5" /> Edit Skill
                    </Link>
                  </DropdownMenuItem>
                  {isActive && (
                    <DropdownMenuItem onClick={() => onBoost(skill)} className="flex items-center gap-2 cursor-pointer">
                      <Zap className="h-3.5 w-3.5" /> {skill.is_boosted ? 'Manage Boost' : 'Boost Skill'}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => onDelete(skill.id)}
                    className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete Skill
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <Separator />

          {/* ── Stats footer ────────────────────────────────────────────── */}
          <div className="flex items-center gap-4 px-4 py-2.5 flex-wrap">
            {/* Rating */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="h-3.5 w-3.5 text-yellow-400 fill-current shrink-0" />
              <span className="font-semibold text-foreground">{skill.avg_rating.toFixed(1)}</span>
              <span>({skill.total_reviews} reviews)</span>
            </div>

            <div className="h-3 w-px bg-border" />

            {/* Bookings */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Briefcase className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="font-semibold text-foreground">{skill.total_bookings}</span>
              <span>bookings</span>
            </div>

            <div className="h-3 w-px bg-border" />

            {/* Earnings */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <TrendingUp className="h-3.5 w-3.5 text-success shrink-0" />
              <span className="font-semibold text-foreground">₹{(skill.total_earnings ?? 0).toLocaleString()}</span>
              <span>earned</span>
            </div>

            {/* Pricing pills */}
            <div className="ml-auto flex items-center gap-1.5 shrink-0">
              {skill.hourly_price  && <span className="text-[10px] bg-muted border border-border rounded-full px-2 py-0.5 text-muted-foreground">₹{skill.hourly_price}/hr</span>}
              {skill.daily_price   && <span className="text-[10px] bg-muted border border-border rounded-full px-2 py-0.5 text-muted-foreground">₹{skill.daily_price}/day</span>}
              {skill.project_price && <span className="text-[10px] bg-muted border border-border rounded-full px-2 py-0.5 text-muted-foreground">₹{skill.project_price} proj</span>}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// ── Summary stat tile ──────────────────────────────────────────────────────────
function StatTile({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <Card className="border border-border">
      <CardContent className="p-4 flex items-center gap-3">
        <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">{icon}</div>
        <div className="min-w-0">
          <p className="text-lg font-extrabold leading-tight truncate">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
export default function RentMySkillMySkills() {
  const { profile } = useAuth();
  const { sub }     = useSubscription();
  const navigate    = useNavigate();

  const [skills,     setSkills]     = useState<RmsSkill[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [deleteId,   setDeleteId]   = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [boostSkill, setBoostSkill] = useState<RmsSkill | null>(null);
  const [search,     setSearch]     = useState('');
  const [filter,     setFilter]     = useState<RmsSkill['status'] | 'all'>('all');
  const [showBanner, setShowBanner] = useState(
    () => localStorage.getItem(DISMISS_KEY) !== 'true',
  );

  const dismissBanner = () => {
    localStorage.setItem(DISMISS_KEY, 'true');
    setShowBanner(false);
  };

  const hasAccess = !!sub;

  const load = () => {
    getMySkills()
      .then(setSkills)
      .catch(() => toast.error('Failed to load skills'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteSkill(deleteId);
      setSkills(prev => prev.filter(s => s.id !== deleteId));
      toast.success('Skill deleted');
    } catch {
      toast.error('Failed to delete skill');
    } finally {
      setDeleteId(null);
    }
  };

  const handleToggle = async (skill: RmsSkill) => {
    if (skill.status === 'pending')  { toast.info('Skill is pending admin approval'); return; }
    if (skill.status === 'rejected') { toast.error('Rejected skills cannot be re-activated'); return; }
    setTogglingId(skill.id);
    const newStatus: RmsSkill['status'] = skill.status === 'paused' ? 'active' : 'paused';
    try {
      await upsertSkill({ id: skill.id, category_id: skill.category_id, title: skill.title, description: skill.description, status: newStatus });
      setSkills(prev => prev.map(s => s.id === skill.id ? { ...s, status: newStatus } : s));
      toast.success(`Skill ${newStatus === 'active' ? 'resumed' : 'paused'}`);
    } catch {
      toast.error('Failed to update skill');
    } finally {
      setTogglingId(null);
    }
  };

  // Filtered + searched list
  const filtered = useMemo(() => skills.filter(s => {
    const matchStatus = filter === 'all' || s.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || s.title.toLowerCase().includes(q) || (s.tags ?? []).some(t => t.toLowerCase().includes(q));
    return matchStatus && matchSearch;
  }), [skills, filter, search]);

  // Summary stats
  const totalEarnings  = skills.reduce((a, s) => a + (s.total_earnings ?? 0), 0);
  const totalBookings  = skills.reduce((a, s) => a + s.total_bookings, 0);
  const activeCount    = skills.filter(s => s.status === 'active').length;

  const FILTERS: { key: RmsSkill['status'] | 'all'; label: string }[] = [
    { key: 'all',      label: `All (${skills.length})` },
    { key: 'active',   label: `Active (${skills.filter(s => s.status === 'active').length})` },
    { key: 'paused',   label: `Paused (${skills.filter(s => s.status === 'paused').length})` },
    { key: 'pending',  label: `Pending (${skills.filter(s => s.status === 'pending').length})` },
    { key: 'draft',    label: `Draft (${skills.filter(s => s.status === 'draft').length})` },
    { key: 'rejected', label: `Rejected (${skills.filter(s => s.status === 'rejected').length})` },
  ];

  // ── Gated — paid subscription required ───────────────────────────────────
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="border-2 border-primary/30 bg-primary/5 max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
              <Lock className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-2">Paid Subscription Required</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                RentMySkill is available exclusively to active paid subscribers.
                Upgrade to create skill listings, manage bookings and track your earnings.
              </p>
            </div>
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-left space-y-2">
              {['List unlimited skills', 'Receive bookings & enquiries', 'Get featured in search results', 'Track earnings & reviews'].map(b => (
                <div key={b} className="flex items-center gap-2 text-sm">
                  <Zap className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <Link to="/pricing"><Button className="w-full gap-1.5"><Zap className="h-3.5 w-3.5" />View Subscription Plans</Button></Link>
              <Link to="/rent-my-skill"><Button variant="outline" className="w-full">Back to RentMySkill</Button></Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="border-b border-border bg-card/40">
        <div className="container mx-auto px-4 max-w-5xl py-7">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-4 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" /> My Skills
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">Manage your skill listings and track performance.</p>
            </div>
            <Link to="/rent-my-skill/create">
              <Button className="gap-1.5"><Plus className="h-4 w-4" /> Add New Skill</Button>
            </Link>
          </div>

          {/* ── Summary stat tiles ──────────────────────────────────────── */}
          {!loading && skills.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
              <StatTile label="Active Listings"   value={activeCount}                              icon={<CheckCircle2 className="h-4 w-4" />} />
              <StatTile label="Total Bookings"    value={totalBookings}                            icon={<Briefcase className="h-4 w-4" />} />
              <StatTile label="Total Earned"      value={`₹${totalEarnings.toLocaleString()}`}    icon={<TrendingUp className="h-4 w-4" />} />
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl py-6">

        {/* ── Onboarding banner ───────────────────────────────────────── */}
        <AnimatePresence>
          {showBanner && !loading && (
            <div className="mb-5">
              <OnboardingBanner
                profile={profile}
                skills={skills}
                onDismiss={dismissBanner}
              />
            </div>
          )}
        </AnimatePresence>

        {/* ── Search + filter bar ─────────────────────────────────────── */}
        {!loading && skills.length > 0 && (
          <div className="flex flex-col md:flex-row items-start md:items-center gap-3 mb-5">
            {/* Search */}
            <div className="relative flex-1 min-w-0 w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search by title or tag…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-9 text-sm"
              />
            </div>
            {/* Filter pills */}
            <div className="flex gap-1.5 flex-wrap">
              {FILTERS.filter(f => f.key === 'all' || skills.filter(s => s.status === f.key).length > 0).map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                    filter === f.key
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Content ─────────────────────────────────────────────────── */}
        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
        ) : skills.length === 0 ? (
          /* Empty — no skills at all */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-5">
              <Sparkles className="h-8 w-8" />
            </div>
            <p className="font-bold text-lg mb-1">No skills yet</p>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Create your first skill profile to start earning on RentMySkill.
            </p>
            <Link to="/rent-my-skill/create">
              <Button className="gap-1.5"><Plus className="h-4 w-4" />Create Your First Skill</Button>
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          /* No results for current search/filter */
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-10 w-10 text-muted-foreground/30 mb-4" />
            <p className="font-semibold mb-1">No skills match your search</p>
            <p className="text-sm text-muted-foreground mb-4">Try a different keyword or clear the filter.</p>
            <Button variant="outline" size="sm" onClick={() => { setSearch(''); setFilter('all'); }}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-3">
              {filtered.map(skill => (
                <SkillRow
                  key={skill.id}
                  skill={skill}
                  togglingId={togglingId}
                  onToggle={handleToggle}
                  onDelete={setDeleteId}
                  onBoost={setBoostSkill}
                />
              ))}
            </div>
          </AnimatePresence>
        )}

        {/* Earnings link */}
        {!loading && skills.length > 0 && (
          <div className="mt-6 flex justify-center">
            <Link to="/rent-my-skill/earnings">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <ArrowUpRight className="h-3.5 w-3.5" /> View Earnings & Analytics
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* ── Delete confirm ───────────────────────────────────────────── */}
      <AlertDialog open={!!deleteId} onOpenChange={open => !open && setDeleteId(null)}>
        <AlertDialogContent className="max-w-[calc(100%-2rem)] md:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Skill?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the skill listing and all associated portfolio items. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── Boost dialog ─────────────────────────────────────────────── */}
      {boostSkill && (
        <BoostSkillDialog
          open={!!boostSkill}
          onOpenChange={open => !open && setBoostSkill(null)}
          skill={boostSkill}
          onSuccess={load}
        />
      )}
    </div>
  );
}
