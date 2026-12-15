import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Sparkles, Plus, Trash2, Wand2, Save, Rocket,
  ArrowLeft, ArrowRight, Loader2, Check, Info,
  DollarSign, MapPin, Tag, Image as ImageIcon,
  Clock, CalendarDays, Layers, ExternalLink, X,
  Lock, Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscription } from '@/hooks/useSubscription';
import { getCategories, upsertSkill, upsertPortfolioItem } from '@/lib/rentmyskill';
import type { RmsCategory } from '@/lib/rentmyskill';
import { sendStreamRequest } from '@/lib/sse';
import HeroBannerUpload from '@/components/rentmyskill/HeroBannerUpload';

// ── Types ──────────────────────────────────────────────────────────────────────
interface PortfolioEntry {
  id?: string;
  title: string;
  description: string;
  image_url: string;
  project_url: string;
}
const emptyPortfolio = (): PortfolioEntry => ({ title: '', description: '', image_url: '', project_url: '' });

type WizardStep = 1 | 2 | 3 | 4 | 5;

const STEPS: { id: WizardStep; label: string; icon: React.ReactNode; short: string }[] = [
  { id: 1, label: 'Basic Info',   icon: <Info className="h-4 w-4" />,        short: 'Info' },
  { id: 2, label: 'Pricing',      icon: <DollarSign className="h-4 w-4" />,  short: 'Pricing' },
  { id: 3, label: 'Availability', icon: <MapPin className="h-4 w-4" />,      short: 'Availability' },
  { id: 4, label: 'Tags',         icon: <Tag className="h-4 w-4" />,         short: 'Tags' },
  { id: 5, label: 'Portfolio',    icon: <ImageIcon className="h-4 w-4" />,   short: 'Portfolio' },
];

// ── Step progress bar ──────────────────────────────────────────────────────────
function StepBar({ current, onGoTo }: { current: WizardStep; onGoTo: (s: WizardStep) => void }) {
  return (
    <div className="flex items-center w-full overflow-x-auto gap-0 pb-1">
      {STEPS.map((s, idx) => {
        const done   = s.id < current;
        const active = s.id === current;
        const future = s.id > current;
        return (
          <React.Fragment key={s.id}>
            <button
              type="button"
              onClick={() => done && onGoTo(s.id)}
              disabled={future}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all shrink-0 ${
                active  ? 'bg-primary text-primary-foreground shadow' :
                done    ? 'text-primary hover:bg-primary/8 cursor-pointer' :
                          'text-muted-foreground cursor-default opacity-50'
              }`}
            >
              <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold border shrink-0 ${
                active ? 'bg-primary-foreground/20 border-primary-foreground/30 text-primary-foreground' :
                done   ? 'bg-primary/10 border-primary/30 text-primary' :
                         'bg-muted border-border text-muted-foreground'
              }`}>
                {done ? <Check className="h-3 w-3" /> : s.id}
              </span>
              {/* Show short label always; full label only md+ */}
              <span className="hidden sm:block">{s.short}</span>
            </button>
            {idx < STEPS.length - 1 && (
              <div className={`flex-1 min-w-[12px] h-px mx-0.5 transition-colors ${done ? 'bg-primary/40' : 'bg-border'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ── Section wrapper ────────────────────────────────────────────────────────────
function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold">{title}</h2>
        {subtitle && <p className="text-sm text-muted-foreground mt-0.5">{subtitle}</p>}
      </div>
      <Separator />
      {children}
    </div>
  );
}

// ── Field wrapper ──────────────────────────────────────────────────────────────
function Field({ label, required, hint, children }: { label: string; required?: boolean; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

// ── Tag input ──────────────────────────────────────────────────────────────────
function TagInput({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [input, setInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (raw: string) => {
    const newTags = raw.split(',').map(t => t.trim()).filter(t => t && !tags.includes(t));
    if (newTags.length) onChange([...tags, ...newTags]);
    setInput('');
  };

  const removeTag = (t: string) => onChange(tags.filter(x => x !== t));

  return (
    <div
      className="min-h-10 flex flex-wrap gap-1.5 rounded-md border border-input bg-background px-3 py-2 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map(t => (
        <span key={t} className="flex items-center gap-1 rounded-full bg-primary/10 text-primary text-xs px-2.5 py-0.5 border border-primary/20">
          {t}
          <button type="button" onClick={e => { e.stopPropagation(); removeTag(t); }}
            className="hover:text-destructive transition-colors">
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => {
          if ((e.key === 'Enter' || e.key === ',') && input.trim()) {
            e.preventDefault(); addTag(input);
          }
          if (e.key === 'Backspace' && !input && tags.length) removeTag(tags[tags.length - 1]);
        }}
        onBlur={() => { if (input.trim()) addTag(input); }}
        placeholder={tags.length ? '' : 'Type a tag and press Enter or comma…'}
        className="flex-1 min-w-24 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

// ── Availability toggle card ───────────────────────────────────────────────────
function AvailCard({
  icon, label, sublabel, checked, onCheckedChange,
}: {
  icon: React.ReactNode; label: string; sublabel: string;
  checked: boolean; onCheckedChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onCheckedChange(!checked)}
      className={`w-full flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
        checked ? 'border-primary bg-primary/8 ring-1 ring-primary/25' : 'border-border bg-card hover:border-primary/30'
      }`}
    >
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
        checked ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
      }`}>{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{sublabel}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} className="shrink-0 pointer-events-none" />
    </button>
  );
}

// ── Portfolio item card ────────────────────────────────────────────────────────
function PortfolioCard({
  item, index, total,
  onChange, onRemove,
}: {
  item: PortfolioEntry; index: number; total: number;
  onChange: (patch: Partial<PortfolioEntry>) => void;
  onRemove: () => void;
}) {
  return (
    <Card className="border border-border">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-md bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">{index + 1}</div>
            <p className="text-sm font-medium">Portfolio Item</p>
          </div>
          {total > 1 && (
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={onRemove}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>

        {/* Image preview */}
        {item.image_url && (
          <div className="h-32 w-full rounded-lg overflow-hidden bg-muted">
            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
          </div>
        )}

        <Input placeholder="Project Title *" value={item.title}
          onChange={e => onChange({ title: e.target.value })} />
        <Textarea rows={2} placeholder="Short description of the project…"
          value={item.description} onChange={e => onChange({ description: e.target.value })} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input className="pl-9" placeholder="Image URL (optional)"
              value={item.image_url} onChange={e => onChange({ image_url: e.target.value })} />
          </div>
          <div className="relative">
            <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input className="pl-9" placeholder="Project URL (optional)"
              value={item.project_url} onChange={e => onChange({ project_url: e.target.value })} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function RentMySkillCreate() {
  const { user, profile } = useAuth();
  const { sub }           = useSubscription();
  const navigate          = useNavigate();

  const [categories,  setCategories]  = useState<RmsCategory[]>([]);
  const [saving,      setSaving]      = useState(false);
  const [aiLoading,   setAiLoading]   = useState<null | 'desc' | 'title' | 'price'>(null);
  const [currentStep, setCurrentStep] = useState<WizardStep>(1);

  // ── Step 1: Basic Info ────────────────────────────────────────────────────
  const [title,           setTitle]       = useState('');
  const [categoryId,      setCategoryId]  = useState('');
  const [description,     setDescription] = useState('');
  const [experienceYears, setExpYears]    = useState('');

  // ── Step 2: Pricing ───────────────────────────────────────────────────────
  const [hourlyPrice,  setHourlyPrice]  = useState('');
  const [dailyPrice,   setDailyPrice]   = useState('');
  const [projectPrice, setProjectPrice] = useState('');

  // ── Step 3: Availability ──────────────────────────────────────────────────
  const [location,       setLocation]       = useState(profile?.location ?? '');
  const [isOnline,       setIsOnline]       = useState(true);
  const [isOffline,      setIsOffline]      = useState(false);
  const [isAvailableNow, setIsAvailableNow] = useState(false);

  // ── Step 4: Tags ──────────────────────────────────────────────────────────
  const [tags, setTags] = useState<string[]>([]);

  // ── Hero banner ───────────────────────────────────────────────────────────
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  // ── Step 5: Portfolio ─────────────────────────────────────────────────────
  const [portfolio, setPortfolio] = useState<PortfolioEntry[]>([emptyPortfolio()]);

  const hasAccess = !!sub;

  // Hard gate: redirect unsubscribed users to pricing immediately on mount
  useEffect(() => {
    if (sub !== undefined && !hasAccess) {
      navigate('/pricing', { replace: true });
    }
  }, [sub, hasAccess, navigate]);

  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);

  // ── Step validation ───────────────────────────────────────────────────────
  const stepValid: Record<WizardStep, boolean> = {
    1: title.trim().length > 0 && categoryId.length > 0 && description.trim().length > 0,
    2: true, // pricing is optional
    3: true, // availability is optional
    4: true, // tags are optional
    5: true, // portfolio is optional
  };

  const goNext = () => {
    if (!stepValid[currentStep]) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (currentStep < 5) setCurrentStep((currentStep + 1) as WizardStep);
  };
  const goPrev = () => { if (currentStep > 1) setCurrentStep((currentStep - 1) as WizardStep); };

  // ── AI helpers ────────────────────────────────────────────────────────────
  const aiGenerate = (type: 'desc' | 'title' | 'price') => {
    if (!title && type !== 'title') { toast.error('Enter a skill title first'); return; }
    const catName = categories.find(c => c.id === categoryId)?.name ?? '';
    const prompt = type === 'title'
      ? `Generate a professional, compelling one-line service title for a freelancer offering ${title || 'a skill'} in ${catName}. Only return the title, nothing else.`
      : type === 'desc'
      ? `Write a 3-4 sentence professional skill description for a freelancer who offers "${title}" in ${catName} category with ${experienceYears || 'several'} years of experience. Location: ${location || 'remote'}. Make it compelling and specific. Do not add headers.`
      : `Suggest pricing (₹) for a ${catName} freelancer offering "${title}" with ${experienceYears || 'several'} years experience in India. Reply with exactly this JSON: {"hourly":NUMBER,"daily":NUMBER,"project":NUMBER} and nothing else.`;

    setAiLoading(type);
    let buffer = '';
    sendStreamRequest({
      functionName: 'large-language-model',
      requestBody: { messages: [{ role: 'user', content: prompt }], max_tokens: 200 },
      onData: chunk => { buffer += chunk; },
      onComplete: () => {
        if (type === 'title') {
          setTitle(buffer.trim().replace(/^["']|["']$/g, ''));
        } else if (type === 'desc') {
          setDescription(buffer.trim());
        } else {
          try {
            const json = JSON.parse(buffer.trim());
            if (json.hourly)  setHourlyPrice(String(json.hourly));
            if (json.daily)   setDailyPrice(String(json.daily));
            if (json.project) setProjectPrice(String(json.project));
            toast.success('AI pricing suggestions applied!');
          } catch {
            toast.error('Could not parse AI pricing. Set manually.');
          }
        }
        setAiLoading(null);
      },
      onError: () => { toast.error('AI unavailable. Try again.'); setAiLoading(null); },
    });
  };

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async (publishStatus: 'draft' | 'pending') => {
    if (!user)      { navigate('/login');   return; }
    if (!hasAccess) { navigate('/pricing'); return; }
    if (!title.trim() || !categoryId || !description.trim()) {
      setCurrentStep(1);
      toast.error('Title, category and description are required');
      return;
    }
    setSaving(true);
    try {
      const skill = await upsertSkill({
        category_id:      categoryId,
        title:            title.trim(),
        description:      description.trim(),
        experience_years: experienceYears ? Number(experienceYears) : 0,
        hourly_price:     hourlyPrice  ? Number(hourlyPrice)  : undefined,
        daily_price:      dailyPrice   ? Number(dailyPrice)   : undefined,
        project_price:    projectPrice ? Number(projectPrice) : undefined,
        location:         location || undefined,
        is_online:        isOnline,
        is_offline:       isOffline,
        is_available_now: isAvailableNow,
        tags,
        banner_url:       bannerUrl ?? undefined,
        status:           publishStatus,
      });
      for (const p of portfolio) {
        if (!p.title.trim()) continue;
        await upsertPortfolioItem({
          skill_id:    skill.id,
          title:       p.title.trim(),
          description: p.description || undefined,
          image_url:   p.image_url   || undefined,
          project_url: p.project_url || undefined,
          ...(p.id ? { id: p.id } : {}),
        });
      }
      toast.success(publishStatus === 'draft' ? 'Skill saved as draft!' : 'Skill submitted for approval!');
      navigate('/rent-my-skill/my-skills');
    } catch {
      toast.error('Failed to save skill. Please try again.');
    } finally {
      setSaving(false);
    }
  };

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
                Creating a skill profile on RentMySkill is exclusive to active paid subscribers.
                Upgrade your plan to list your skills and start earning.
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
        <div className="container mx-auto px-4 max-w-3xl py-5">
          <button onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="flex items-start justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" /> Create Skill Profile
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">List your skill, set your price and start earning.</p>
            </div>
            {/* Step counter */}
            <span className="text-xs text-muted-foreground bg-muted rounded-full px-3 py-1 self-start mt-1">
              Step {currentStep} of 5
            </span>
          </div>

          {/* Step bar */}
          <div className="mt-5">
            <StepBar current={currentStep} onGoTo={setCurrentStep} />
          </div>
        </div>
      </div>

      {/* ── Step content ────────────────────────────────────────────────── */}
      <div className="container mx-auto px-4 max-w-3xl py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.18 }}
          >

            {/* ── Step 1: Basic Info ─────────────────────────────────── */}
            {currentStep === 1 && (
              <Section title="Basic Information" subtitle="Tell clients what you offer and why they should hire you.">
                <div className="space-y-5">
                  {/* Title */}
                  <Field label="Skill / Service Title" required hint="A clear, one-line title clients will see first.">
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g. Professional React Developer for hire"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="flex-1"
                      />
                      <Button type="button" variant="outline" size="sm"
                        onClick={() => aiGenerate('title')} disabled={aiLoading === 'title'}
                        className="shrink-0 gap-1.5">
                        {aiLoading === 'title' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5 text-primary" />}
                        AI
                      </Button>
                    </div>
                  </Field>

                  {/* Category */}
                  <Field label="Category" required>
                    <Select value={categoryId} onValueChange={setCategoryId}>
                      <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                      <SelectContent>
                        {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>

                  {/* Description */}
                  <Field label="Description" required hint="3–5 sentences about your skill, experience and approach.">
                    <div className="space-y-1.5">
                      <div className="relative">
                        <Textarea rows={5}
                          placeholder="Describe your skill, what you offer and your approach…"
                          value={description} onChange={e => setDescription(e.target.value)} />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">{description.length} chars</span>
                        <Button type="button" variant="ghost" size="sm"
                          onClick={() => aiGenerate('desc')} disabled={aiLoading === 'desc'}
                          className="h-7 gap-1.5 text-xs">
                          {aiLoading === 'desc' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3 text-primary" />}
                          AI Generate
                        </Button>
                      </div>
                    </div>
                  </Field>

                  {/* Experience */}
                  <Field label="Years of Experience" hint="How many years have you been doing this professionally?">
                    <Input type="number" min="0" max="50" placeholder="e.g. 3"
                      value={experienceYears} onChange={e => setExpYears(e.target.value)}
                      className="w-32" />
                  </Field>

                  {/* Hero Banner */}
                  <Field label="Profile Hero Image" hint="Displayed as the full-width background on your public skill profile. Requires active subscription.">
                    {hasAccess ? (
                      <HeroBannerUpload
                        userId={user!.id}
                        value={bannerUrl}
                        onChange={setBannerUrl}
                      />
                    ) : (
                      <div className="flex items-center gap-3 rounded-xl border border-dashed border-primary/30 bg-primary/5 px-4 py-4">
                        <Lock className="h-5 w-5 text-primary shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">Subscription Required</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            Upload a custom banner image after activating a paid plan.{' '}
                            <Link to="/pricing" className="text-primary underline underline-offset-2">View plans →</Link>
                          </p>
                        </div>
                      </div>
                    )}
                  </Field>
                </div>
              </Section>
            )}

            {/* ── Step 2: Pricing ───────────────────────────────────── */}
            {currentStep === 2 && (
              <Section title="Pricing" subtitle="Set your rates. You can always update these later.">
                <div className="space-y-5">
                  {/* AI suggest */}
                  <div className="flex items-center justify-between rounded-xl bg-primary/5 border border-primary/20 px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">AI Pricing Suggestion</p>
                      <p className="text-xs text-muted-foreground">Get market-rate recommendations for your category.</p>
                    </div>
                    <Button type="button" variant="outline" size="sm"
                      onClick={() => aiGenerate('price')} disabled={aiLoading === 'price' || !title}
                      className="shrink-0 gap-1.5 text-xs">
                      {aiLoading === 'price' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3 text-primary" />}
                      Suggest
                    </Button>
                  </div>

                  {/* Price inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Hourly Rate', icon: <Clock className="h-4 w-4" />, suffix: '/hr',   value: hourlyPrice,  set: setHourlyPrice  },
                      { label: 'Daily Rate',  icon: <CalendarDays className="h-4 w-4" />, suffix: '/day', value: dailyPrice,   set: setDailyPrice   },
                      { label: 'Project Rate',icon: <Layers className="h-4 w-4" />, suffix: 'fixed', value: projectPrice, set: setProjectPrice },
                    ].map(p => (
                      <div key={p.label} className="rounded-xl border border-border p-4 space-y-2 hover:border-primary/30 transition-colors">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          {p.icon}
                          <span className="text-xs font-medium">{p.label}</span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">₹</span>
                          <Input type="number" min="0" placeholder="0"
                            value={p.value} onChange={e => p.set(e.target.value)}
                            className="pl-7" />
                        </div>
                        <p className="text-[10px] text-muted-foreground">{p.suffix}</p>
                      </div>
                    ))}
                  </div>

                  {/* Live preview */}
                  {(hourlyPrice || dailyPrice || projectPrice) && (
                    <div className="rounded-xl bg-card border border-border p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Preview</p>
                      <div className="flex flex-wrap gap-3">
                        {hourlyPrice  && <div className="text-center"><p className="text-xl font-extrabold text-primary">₹{Number(hourlyPrice).toLocaleString()}</p><p className="text-[10px] text-muted-foreground">per hour</p></div>}
                        {dailyPrice   && <div className="text-center"><p className="text-xl font-extrabold text-primary">₹{Number(dailyPrice).toLocaleString()}</p><p className="text-[10px] text-muted-foreground">per day</p></div>}
                        {projectPrice && <div className="text-center"><p className="text-xl font-extrabold text-primary">₹{Number(projectPrice).toLocaleString()}</p><p className="text-[10px] text-muted-foreground">project</p></div>}
                      </div>
                    </div>
                  )}
                </div>
              </Section>
            )}

            {/* ── Step 3: Availability ──────────────────────────────── */}
            {currentStep === 3 && (
              <Section title="Location & Availability" subtitle="Let clients know where and when you're available.">
                <div className="space-y-5">
                  <Field label="Location" hint="City, state or country. Leave blank for fully remote.">
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input className="pl-9" placeholder="e.g. Mumbai, India"
                        value={location} onChange={e => setLocation(e.target.value)} />
                    </div>
                  </Field>

                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Work Mode</Label>
                    <div className="space-y-2.5">
                      <AvailCard
                        icon={<Sparkles className="h-4 w-4" />}
                        label="Available Online"
                        sublabel="Work remotely via video calls, chat and screen share"
                        checked={isOnline} onCheckedChange={setIsOnline}
                      />
                      <AvailCard
                        icon={<MapPin className="h-4 w-4" />}
                        label="Available On-site"
                        sublabel="Can travel to client's location or office"
                        checked={isOffline} onCheckedChange={setIsOffline}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Immediate Availability</Label>
                    <AvailCard
                      icon={<Check className="h-4 w-4" />}
                      label="Available Right Now"
                      sublabel="Show a green pulse dot — clients can hire you immediately"
                      checked={isAvailableNow} onCheckedChange={setIsAvailableNow}
                    />
                  </div>
                </div>
              </Section>
            )}

            {/* ── Step 4: Tags ──────────────────────────────────────── */}
            {currentStep === 4 && (
              <Section title="Tags & Keywords" subtitle="Help clients discover your skill through search and filters.">
                <div className="space-y-5">
                  <Field label="Tags" hint="Type a tag and press Enter or comma. Add up to 15 tags.">
                    <TagInput
                      tags={tags}
                      onChange={t => t.length <= 15 ? setTags(t) : toast.error('Maximum 15 tags')}
                    />
                  </Field>

                  {/* Suggested tags */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-2">Suggested tags based on your category</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        'Remote', 'Freelance', 'Expert', 'Fast Delivery', 'Certified',
                        ...(categories.find(c => c.id === categoryId)?.name
                          ? [categories.find(c => c.id === categoryId)!.name] : []),
                      ].filter(t => !tags.includes(t)).map(t => (
                        <button key={t} type="button"
                          onClick={() => tags.length < 15 ? setTags([...tags, t]) : toast.error('Maximum 15 tags')}
                          className="text-xs rounded-full border border-dashed border-border text-muted-foreground hover:border-primary/40 hover:text-primary px-2.5 py-1 transition-colors">
                          + {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Tag preview */}
                  {tags.length > 0 && (
                    <div className="rounded-xl bg-card border border-border p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Preview on listing</p>
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map(t => (
                          <span key={t} className="text-xs bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 border border-border">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </Section>
            )}

            {/* ── Step 5: Portfolio ─────────────────────────────────── */}
            {currentStep === 5 && (
              <Section title="Portfolio" subtitle="Showcase your best work. Portfolio items significantly increase enquiries.">
                <div className="space-y-4">
                  {portfolio.map((item, i) => (
                    <PortfolioCard
                      key={i}
                      item={item}
                      index={i}
                      total={portfolio.length}
                      onChange={patch => setPortfolio(prev => prev.map((p, idx) => idx === i ? { ...p, ...patch } : p))}
                      onRemove={() => setPortfolio(prev => prev.filter((_, idx) => idx !== i))}
                    />
                  ))}

                  {portfolio.length < 6 && (
                    <Button type="button" variant="outline" className="w-full gap-2 border-dashed"
                      onClick={() => setPortfolio(prev => [...prev, emptyPortfolio()])}>
                      <Plus className="h-4 w-4" /> Add Another Portfolio Item
                    </Button>
                  )}

                  {/* Final CTA summary */}
                  <div className="rounded-xl bg-primary/5 border border-primary/20 p-5 space-y-3 mt-6">
                    <p className="font-semibold text-sm">Ready to publish?</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      {[
                        { label: 'Title',       ok: title.trim().length > 0 },
                        { label: 'Category',    ok: categoryId.length > 0 },
                        { label: 'Description', ok: description.trim().length > 0 },
                        { label: 'Pricing',     ok: !!(hourlyPrice || dailyPrice || projectPrice) },
                        { label: 'Tags',        ok: tags.length > 0 },
                        { label: 'Portfolio',   ok: portfolio.some(p => p.title.trim()) },
                      ].map(item => (
                        <div key={item.label} className={`flex items-center gap-1.5 ${item.ok ? 'text-success' : 'text-muted-foreground'}`}>
                          <div className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 ${item.ok ? 'bg-success/15' : 'bg-muted'}`}>
                            {item.ok
                              ? <Check className="h-2.5 w-2.5" />
                              : <span className="text-[8px] font-bold">–</span>
                            }
                          </div>
                          {item.label}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Section>
            )}

          </motion.div>
        </AnimatePresence>

        {/* ── Navigation footer ───────────────────────────────────────── */}
        <div className={`flex items-center gap-3 mt-8 ${currentStep === 1 ? 'justify-end' : 'justify-between'}`}>
          {currentStep > 1 && (
            <Button type="button" variant="outline" onClick={goPrev} className="gap-1.5">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
          )}

          <div className="flex items-center gap-2">
            {/* Save as draft (always available) */}
            <Button type="button" variant="ghost" size="sm"
              disabled={saving || !title.trim()} onClick={() => handleSave('draft')}
              className="gap-1.5 text-xs text-muted-foreground">
              <Save className="h-3.5 w-3.5" /> Save Draft
            </Button>

            {currentStep < 5 ? (
              <Button type="button" onClick={goNext} disabled={!stepValid[currentStep]} className="gap-1.5">
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" onClick={() => handleSave('pending')} disabled={saving} className="gap-1.5">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Rocket className="h-4 w-4" />}
                Publish Skill
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
