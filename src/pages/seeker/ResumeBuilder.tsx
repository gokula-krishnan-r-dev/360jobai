import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { FileText, Plus, Trash2, X, Sparkles, Loader2, Check } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { getMyResume, upsertResume, updateProfile } from '@/lib/api';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { sendStreamRequest } from '@/lib/sse';
import type { Resume, WorkExperience, Education, Certification } from '@/types/types';
import { toast } from 'sonner';
import ResumeAnalysisPanel from '@/components/ResumeAnalysisPanel';
import AiTipsPanel from '@/components/AiTipsPanel';

export default function ResumeBuilderPage() {
  const { user, profile } = useAuth();
  const [resume, setResume] = useState<Partial<Resume>>({
    title: 'My Resume', summary: '', work_experience: [], education: [], skills: [], certifications: [],
  });
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [generatingFor, setGeneratingFor] = useState<Record<string, boolean>>({});
  const [aiTone, setAiTone] = useState(profile?.ai_tone || 'Professional');
  const [toneSaved, setToneSaved] = useState(false);

  useEffect(() => {
    if (profile?.ai_tone && profile.ai_tone !== aiTone) {
      setAiTone(profile.ai_tone);
    }
  }, [profile?.ai_tone]);

  const handleToneChange = async (val: string) => {
    setAiTone(val);
    if (user) {
      try {
        await updateProfile(user.id, { ai_tone: val });
        toast.success(`AI Tone saved: ${val}`);
        setToneSaved(true);
        setTimeout(() => setToneSaved(false), 2000);
      } catch {
        toast.error('Failed to save tone preference');
      }
    }
  };

  useEffect(() => {
    if (!user) return;
    getMyResume(user.id).then(r => {
      if (r) setResume(r);
      else setResume(prev => ({
        ...prev,
        summary: `${profile?.bio || ''}`,
        skills: profile?.skills || [],
      }));
    }).finally(() => setLoading(false));
  }, [user, profile]);

  const save = async () => {
    setSaving(true);
    try {
      await upsertResume({ ...resume, user_id: user?.id });
      if (!resume.id) {
        const r = await import('@/lib/api').then(m => m.getMyResume(user!.id));
        if (r) setResume(r);
      }
      toast.success('Resume saved!');
    } catch { toast.error('Failed to save resume'); }
    finally { setSaving(false); }
  };
  const generateAISummary = async () => {
    if (!resume.work_experience?.length && !resume.skills?.length) {
      toast.error('Please add some work experience or skills first so AI can write a good summary.');
      return;
    }

    setGeneratingFor(prev => ({ ...prev, summary: true }));
    setResume(prev => ({ ...prev, summary: '' }));
    
    let currentText = '';
    const prompt = `Write a ${aiTone.toLowerCase()} resume summary (3-4 sentences max) based on the following background. Focus on key strengths and achievements.
Skills: ${(resume.skills || []).join(', ')}
Experience: ${(resume.work_experience || []).map(w => `${w.title} at ${w.company}`).join('; ')}

Do not use introductory phrases, just output the summary paragraph directly in a ${aiTone.toLowerCase()} tone.`;

    try {
      await sendStreamRequest({
        functionName: 'large-language-model',
        requestBody: {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        },
        onData: (data) => {
          try {
            const parsed = JSON.parse(data);
            const chunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            if (chunk) {
              currentText += chunk;
              setResume(prev => ({ ...prev, summary: currentText }));
            }
          } catch { /* ignore */ }
        },
        onComplete: () => setGeneratingFor(prev => ({ ...prev, summary: false })),
        onError: (err) => {
          toast.error('AI enhancement failed: ' + err.message);
          setGeneratingFor(prev => ({ ...prev, summary: false }));
        }
      });
    } catch (err: any) {
      toast.error('AI enhancement failed: ' + err.message);
      setGeneratingFor(prev => ({ ...prev, summary: false }));
    }
  };

  const addWork = () => {
    const entry: WorkExperience = { id: crypto.randomUUID(), company: '', title: '', start_date: '', end_date: null, current: false, description: '' };
    setResume(prev => ({ ...prev, work_experience: [...(prev.work_experience || []), entry] }));
  };

  const updateWork = (id: string, field: keyof WorkExperience, value: string | boolean | null) =>
    setResume(prev => ({ ...prev, work_experience: (prev.work_experience || []).map(w => w.id === id ? { ...w, [field]: value } : w) }));

  const generateAIBullets = async (id: string) => {
    const work = resume.work_experience?.find(w => w.id === id);
    if (!work || (!work.title && !work.description)) {
      toast.error('Please enter at least a Job Title to generate AI bullet points.');
      return;
    }

    setGeneratingFor(prev => ({ ...prev, [id]: true }));
    updateWork(id, 'description', ''); // Clear existing description
    
    let currentText = '';
    const prompt = `Rewrite the following work experience into 3-4 ${aiTone.toLowerCase()}, ATS-optimized bullet points. Use strong action verbs.
Role: ${work.title} at ${work.company}
Original notes: ${work.description || 'General responsibilities for this role'}

Format as clean bullet points starting with "- ". Do not include introductory text. Ensure the tone is ${aiTone.toLowerCase()}.`;

    try {
      await sendStreamRequest({
        functionName: 'large-language-model',
        requestBody: {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
        },
        onData: (data) => {
          try {
            const parsed = JSON.parse(data);
            const chunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            if (chunk) {
              currentText += chunk;
              updateWork(id, 'description', currentText);
            }
          } catch { /* ignore partial json chunk errors */ }
        },
        onComplete: () => {
          setGeneratingFor(prev => ({ ...prev, [id]: false }));
        },
        onError: (err) => {

          toast.error('AI enhancement failed: ' + err.message);
          setGeneratingFor(prev => ({ ...prev, [id]: false }));
        }
      });
    } catch (err: any) {
      toast.error('AI enhancement failed: ' + err.message);
      setGeneratingFor(prev => ({ ...prev, [id]: false }));
    }
  };

  const removeWork = (id: string) =>
    setResume(prev => ({ ...prev, work_experience: (prev.work_experience || []).filter(w => w.id !== id) }));

  const addEdu = () => {
    const entry: Education = { id: crypto.randomUUID(), institution: '', degree: '', field: '', start_date: '', end_date: null };
    setResume(prev => ({ ...prev, education: [...(prev.education || []), entry] }));
  };

  const updateEdu = (id: string, field: keyof Education, value: string | null) =>
    setResume(prev => ({ ...prev, education: (prev.education || []).map(e => e.id === id ? { ...e, [field]: value } : e) }));

  const removeEdu = (id: string) =>
    setResume(prev => ({ ...prev, education: (prev.education || []).filter(e => e.id !== id) }));

  const addCert = () => {
    const entry: Certification = { id: crypto.randomUUID(), name: '', issuer: '', date: '' };
    setResume(prev => ({ ...prev, certifications: [...(prev.certifications || []), entry] }));
  };

  const updateCert = (id: string, field: keyof Certification, value: string) =>
    setResume(prev => ({ ...prev, certifications: (prev.certifications || []).map(c => c.id === id ? { ...c, [field]: value } : c) }));

  const removeCert = (id: string) =>
    setResume(prev => ({ ...prev, certifications: (prev.certifications || []).filter(c => c.id !== id) }));

  const addSkill = () => {
    const s = skillInput.trim();
    if (!s || (resume.skills || []).includes(s)) return;
    setResume(prev => ({ ...prev, skills: [...(prev.skills || []), s] }));
    setSkillInput('');
  };

  const removeSkill = (s: string) =>
    setResume(prev => ({ ...prev, skills: (prev.skills || []).filter(sk => sk !== s) }));

  if (loading) return <DashboardLayout><Skeleton className="h-96 bg-muted rounded-lg" /></DashboardLayout>;

  return (
    <DashboardLayout>
      <PageMeta title="AI Resume Builder | 360JobAI" description="Build a professional resume with 360JobAI's AI-powered resume builder. Stand out to top employers in India." />
      {/* Two-column layout: form (left) + AI tips panel (right, sticky) */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* ── Left: resume form ── */}
        <div className="flex-1 min-w-0 space-y-6 max-w-3xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2"><FileText className="h-5 w-5 text-primary" />Resume Builder</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Build a professional resume to attach to your applications</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {toneSaved && (
              <span className="text-xs text-green-500 font-medium flex items-center gap-1 animate-in fade-in slide-in-from-right-2 duration-300">
                <Check className="h-3.5 w-3.5" /> Saved!
              </span>
            )}
            <Select value={aiTone} onValueChange={handleToneChange}>
              <SelectTrigger className="w-[140px] h-9 text-sm">
                <SelectValue placeholder="AI Tone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Professional">Professional</SelectItem>
                <SelectItem value="Confident">Confident</SelectItem>
                <SelectItem value="Humble">Humble</SelectItem>
                <SelectItem value="Executive">Executive</SelectItem>
                <SelectItem value="Technical">Technical</SelectItem>
                <SelectItem value="Creative">Creative</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Resume'}</Button>
          </div>
        </div>

        {/* Title */}
        <Card className="border border-border">
          <CardContent className="p-5">
            <Label className="text-sm font-normal mb-1.5 block">Resume Title</Label>
            <Input value={resume.title || ''} onChange={e => setResume({ ...resume, title: e.target.value })} placeholder="e.g. Senior Software Engineer Resume" className="h-9" />
          </CardContent>
        </Card>

        {/* Summary */}
        <Card className="border border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Professional Summary</CardTitle>
            <Button 
              type="button" 
              variant="ghost" 
              size="sm" 
              className="h-7 px-2 text-xs text-primary hover:text-primary/80 hover:bg-primary/10 gap-1"
              onClick={generateAISummary}
              disabled={generatingFor.summary}
            >
              {generatingFor.summary ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
              {generatingFor.summary ? 'Generating...' : 'AI Enhance'}
            </Button>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <Textarea value={resume.summary || ''} onChange={e => setResume({ ...resume, summary: e.target.value })}
              placeholder="A brief summary of your professional background and career goals... (or click AI Enhance)" className="min-h-[100px]" />
          </CardContent>
        </Card>

        {/* Skills */}
        <Card className="border border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm">Skills</CardTitle></CardHeader>
          <CardContent className="p-5 pt-0 space-y-3">
            <div className="flex gap-2">
              <Input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                placeholder="Add a skill and press Enter" className="flex-1 h-9" />
              <Button type="button" variant="outline" size="sm" onClick={addSkill} className="h-9 px-3 shrink-0"><Plus className="h-4 w-4" /></Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(resume.skills || []).map(s => (
                <Badge key={s} variant="secondary" className="gap-1 pl-2 pr-1">
                  {s}<button onClick={() => removeSkill(s)} className="ml-0.5 p-0.5 rounded hover:bg-muted-foreground/20"><X className="h-3 w-3" /></button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Work Experience */}
        <Card className="border border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Work Experience</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addWork} className="h-7 text-xs gap-1"><Plus className="h-3.5 w-3.5" />Add</Button>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            {(resume.work_experience || []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No work experience added yet.</p>
            )}
            {(resume.work_experience || []).map((work, idx) => (
              <div key={work.id} className="space-y-3 p-4 rounded-md border border-border bg-muted/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Experience {idx + 1}</span>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removeWork(work.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div><Label className="text-xs mb-1 block">Job Title</Label><Input value={work.title} onChange={e => updateWork(work.id, 'title', e.target.value)} placeholder="Software Engineer" className="h-8 text-sm" /></div>
                  <div><Label className="text-xs mb-1 block">Company</Label><Input value={work.company} onChange={e => updateWork(work.id, 'company', e.target.value)} placeholder="Company Name" className="h-8 text-sm" /></div>
                  <div><Label className="text-xs mb-1 block">Start Date</Label><Input type="month" value={work.start_date} onChange={e => updateWork(work.id, 'start_date', e.target.value)} className="h-8 text-sm" /></div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <Label className="text-xs">End Date</Label>
                      <div className="flex items-center gap-1.5">
                        <Switch checked={work.current} onCheckedChange={v => updateWork(work.id, 'current', v)} id={`current-${work.id}`} />
                        <Label htmlFor={`current-${work.id}`} className="text-xs cursor-pointer">Current</Label>
                      </div>
                    </div>
                    <Input type="month" value={work.end_date || ''} disabled={work.current} onChange={e => updateWork(work.id, 'end_date', e.target.value || null)} className="h-8 text-sm" />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <Label className="text-xs block">Description</Label>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="h-6 px-2 text-[10px] text-primary hover:text-primary/80 hover:bg-primary/10 gap-1"
                      onClick={() => generateAIBullets(work.id)}
                      disabled={generatingFor[work.id]}
                    >
                      {generatingFor[work.id] ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                      {generatingFor[work.id] ? 'Generating...' : 'AI Enhance'}
                    </Button>
                  </div>
                  <Textarea value={work.description} onChange={e => updateWork(work.id, 'description', e.target.value)} placeholder="Describe your responsibilities and achievements... (or click AI Enhance)" className="min-h-[80px] text-sm" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Education */}
        <Card className="border border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Education</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addEdu} className="h-7 text-xs gap-1"><Plus className="h-3.5 w-3.5" />Add</Button>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-4">
            {(resume.education || []).length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">No education added yet.</p>
            )}
            {(resume.education || []).map((edu, idx) => (
              <div key={edu.id} className="space-y-3 p-4 rounded-md border border-border bg-muted/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">Education {idx + 1}</span>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removeEdu(edu.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div><Label className="text-xs mb-1 block">Institution</Label><Input value={edu.institution} onChange={e => updateEdu(edu.id, 'institution', e.target.value)} placeholder="University Name" className="h-8 text-sm" /></div>
                  <div><Label className="text-xs mb-1 block">Degree</Label><Input value={edu.degree} onChange={e => updateEdu(edu.id, 'degree', e.target.value)} placeholder="Bachelor's, Master's..." className="h-8 text-sm" /></div>
                  <div><Label className="text-xs mb-1 block">Field of Study</Label><Input value={edu.field} onChange={e => updateEdu(edu.id, 'field', e.target.value)} placeholder="Computer Science" className="h-8 text-sm" /></div>
                  <div className="grid grid-cols-2 gap-2">
                    <div><Label className="text-xs mb-1 block">Start</Label><Input type="month" value={edu.start_date} onChange={e => updateEdu(edu.id, 'start_date', e.target.value)} className="h-8 text-sm" /></div>
                    <div><Label className="text-xs mb-1 block">End</Label><Input type="month" value={edu.end_date || ''} onChange={e => updateEdu(edu.id, 'end_date', e.target.value || null)} className="h-8 text-sm" /></div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Certifications */}
        <Card className="border border-border">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm">Certifications</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={addCert} className="h-7 text-xs gap-1"><Plus className="h-3.5 w-3.5" />Add</Button>
          </CardHeader>
          <CardContent className="p-5 pt-0 space-y-3">
            {(resume.certifications || []).length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No certifications added yet.</p>}
            {(resume.certifications || []).map((cert, idx) => (
              <div key={cert.id} className="grid grid-cols-1 gap-3 md:grid-cols-3 p-3 rounded-md border border-border bg-muted/20 relative">
                <Button variant="ghost" size="sm" className="absolute top-2 right-2 h-6 w-6 p-0 text-destructive" onClick={() => removeCert(cert.id)}><Trash2 className="h-3 w-3" /></Button>
                <div><Label className="text-xs mb-1 block">Cert Name</Label><Input value={cert.name} onChange={e => updateCert(cert.id, 'name', e.target.value)} placeholder="AWS Certified" className="h-8 text-sm" /></div>
                <div><Label className="text-xs mb-1 block">Issuer</Label><Input value={cert.issuer} onChange={e => updateCert(cert.id, 'issuer', e.target.value)} placeholder="Amazon" className="h-8 text-sm" /></div>
                <div><Label className="text-xs mb-1 block">Date</Label><Input type="month" value={cert.date} onChange={e => updateCert(cert.id, 'date', e.target.value)} className="h-8 text-sm" /></div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Button onClick={save} disabled={saving} className="w-full md:w-auto">{saving ? 'Saving...' : 'Save Resume'}</Button>

        {/* AI Resume Analysis — full deep analysis after save */}
        <ResumeAnalysisPanel resume={resume} />
        </div>

        {/* ── Right: sticky AI Tips panel ── */}
        <div className="w-full lg:w-80 xl:w-96 shrink-0 lg:sticky lg:top-6">
          <AiTipsPanel resume={resume} />
        </div>
      </div>
    </DashboardLayout>
  );
}
