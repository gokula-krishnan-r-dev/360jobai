import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  User, MapPin, Phone, Briefcase, IndianRupee, X, Plus, Trophy, Camera,
  ImagePlus, Loader2, Zap, ExternalLink, Trash2, Eye,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import {
  updateProfile, getReferralStats,
  getPortfolioItems, upsertPortfolioItem, deletePortfolioItem,
} from '@/lib/api';
import { supabase } from '@/db/supabase';
import type { Profile, PortfolioItem } from '@/types/types';
import { ALL_BADGES, computeEarnedBadgeIds, RARITY_STYLES } from '@/lib/badges';
import { toast } from 'sonner';

const MAX_BYTES = 1_048_576; // 1 MB
const BUCKET = 'company-images';

async function compressImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const MAX_DIM = 1080;
      let { width, height } = img;
      if (width > MAX_DIM || height > MAX_DIM) {
        if (width > height) { height = Math.round(height * MAX_DIM / width); width = MAX_DIM; }
        else { width = Math.round(width * MAX_DIM / height); height = MAX_DIM; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
      let quality = 0.8;
      const tryCompress = () => {
        canvas.toBlob(blob => {
          if (!blob) { reject(new Error('Compression failed')); return; }
          if (blob.size <= MAX_BYTES || quality <= 0.2) {
            resolve(new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), { type: 'image/webp' }));
          } else { quality -= 0.1; tryCompress(); }
        }, 'image/webp', quality);
      };
      tryCompress();
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function uploadImage(
  userId: string,
  file: File,
  slot: 'avatar' | 'banner',
  onProgress: (pct: number) => void
): Promise<string> {
  let toUpload = file;
  if (file.size > MAX_BYTES) {
    onProgress(5);
    toast.info('Image is large — compressing automatically…');
    toUpload = await compressImage(file);
    toast.info(`Compressed to ${(toUpload.size / 1024).toFixed(0)} KB`);
  }
  const ext = toUpload.name.split('.').pop() || 'webp';
  const path = `${userId}/${slot}-${Date.now()}.${ext}`;
  onProgress(40);
  const { error } = await supabase.storage.from(BUCKET).upload(path, toUpload, { upsert: true });
  if (error) throw error;
  onProgress(90);
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  onProgress(100);
  return data.publicUrl;
}

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState<Partial<Profile>>({});
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'general' | 'preferences' | 'freelancer' | 'portfolio' | 'badges'>('general');

  // Freelancer settings
  const [freelancerForm, setFreelancerForm] = useState({ headline: '', hourly_rate: '', availability: 'available' });
  const [savingFreelancer, setSavingFreelancer] = useState(false);

  // Portfolio
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
  const [portfolioLoading, setPortfolioLoading] = useState(false);
  const [portfolioForm, setPortfolioForm] = useState({ title: '', description: '', url: '', image_url: '' });
  const [addingItem, setAddingItem] = useState(false);
  const [showPortfolioForm, setShowPortfolioForm] = useState(false);

  // Image upload state
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [avatarProgress, setAvatarProgress] = useState(0);
  const [bannerProgress, setBannerProgress] = useState(0);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        phone: profile.phone || '',
        bio: profile.bio || '',
        location: profile.location || '',
        skills: profile.skills || [],
        experience_years: profile.experience_years || 0,
        desired_role: profile.desired_role || '',
        desired_salary_min: profile.desired_salary_min || undefined,
        desired_salary_max: profile.desired_salary_max || undefined,
        company_name: profile.company_name || '',
        company_website: profile.company_website || '',
        company_description: profile.company_description || '',
      });
      setFreelancerForm({
        headline: profile.headline || '',
        hourly_rate: profile.hourly_rate ? String(profile.hourly_rate) : '',
        availability: profile.availability || 'available',
      });
      setAvatarUrl(profile.avatar_url);
      setBannerUrl(profile.banner_url ?? null);
      setLoading(false);
      if (profile.role === 'job_seeker' && user) {
        getReferralStats(user.id)
          .then(s => setEarnedBadgeIds(computeEarnedBadgeIds({
            totalClicks: s.totalClicks,
            totalApplications: s.totalApplications,
          })))
          .catch(() => {});
        getPortfolioItems(user.id)
          .then(setPortfolio)
          .catch(() => {});
      }
    }
  }, [profile, user]);

  const handleImageUpload = async (file: File, slot: 'avatar' | 'banner') => {
    if (!user) return;
    const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    if (!ALLOWED.includes(file.type)) { toast.error('Unsupported format. Use JPEG, PNG, WEBP, GIF, or AVIF.'); return; }

    if (slot === 'avatar') { setAvatarUploading(true); setAvatarProgress(0); }
    else { setBannerUploading(true); setBannerProgress(0); }

    try {
      const url = await uploadImage(user.id, file, slot, pct => {
        if (slot === 'avatar') setAvatarProgress(pct);
        else setBannerProgress(pct);
      });
      // Persist to profile immediately
      if (slot === 'avatar') {
        await updateProfile(user.id, { avatar_url: url });
        setAvatarUrl(url);
        toast.success('Profile picture updated!');
      } else {
        await updateProfile(user.id, { banner_url: url });
        setBannerUrl(url);
        toast.success('Banner image updated!');
      }
      await refreshProfile();
    } catch {
      toast.error(`Failed to upload ${slot === 'avatar' ? 'profile picture' : 'banner'}`);
    } finally {
      if (slot === 'avatar') { setAvatarUploading(false); setAvatarProgress(0); }
      else { setBannerUploading(false); setBannerProgress(0); }
    }
  };

  const handleSaveFreelancer = async () => {
    if (!user) return;
    setSavingFreelancer(true);
    try {
      await updateProfile(user.id, {
        headline: freelancerForm.headline || null,
        hourly_rate: freelancerForm.hourly_rate ? parseFloat(freelancerForm.hourly_rate) : null,
        availability: (freelancerForm.availability as Profile['availability']) || 'available',
      });
      await refreshProfile();
      toast.success('Freelancer settings saved!');
    } catch { toast.error('Failed to save freelancer settings'); }
    finally { setSavingFreelancer(false); }
  };

  const handleAddPortfolioItem = async () => {
    if (!user || !portfolioForm.title.trim()) return;
    setAddingItem(true);
    try {
      const newItem: Omit<PortfolioItem, 'created_at'> = {
        id: crypto.randomUUID(),
        user_id: user.id,
        title: portfolioForm.title.trim(),
        description: portfolioForm.description.trim() || null,
        url: portfolioForm.url.trim() || null,
        image_url: portfolioForm.image_url.trim() || null,
      };
      await upsertPortfolioItem(newItem);
      setPortfolio(prev => [{ ...newItem, created_at: new Date().toISOString() }, ...prev]);
      setPortfolioForm({ title: '', description: '', url: '', image_url: '' });
      setShowPortfolioForm(false);
      toast.success('Portfolio item added!');
    } catch { toast.error('Failed to add portfolio item'); }
    finally { setAddingItem(false); }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    setPortfolioLoading(true);
    try {
      await deletePortfolioItem(id);
      setPortfolio(prev => prev.filter(p => p.id !== id));
      toast.success('Portfolio item removed');
    } catch { toast.error('Failed to delete portfolio item'); }
    finally { setPortfolioLoading(false); }
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateProfile(user.id, form);
      await refreshProfile();
      toast.success('Profile updated successfully!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s || (form.skills || []).includes(s)) return;
    setForm(prev => ({ ...prev, skills: [...(prev.skills || []), s] }));
    setSkillInput('');
  };

  const removeSkill = (skill: string) =>
    setForm(prev => ({ ...prev, skills: (prev.skills || []).filter(s => s !== skill) }));

  if (loading) return <DashboardLayout><Skeleton className="h-96 bg-muted rounded-lg" /></DashboardLayout>;

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const isEmployer = profile?.role === 'employer';

  const SIDEBAR_NAV = isEmployer ? [
    { id: 'general', label: 'General Info', icon: User },
  ] : [
    { id: 'general', label: 'General Info', icon: User },
    { id: 'preferences', label: 'Job Preferences', icon: Briefcase },
    { id: 'freelancer', label: 'Freelancer Settings', icon: Zap },
    { id: 'portfolio', label: 'Portfolio', icon: ExternalLink },
    { id: 'badges', label: 'Referral Badges', icon: Trophy },
  ];

  return (
    <DashboardLayout>
      <PageMeta title="My Profile | 360JobAI" description="Manage your 360JobAI profile, skills, work experience, and career preferences." />
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-8 max-w-5xl">
        {/* Left Sidebar Menu */}
        <aside className="w-full md:w-56 lg:w-64 shrink-0 flex flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0 scrollbar-hide whitespace-nowrap md:whitespace-normal">
          <div className="md:hidden flex items-center gap-1 bg-muted p-1 rounded-lg w-fit">
            {SIDEBAR_NAV.map(nav => (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id as any)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors flex items-center gap-2
                  ${activeTab === nav.id ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
              >
                <nav.icon className="h-4 w-4" />
                <span className="hidden sm:inline">{nav.label}</span>
              </button>
            ))}
          </div>
          <div className="hidden md:flex flex-col gap-1 w-full">
            <h2 className="text-lg font-semibold mb-4 px-2">Settings</h2>
            {SIDEBAR_NAV.map(nav => (
              <button
                key={nav.id}
                onClick={() => setActiveTab(nav.id as any)}
                className={`w-full text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-3
                  ${activeTab === nav.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
              >
                <nav.icon className="h-4 w-4" />
                {nav.label}
              </button>
            ))}
            {user && (
              <div className="mt-4 px-2">
                <Link to={`/freelancer/${user.id}`} target="_blank" className="w-full">
                  <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                    <Eye className="h-4 w-4" /> View Public Profile
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0 space-y-6 max-w-2xl">
          <div className="md:hidden flex items-center justify-between mb-2">
            <div>
              <h1 className="text-xl font-bold">My Profile</h1>
            </div>
            {user && (
              <Link to={`/freelancer/${user.id}`} target="_blank">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Eye className="h-3.5 w-3.5" /> View
                </Button>
              </Link>
            )}
          </div>

          {/* ── GENERAL TAB ── */}
          {(activeTab === 'general' || isEmployer) && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Profile picture + banner card */}
              <Card className="border border-border overflow-hidden">
          {/* Banner */}
          <div className="relative h-28 md:h-36 bg-gradient-to-br from-primary/20 via-primary/10 to-accent/10">
            {bannerUrl && (
              <img src={bannerUrl} alt="Company banner" className="absolute inset-0 w-full h-full object-cover" />
            )}
            {/* Banner upload overlay */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/40">
              <button
                type="button"
                className="flex items-center gap-1.5 text-white text-xs font-medium bg-black/50 px-3 py-1.5 rounded-full hover:bg-black/70 transition-colors"
                onClick={() => bannerInputRef.current?.click()}
                disabled={bannerUploading}
              >
                {bannerUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5" />}
                {bannerUploading ? 'Uploading…' : isEmployer ? 'Change Banner' : 'Change Cover'}
              </button>
            </div>
            <input
              ref={bannerInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              className="hidden"
              onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, 'banner'); e.target.value = ''; }}
            />
            {bannerUploading && (
              <div className="absolute bottom-0 left-0 right-0">
                <Progress value={bannerProgress} className="h-1 rounded-none" />
              </div>
            )}
          </div>

          <CardContent className="p-5">
            <div className="flex items-end gap-4 -mt-10 mb-3">
              {/* Avatar */}
              <div className="relative shrink-0">
                <Avatar className="h-16 w-16 ring-4 ring-background shadow-md">
                  <AvatarImage src={avatarUrl ?? ''} />
                  <AvatarFallback className="text-lg bg-primary text-primary-foreground">{initials}</AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow hover:bg-primary/90 transition-colors"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={avatarUploading}
                >
                  {avatarUploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
                </button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, 'avatar'); e.target.value = ''; }}
                />
              </div>
              <div className="min-w-0 pb-1">
                <p className="font-semibold truncate">{profile?.full_name || 'Your Name'}</p>
                <p className="text-sm text-muted-foreground truncate">{profile?.email}</p>
              </div>
            </div>

            {avatarUploading && (
              <div className="mb-2">
                <p className="text-xs text-muted-foreground mb-1">Uploading profile picture… {avatarProgress}%</p>
                <Progress value={avatarProgress} className="h-1.5" />
              </div>
            )}

            <Badge variant="secondary" className="capitalize text-xs">{profile?.role?.replace('_', ' ')}</Badge>
            <p className="text-xs text-muted-foreground mt-2">
              Click the <Camera className="inline h-3 w-3" /> button to change profile picture · Hover the banner to change it
            </p>
          </CardContent>
        </Card>
        
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={saving} className="w-full md:w-auto">
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </div>
    )}

        {/* ── PREFERENCES TAB ── */}
        {activeTab === 'preferences' && !isEmployer && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {profile?.role === 'job_seeker' && (
              <Card className="border border-border">
                <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><Briefcase className="h-4 w-4" />Job Preferences</CardTitle></CardHeader>
                <CardContent className="p-5 pt-0 space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <Label className="text-sm font-normal mb-1.5 block">Desired Role</Label>
                      <Input value={form.desired_role || ''} onChange={e => setForm({ ...form, desired_role: e.target.value })} placeholder="e.g. Software Engineer" className="h-9" />
                    </div>
                    <div>
                      <Label className="text-sm font-normal mb-1.5 block">Years of Experience</Label>
                      <Input type="number" min={0} max={50} value={form.experience_years || 0}
                        onChange={e => setForm({ ...form, experience_years: parseInt(e.target.value) || 0 })} className="h-9" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-normal mb-1.5 block">Min Salary ($)</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <Input type="number" value={form.desired_salary_min || ''} onChange={e => setForm({ ...form, desired_salary_min: parseInt(e.target.value) || undefined })} placeholder="60000" className="pl-7 h-9" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-normal mb-1.5 block">Max Salary ($)</Label>
                      <div className="relative">
                        <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <Input type="number" value={form.desired_salary_max || ''} onChange={e => setForm({ ...form, desired_salary_max: parseInt(e.target.value) || undefined })} placeholder="120000" className="pl-7 h-9" />
                      </div>
                    </div>
                  </div>
                  {/* Skills */}
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Skills</Label>
                    <div className="flex gap-2 mb-2">
                      <Input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                        placeholder="Add a skill (press Enter)" className="flex-1 h-9" />
                      <Button type="button" variant="outline" size="sm" onClick={addSkill} className="h-9 px-3"><Plus className="h-4 w-4" /></Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(form.skills || []).map(skill => (
                        <Badge key={skill} variant="secondary" className="gap-1 pl-2 pr-1">
                          {skill}
                          <button onClick={() => removeSkill(skill)} className="ml-0.5 rounded hover:bg-muted-foreground/20 p-0.5"><X className="h-3 w-3" /></button>
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Apply Defaults — seekers only */}
            {profile?.role === 'job_seeker' && (
              <Card className="border border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Zap className="h-4 w-4 text-primary" /> Quick Apply Defaults
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 pt-0 space-y-4">
                  <p className="text-xs text-muted-foreground">
                    Save these once and apply to any job in one tap — no re-typing required.
                  </p>
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Default Resume URL</Label>
                    <Input
                      value={(form as { default_resume_url?: string }).default_resume_url || ''}
                      onChange={e => setForm(prev => ({ ...prev, default_resume_url: e.target.value }))}
                      placeholder="https://drive.google.com/…/resume.pdf"
                      className="h-9"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Public Google Drive, Dropbox, or any direct PDF link.</p>
                  </div>
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Expected Salary (₹ / year)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        type="number"
                        value={(form as { quick_apply_expected_salary?: number }).quick_apply_expected_salary || ''}
                        onChange={e => setForm(prev => ({ ...prev, quick_apply_expected_salary: parseInt(e.target.value) || undefined }))}
                        placeholder="1200000"
                        className="pl-7 h-9"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Button onClick={handleSave} disabled={saving} className="w-full md:w-auto">
              {saving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        )}

        {/* ── FREELANCER TAB ── */}
        {activeTab === 'freelancer' && !isEmployer && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Freelancer settings */}
            <Card className="border border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" /> Freelancer Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 pt-0 space-y-4">
                <div>
                  <Label className="text-sm font-normal mb-1.5 block">Professional Headline</Label>
                  <Input
                    value={freelancerForm.headline}
                    onChange={e => setFreelancerForm(f => ({ ...f, headline: e.target.value }))}
                    placeholder="e.g. Full-Stack Developer · React · Node.js"
                    className="h-9"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Shown below your name on your public profile</p>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Hourly Rate (USD)</Label>
                    <div className="relative">
                      <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        type="number" min={0}
                        value={freelancerForm.hourly_rate}
                        onChange={e => setFreelancerForm(f => ({ ...f, hourly_rate: e.target.value }))}
                        placeholder="50"
                        className="pl-7 h-9"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-normal mb-1.5 block">Availability</Label>
                    <Select
                      value={freelancerForm.availability}
                      onValueChange={v => setFreelancerForm(f => ({ ...f, availability: v }))}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Available for Work</SelectItem>
                        <SelectItem value="open_to_work">Open to Opportunities</SelectItem>
                        <SelectItem value="busy">Currently Busy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button onClick={handleSaveFreelancer} disabled={savingFreelancer} size="sm">
                  {savingFreelancer ? 'Saving…' : 'Save Freelancer Settings'}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── PORTFOLIO TAB ── */}
        {activeTab === 'portfolio' && !isEmployer && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Portfolio */}
            <Card className="border border-border">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <ExternalLink className="h-4 w-4 text-primary" /> Portfolio
                    <Badge variant="secondary" className="text-xs">{portfolio.length}</Badge>
                  </CardTitle>
                  <Button
                    size="sm" variant="outline"
                    className="h-7 text-xs gap-1"
                    onClick={() => setShowPortfolioForm(v => !v)}
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Item
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-5 pt-0 space-y-4">
                {/* Add form */}
                {showPortfolioForm && (
                  <div className="border border-border rounded-lg p-4 space-y-3 bg-muted/30">
                    <p className="text-sm font-medium">New Portfolio Item</p>
                    <div>
                      <Label className="text-xs mb-1 block">Title <span className="text-destructive">*</span></Label>
                      <Input
                        value={portfolioForm.title}
                        onChange={e => setPortfolioForm(f => ({ ...f, title: e.target.value }))}
                        placeholder="Project or work title"
                        className="h-8 text-sm"
                      />
                    </div>
                    <div>
                      <Label className="text-xs mb-1 block">Description</Label>
                      <Textarea
                        value={portfolioForm.description}
                        onChange={e => setPortfolioForm(f => ({ ...f, description: e.target.value }))}
                        placeholder="Brief description of this work…"
                        className="min-h-[70px] text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div>
                        <Label className="text-xs mb-1 block">Project URL</Label>
                        <Input
                          value={portfolioForm.url}
                          onChange={e => setPortfolioForm(f => ({ ...f, url: e.target.value }))}
                          placeholder="https://…"
                          className="h-8 text-sm"
                        />
                      </div>
                      <div>
                        <Label className="text-xs mb-1 block">Preview Image URL</Label>
                        <Input
                          value={portfolioForm.image_url}
                          onChange={e => setPortfolioForm(f => ({ ...f, image_url: e.target.value }))}
                          placeholder="https://…/screenshot.png"
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleAddPortfolioItem} disabled={addingItem || !portfolioForm.title.trim()} className="h-8 text-xs">
                        {addingItem ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Add Item'}
                      </Button>
                      <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => { setShowPortfolioForm(false); setPortfolioForm({ title: '', description: '', url: '', image_url: '' }); }}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {/* Portfolio list */}
                {portfolio.length === 0 && !showPortfolioForm ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <ExternalLink className="h-8 w-8 mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No portfolio items yet</p>
                    <p className="text-xs mt-1">Add projects to showcase your work on your public profile</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {portfolio.map(item => (
                      <div key={item.id} className="flex items-start gap-3 border border-border rounded-lg p-3 group hover:border-primary/30 transition-colors">
                        {item.image_url && (
                          <div className="h-12 w-16 shrink-0 rounded overflow-hidden bg-muted">
                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          {item.description && <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{item.description}</p>}
                          {item.url && (
                            <a href={item.url} target="_blank" rel="noopener noreferrer"
                              className="text-xs text-primary hover:underline flex items-center gap-1 mt-0.5">
                              <ExternalLink className="h-3 w-3" />{item.url.replace(/^https?:\/\//, '').slice(0, 40)}
                            </a>
                          )}
                        </div>
                        <button
                          onClick={() => handleDeletePortfolioItem(item.id)}
                          disabled={portfolioLoading}
                          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive p-1 rounded"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Separator />
                <p className="text-xs text-muted-foreground">
                  Portfolio items appear on your{' '}
                  {user && <Link to={`/freelancer/${user.id}`} className="text-primary hover:underline">public freelancer profile</Link>}.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ── BADGES TAB ── */}
        {activeTab === 'badges' && !isEmployer && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Referral Badges — seekers only */}
            {profile?.role === 'job_seeker' && (
              <Card className="border border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-primary" /> Referral Badges
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 pt-0">
                  {earnedBadgeIds.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {ALL_BADGES.filter(b => earnedBadgeIds.includes(b.id)).map(b => {
                        const style = RARITY_STYLES[b.rarity];
                        return (
                          <Tooltip key={b.id}>
                            <TooltipTrigger asChild>
                              <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-medium cursor-default
                                ${style.border} ${style.bg} ${style.glow}`}>
                                <span>{b.emoji}</span>
                                <span>{b.label}</span>
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="text-xs max-w-[160px] text-center">
                              <p className="font-semibold">{b.label}</p>
                              <p className="text-muted-foreground">{b.description}</p>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">You haven't earned any badges yet.</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-4">
                    {earnedBadgeIds.length} of {ALL_BADGES.length} referral badges earned
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
        </div>
      </div>
    </DashboardLayout>
  );
}
