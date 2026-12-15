import React, { useRef, useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Sparkles, StopCircle, RefreshCw, AlertCircle,
  CheckCircle2, AlertTriangle, Info, Lightbulb,
  ChevronDown, ChevronUp,
} from 'lucide-react';
import { Streamdown } from 'streamdown';
import { sendStreamRequest } from '@/lib/sse';
import type { Resume } from '@/types/types';
import { toast } from 'sonner';

interface Props { resume: Partial<Resume> }
type AIState = 'idle' | 'streaming' | 'done' | 'error';

/* ── Section score helpers ──────────────────────────────────────── */
interface SectionCheck {
  label: string;
  ok: boolean;
  tip: string;
}

function useSectionChecks(resume: Partial<Resume>): {
  sections: { name: string; score: number; checks: SectionCheck[] }[];
  overall: number;
} {
  return useMemo(() => {
    const summary = resume.summary?.trim() ?? '';
    const skills = resume.skills ?? [];
    const work = resume.work_experience ?? [];
    const edu = resume.education ?? [];
    const certs = resume.certifications ?? [];

    const sections = [
      {
        name: 'Summary',
        checks: [
          { label: 'Summary present', ok: summary.length > 0, tip: 'Add a professional summary to make a strong first impression.' },
          { label: 'At least 50 characters', ok: summary.length >= 50, tip: 'Expand your summary to 3–5 sentences highlighting your key value.' },
          { label: 'Mentions a role/goal', ok: /engineer|developer|designer|manager|analyst|lead|specialist|expert|consultant|architect/i.test(summary), tip: 'Include your target job title or core expertise in the summary.' },
          { label: 'Includes a achievement or skill', ok: /built|led|managed|designed|developed|increased|reduced|improved|created|delivered/i.test(summary), tip: 'Use action verbs (built, led, managed) to show impact.' },
        ],
      },
      {
        name: 'Skills',
        checks: [
          { label: 'Skills added', ok: skills.length > 0, tip: 'Add at least 5 relevant skills to pass ATS keyword filters.' },
          { label: '5+ skills', ok: skills.length >= 5, tip: 'Aim for 8–15 skills covering both technical and soft skills.' },
          { label: '8+ skills', ok: skills.length >= 8, tip: 'Add domain-specific tools and frameworks employers search for.' },
          { label: 'Mix of skills', ok: skills.length >= 3, tip: 'Include a mix of technical tools, soft skills, and domain expertise.' },
        ],
      },
      {
        name: 'Experience',
        checks: [
          { label: 'Work entry added', ok: work.length > 0, tip: 'Add at least one work experience entry.' },
          { label: 'All entries have title', ok: work.length > 0 && work.every(w => w.title.trim().length > 0), tip: 'Fill in job titles for all experience entries.' },
          { label: 'All entries have description', ok: work.length > 0 && work.every(w => w.description.trim().length > 30), tip: 'Describe your responsibilities and achievements in 2–4 bullet points per role.' },
          { label: 'Uses impact language', ok: work.some(w => /increased|reduced|built|led|managed|delivered|improved|launched|created|designed/i.test(w.description)), tip: 'Start bullet points with strong action verbs and include numbers where possible.' },
        ],
      },
      {
        name: 'Education',
        checks: [
          { label: 'Education entry added', ok: edu.length > 0, tip: 'Add your highest qualification.' },
          { label: 'Degree filled in', ok: edu.length > 0 && edu.every(e => e.degree.trim().length > 0), tip: 'Specify your degree type (B.Tech, MBA, etc.).' },
          { label: 'Field of study added', ok: edu.length > 0 && edu.every(e => e.field.trim().length > 0), tip: 'Add your field of study to help employers understand your background.' },
          { label: 'Certifications added', ok: certs.length > 0, tip: 'Add certifications (AWS, Google, etc.) to boost credibility.' },
        ],
      },
    ];

    const scored = sections.map(s => ({
      ...s,
      score: Math.round((s.checks.filter(c => c.ok).length / s.checks.length) * 100),
    }));

    const overall = Math.round(scored.reduce((a, b) => a + b.score, 0) / scored.length);
    return { sections: scored, overall };
  }, [resume]);
}

/* ── Score badge ─────────────────────────────────────────────────── */
function ScoreBadge({ score }: { score: number }) {
  if (score >= 80) return <Badge className="bg-success/10 text-success border-emerald-300 text-xs">{score}% Strong</Badge>;
  if (score >= 50) return <Badge className="bg-warning/10 text-warning border-amber-300 text-xs">{score}% Fair</Badge>;
  return <Badge className="bg-rose-500/10 text-destructive border-rose-300 text-xs">{score}% Needs Work</Badge>;
}

/* ── Individual check row ────────────────────────────────────────── */
function CheckRow({ check }: { check: SectionCheck }) {
  return (
    <div className="flex items-start gap-2 text-xs">
      {check.ok
        ? <CheckCircle2 className="h-3.5 w-3.5 text-success shrink-0 mt-0.5" />
        : <AlertTriangle className="h-3.5 w-3.5 text-warning shrink-0 mt-0.5" />}
      <span className={check.ok ? 'text-muted-foreground line-through' : 'text-foreground'}>
        {check.ok ? check.label : check.tip}
      </span>
    </div>
  );
}

/* ── Main component ──────────────────────────────────────────────── */
export default function AiTipsPanel({ resume }: Props) {
  const { sections, overall } = useSectionChecks(resume);
  const [aiState, setAiState] = useState<AIState>('idle');
  const [aiContent, setAiContent] = useState('');
  const [aiError, setAiError] = useState('');
  const [expandedSection, setExpandedSection] = useState<string | null>('Summary');
  const abortRef = useRef<AbortController | null>(null);

  const hasData = (resume.summary?.trim() || '').length > 0
    || (resume.work_experience?.length ?? 0) > 0
    || (resume.skills?.length ?? 0) > 0;

  const handleGenerateTips = async () => {
    if (!hasData) { toast.error('Add some resume content first.'); return; }
    setAiContent('');
    setAiError('');
    setAiState('streaming');
    abortRef.current = new AbortController();

    const resumeSnippet = JSON.stringify({
      title: resume.title,
      summary: resume.summary,
      skills: resume.skills,
      work_experience: (resume.work_experience || []).map(w => ({
        title: w.title, company: w.company,
        description: w.description?.slice(0, 300),
        current: w.current,
      })),
      education: (resume.education || []).map(e => ({
        institution: e.institution, degree: e.degree, field: e.field,
      })),
      certifications: resume.certifications,
    }, null, 2);

    const prompt = `You are a top-tier Indian career coach helping job seekers land roles at top companies.

Analyse this resume and give **concise, bullet-point tips** organised into these sections:

1. **⚡ 3 Quick Wins** — Small changes with high impact (fix in < 5 minutes each)
2. **📝 Summary Tips** — How to make it more compelling
3. **🛠 Skills Tips** — Missing keywords, better ordering, ATS gaps
4. **💼 Experience Tips** — Action verbs, quantified achievements, impact statements
5. **🎓 Education & Certs** — Any gaps or ways to strengthen
6. **🔑 ATS Keywords** — 5–8 keywords this resume is missing based on the role/skills listed

Keep each tip to 1 sentence. Be direct. No filler. Prioritise Indian job market context (e.g. top MNCs, IT roles, startups).

**Resume:**
\`\`\`json
${resumeSnippet}
\`\`\``;

    await sendStreamRequest({
      functionName: 'large-language-model',
      requestBody: {
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
      },
      onData: (data: string) => {
        try {
          const parsed = JSON.parse(data);
          const chunk = parsed?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
          if (chunk) setAiContent(prev => prev + chunk);
        } catch { /* incomplete frame */ }
      },
      onComplete: () => setAiState('done'),
      onError: (err: Error) => {
        const msg = err.message || '';
        setAiError(
          msg.includes('429') ? 'Too many requests — please wait a moment and try again.'
          : msg.includes('402') ? 'Service temporarily unavailable. Please try again later.'
          : 'Failed to generate tips. Please try again.'
        );
        setAiState('error');
      },
      signal: abortRef.current.signal,
    });
  };

  const handleStop = () => { abortRef.current?.abort(); setAiState('done'); };
  const handleReset = () => { abortRef.current?.abort(); setAiContent(''); setAiError(''); setAiState('idle'); };

  return (
    <div className="space-y-4">
      {/* Overall score card */}
      <Card className="border border-border">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold">Resume Score</span>
            </div>
            <ScoreBadge score={overall} />
          </div>
          <Progress value={overall} className="h-2" />
          <p className="text-xs text-muted-foreground">
            {overall >= 80
              ? 'Great resume! Get AI deep-dive suggestions below.'
              : overall >= 50
              ? 'Good start — review the tips below to improve your score.'
              : 'Fill in the sections below to build a stronger resume.'}
          </p>
        </CardContent>
      </Card>

      {/* Section-by-section checks */}
      <Card className="border border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm flex items-center gap-2">
            <Info className="h-4 w-4 text-primary" />
            Section Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-2">
          {sections.map(sec => (
            <div key={sec.name} className="rounded-md border border-border overflow-hidden">
              <button
                className="flex w-full items-center justify-between px-3 py-2.5 text-left hover:bg-muted/40 transition-colors"
                onClick={() => setExpandedSection(expandedSection === sec.name ? null : sec.name)}
              >
                <span className="text-xs font-medium">{sec.name}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="w-16 h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${sec.score >= 80 ? 'bg-success' : sec.score >= 50 ? 'bg-warning' : 'bg-rose-500'}`}
                      style={{ width: `${sec.score}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-8 text-right">{sec.score}%</span>
                  {expandedSection === sec.name
                    ? <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                    : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
                </div>
              </button>
              {expandedSection === sec.name && (
                <div className="px-3 pb-3 space-y-1.5 border-t border-border pt-2 bg-muted/20">
                  {sec.checks.map((c, i) => <CheckRow key={i} check={c} />)}
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI deep suggestions */}
      <Card className="border border-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-primary" />
              AI Deep Suggestions
            </CardTitle>
            {aiState === 'streaming' && (
              <Badge variant="secondary" className="text-xs animate-pulse gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block" />
                Generating…
              </Badge>
            )}
            {aiState === 'done' && (
              <Badge variant="outline" className="text-xs border-emerald-400 text-success">✓ Done</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Get ATS keywords, quick wins, and section-specific tips powered by NVIDIA NIM AI.
          </p>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-3">
          {/* Controls */}
          <div className="flex gap-2 flex-wrap">
            {aiState === 'idle' || aiState === 'error' ? (
              <Button onClick={handleGenerateTips} disabled={!hasData} size="sm" className="gap-2">
                <Sparkles className="h-3.5 w-3.5" />
                {aiState === 'error' ? 'Retry' : 'Get AI Suggestions'}
              </Button>
            ) : aiState === 'streaming' ? (
              <Button onClick={handleStop} variant="outline" size="sm" className="gap-2">
                <StopCircle className="h-3.5 w-3.5" /> Stop
              </Button>
            ) : (
              <Button onClick={handleReset} variant="outline" size="sm" className="gap-2">
                <RefreshCw className="h-3.5 w-3.5" /> Regenerate
              </Button>
            )}
            {!hasData && aiState === 'idle' && (
              <p className="text-xs text-muted-foreground self-center">Add resume content first.</p>
            )}
          </div>

          {/* Error */}
          {aiState === 'error' && aiError && (
            <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
              <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
              <p className="text-sm text-destructive">{aiError}</p>
            </div>
          )}

          {/* Skeleton */}
          {aiState === 'streaming' && !aiContent && (
            <div className="space-y-2 animate-pulse">
              {[90, 75, 85, 70, 80].map((w, i) => (
                <div key={i} className="h-3 rounded bg-muted" style={{ width: `${w}%` }} />
              ))}
            </div>
          )}

          {/* Streamed output */}
          {(aiState === 'streaming' || aiState === 'done') && aiContent && (
            <div className="rounded-md border border-border bg-muted/20 p-4 text-sm leading-relaxed
              prose prose-sm dark:prose-invert max-w-none
              prose-headings:text-foreground prose-headings:font-semibold prose-headings:mt-3 prose-headings:mb-1.5
              prose-p:text-muted-foreground prose-p:my-1
              prose-li:text-muted-foreground prose-li:my-0.5
              prose-strong:text-foreground
              prose-ul:my-1 prose-ol:my-1">
              <Streamdown parseIncompleteMarkdown isAnimating={aiState === 'streaming'}>
                {aiContent}
              </Streamdown>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
