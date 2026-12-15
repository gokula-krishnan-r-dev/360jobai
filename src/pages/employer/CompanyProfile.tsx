import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { Building2, Save, Eye, Globe, MapPin, Users, Calendar, Image, Plus, X, BriefcaseBusiness } from 'lucide-react';

interface CompanyProfileForm {
  slug: string;
  tagline: string;
  description: string;
  culture_highlights: string;
  perks: string[];
  industry: string;
  website: string;
  location: string;
  employee_count: string;
  founded_year: string;
  logo_url: string;
  banner_url: string;
}

const EMPTY_FORM: CompanyProfileForm = {
  slug: '', tagline: '', description: '', culture_highlights: '',
  perks: [], industry: '', website: '', location: '',
  employee_count: '', founded_year: '', logo_url: '', banner_url: '',
};

const INDUSTRIES = [
  'Technology', 'Finance', 'Healthcare', 'Education', 'E-commerce',
  'Media', 'Consulting', 'Manufacturing', 'Real Estate', 'Other',
];

export default function EmployerCompanyProfile() {
  const { user, profile } = useAuth();
  const [form, setForm] = useState<CompanyProfileForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [newPerk, setNewPerk] = useState('');

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    (async () => {
      const { data } = await supabase
        .from('company_profiles')
        .select('*')
        .eq('employer_id', user.id)
        .single();

      if (!ignore) {
        if (data) {
          setProfileId(data.id);
          setForm({
            slug: data.slug ?? '',
            tagline: data.tagline ?? '',
            description: data.description ?? '',
            culture_highlights: data.culture_highlights ?? '',
            perks: data.perks ?? [],
            industry: data.industry ?? '',
            website: data.website ?? '',
            location: data.location ?? '',
            employee_count: data.employee_count ? String(data.employee_count) : '',
            founded_year: data.founded_year ? String(data.founded_year) : '',
            logo_url: data.logo_url ?? '',
            banner_url: data.banner_url ?? '',
          });
        } else {
          // Auto-generate slug from company name
          const slug = (profile?.company_name ?? 'company')
            .toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
          setForm(f => ({ ...f, slug }));
        }
        setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [user, profile]);

  const set = (field: keyof CompanyProfileForm, value: string | string[]) =>
    setForm(f => ({ ...f, [field]: value }));

  const addPerk = () => {
    if (!newPerk.trim()) return;
    set('perks', [...form.perks, newPerk.trim()]);
    setNewPerk('');
  };

  const removePerk = (i: number) => set('perks', form.perks.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    if (!user || !form.slug.trim()) { toast.error('Slug is required'); return; }
    setSaving(true);
    const payload = {
      employer_id: user.id,
      slug: form.slug.trim(),
      tagline: form.tagline || null,
      description: form.description || null,
      culture_highlights: form.culture_highlights || null,
      perks: form.perks.length ? form.perks : null,
      industry: form.industry || null,
      website: form.website || null,
      location: form.location || null,
      employee_count: form.employee_count ? parseInt(form.employee_count) : null,
      founded_year: form.founded_year ? parseInt(form.founded_year) : null,
      logo_url: form.logo_url || null,
      banner_url: form.banner_url || null,
      updated_at: new Date().toISOString(),
    };

    if (profileId) {
      const { error } = await supabase.from('company_profiles').update(payload).eq('id', profileId);
      if (error) { toast.error('Failed to save: ' + error.message); setSaving(false); return; }
    } else {
      const { data, error } = await supabase.from('company_profiles').insert(payload).select().single();
      if (error) { toast.error('Failed to create: ' + error.message); setSaving(false); return; }
      setProfileId(data.id);
    }
    setSaving(false);
    toast.success('Company profile saved!');
  };

  if (loading) return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <PageMeta title="Company Profile | 360JobAI" description="Set up and manage your company profile to attract top talent on 360JobAI." />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" /> Company Profile
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Build your public company page to attract top talent.
          </p>
        </div>
        <div className="flex gap-2 shrink-0">
          {profileId && (
            <Button variant="outline" size="sm" asChild className="gap-1.5">
              <a href={`/companies/${form.slug}`} target="_blank" rel="noreferrer">
                <Eye className="h-3.5 w-3.5" /> Preview
              </a>
            </Button>
          )}
          <Button size="sm" onClick={handleSave} disabled={saving} className="gap-1.5">
            <Save className="h-3.5 w-3.5" />{saving ? 'Saving…' : 'Save Profile'}
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-muted/50 p-4 rounded-lg border border-border">
        <div>
          <p className="font-medium text-sm">Looking for your uploaded jobs?</p>
          <p className="text-xs text-muted-foreground">Manage your job postings from the 'Posted Jobs' tab.</p>
        </div>
        <Button size="sm" variant="outline" asChild>
          <Link to="/employer/jobs"><BriefcaseBusiness className="h-4 w-4 mr-1.5" /> View Uploaded Jobs</Link>
        </Button>
      </div>

      {/* Branding */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><Image className="h-4 w-4 text-primary" /> Branding</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Logo URL</Label>
              <Input placeholder="https://…/logo.png" value={form.logo_url} onChange={e => set('logo_url', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Banner URL</Label>
              <Input placeholder="https://…/banner.jpg" value={form.banner_url} onChange={e => set('banner_url', e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic info */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Profile Slug * <span className="text-xs text-muted-foreground">(used in URL: /companies/<strong>{form.slug || 'your-company'}</strong>)</span></Label>
            <Input
              placeholder="your-company-name"
              value={form.slug}
              onChange={e => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tagline</Label>
            <Input placeholder="Building the future of work" value={form.tagline} onChange={e => set('tagline', e.target.value)} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Industry</Label>
              <select
                value={form.industry}
                onChange={e => set('industry', e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="">Select industry</option>
                {INDUSTRIES.map(ind => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Website</Label>
              <Input placeholder="https://yourcompany.com" value={form.website} onChange={e => set('website', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Location</Label>
              <Input placeholder="Bangalore, India" value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Employee Count</Label>
              <Input type="number" placeholder="500" value={form.employee_count} onChange={e => set('employee_count', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Founded Year</Label>
              <Input type="number" placeholder="2010" value={form.founded_year} onChange={e => set('founded_year', e.target.value)} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm">About & Culture</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label>Company Description</Label>
            <Textarea
              placeholder="Tell candidates what your company does, your mission, and why people love working here."
              value={form.description}
              onChange={e => set('description', e.target.value)}
              rows={4}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Culture & Values</Label>
            <Textarea
              placeholder="Describe your company culture, values, and work environment."
              value={form.culture_highlights}
              onChange={e => set('culture_highlights', e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Perks */}
      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm">Perks & Benefits</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="e.g. Health insurance, Remote work, Stock options"
              value={newPerk}
              onChange={e => setNewPerk(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addPerk(); } }}
            />
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline" size="icon" onClick={addPerk} className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Add perk</TooltipContent>
            </Tooltip>
          </div>
          {form.perks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.perks.map((perk, i) => (
                <div key={i} className="flex items-center gap-1 rounded-full bg-muted border border-border px-3 py-1 text-xs">
                  {perk}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button onClick={() => removePerk(i)} className="ml-1 text-muted-foreground hover:text-foreground">
                        <X className="h-3 w-3" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>Remove perk</TooltipContent>
                  </Tooltip>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="gap-1.5">
          <Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save Company Profile'}
        </Button>
      </div>
    </div>
  );
}
