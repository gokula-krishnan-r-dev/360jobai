import PageMeta from '@/components/common/PageMeta';
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import MainLayout from '@/components/layouts/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, X, Briefcase, ShieldAlert, ArrowRight, Timer, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { createFreelanceProject } from '@/lib/api';
import { FREELANCE_CATEGORIES } from '@/types/types';
import { useAuth } from '@/contexts/AuthContext';

export default function PostFreelanceJob() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) setSkills(prev => [...prev, s]);
    setSkillInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !category || !budgetMin || !budgetMax) {
      toast.error('Please fill all required fields');
      return;
    }
    const min = parseInt(budgetMin);
    const max = parseInt(budgetMax);
    if (min > max) { toast.error('Min budget cannot exceed max budget'); return; }

    setSubmitting(true);
    try {
      const { id } = await createFreelanceProject({
        title: title.trim(),
        description: description.trim(),
        category,
        budget_min: min,
        budget_max: max,
        required_skills: skills,
      });
      toast.success('Freelance project posted! Bidding window open (5 min – 1 hr).');
      navigate(`/freelance/${id}`);
    } catch {
      toast.error('Failed to post project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <PageMeta title="Post a Freelance Project | 360JobAI" description="Post your freelance project on 360JobAI and receive competitive bids from skilled freelancers across India." />
      <div className="mx-auto max-w-2xl px-4 md:px-6 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" /> Post a Freelance Project
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Describe your project and receive bids from skilled freelancers
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-warning/30 bg-warning/10 px-3 py-2">
            <Timer className="h-4 w-4 text-warning shrink-0" />
            <p className="text-xs text-warning/80 font-medium">
              Once posted, your project will be live for a <strong>5-minute to 1-hour bidding window</strong>. Freelancers can instant-bid — you'll award the winner.
            </p>
          </div>
        </div>

        {/* Verification gate — only employers can post; only verified employers proceed */}
        {profile?.role !== 'employer' ? (
          <Card className="border border-border">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Only employer accounts can post freelance projects.
            </CardContent>
          </Card>
        ) : !profile?.is_verified ? (
          <Card className="border-2 border-yellow-500/40 bg-yellow-500/5">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-500/10">
                  <ShieldAlert className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-semibold text-warning">Verification Required</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Only verified companies can post freelance projects. Complete the 3-step
                    verification process to get started — it usually takes 1–2 business days.
                  </p>
                  {profile?.verification_status === 'pending' && (
                    <Badge className="mt-2 bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
                      Review in progress
                    </Badge>
                  )}
                  {profile?.verification_status === 'rejected' && (
                    <Badge className="mt-2 bg-destructive/10 text-destructive border-destructive/30">
                      Verification rejected — please resubmit
                    </Badge>
                  )}
                </div>
              </div>
              {profile?.verification_status !== 'pending' && (
                <Link to="/employer/verification">
                  <Button className="gap-1.5">
                    <ArrowRight className="h-4 w-4" />
                    {profile?.verification_status === 'rejected' ? 'Resubmit Verification' : 'Start Verification'}
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (

        <Card className="border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Project Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Project Title <span className="text-destructive">*</span></label>
                <Input
                  placeholder="e.g. Build a responsive e-commerce website"
                  value={title} onChange={e => setTitle(e.target.value)} required maxLength={120}
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Project Description <span className="text-destructive">*</span></label>
                <Textarea
                  placeholder="Describe your project in detail: goals, deliverables, requirements, context…"
                  rows={5} value={description} onChange={e => setDescription(e.target.value)} required
                />
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Category <span className="text-destructive">*</span></label>
                <Select value={category} onValueChange={setCategory} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {FREELANCE_CATEGORIES.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Budget */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Min Budget ($) <span className="text-destructive">*</span></label>
                  <Input type="number" min="1" placeholder="e.g. 500"
                    value={budgetMin} onChange={e => setBudgetMin(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">Max Budget ($) <span className="text-destructive">*</span></label>
                  <Input type="number" min="1" placeholder="e.g. 2000"
                    value={budgetMax} onChange={e => setBudgetMax(e.target.value)} required />
                </div>
              </div>

              {/* Skills */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Required Skills <span className="text-muted-foreground text-xs">(optional)</span></label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. React, Node.js, Figma…"
                    value={skillInput}
                    onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addSkill} className="gap-1 shrink-0">
                    <Plus className="h-4 w-4" /> Add
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {skills.map(s => (
                      <Badge key={s} variant="secondary" className="gap-1 text-xs">
                        {s}
                        <button type="button" onClick={() => setSkills(prev => prev.filter(x => x !== s))}>
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Submit */}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => navigate('/freelance')}>Cancel</Button>
                <Button type="submit" disabled={submitting} className="gap-1.5">
                  {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Posting…</> : <><Plus className="h-4 w-4" /> Post Project</>}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        )} {/* end verified gate */}
      </div>
    </MainLayout>
  );
}
