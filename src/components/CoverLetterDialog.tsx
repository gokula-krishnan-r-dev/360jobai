import React, { useRef, useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, Copy, Check, StopCircle, RefreshCw, AlertCircle, PenLine } from 'lucide-react';
import { sendStreamRequest } from '@/lib/sse';
import type { Job, Resume } from '@/types/types';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job: Job;
  resume: Resume | null;
  /** Called when the user clicks "Use as Cover Letter" — passes the generated text */
  onUseLetter: (text: string) => void;
}

type GenState = 'idle' | 'streaming' | 'done' | 'error';

export default function CoverLetterDialog({ open, onOpenChange, job, resume, onUseLetter }: Props) {
  const [genState, setGenState] = useState<GenState>('idle');
  const [content, setContent] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const hasResume = !!resume && (
    (resume.summary?.trim() || '').length > 0 ||
    (resume.work_experience?.length ?? 0) > 0 ||
    (resume.skills?.length ?? 0) > 0
  );

  const handleGenerate = async () => {
    if (!hasResume) {
      toast.error('Please build your resume first so AI can tailor the letter to your background.');
      return;
    }
    setContent('');
    setEditedContent('');
    setEditing(false);
    setErrorMsg('');
    setGenState('streaming');
    abortRef.current = new AbortController();

    await sendStreamRequest({
      functionName: 'generate-cover-letter',
      requestBody: { resume, job },
      onData: (data: string) => {
        // OpenAI-compatible streaming format (NVIDIA NIM)
        if (data === '[DONE]') return;
        try {
          const parsed = JSON.parse(data);
          const chunk = parsed?.choices?.[0]?.delta?.content ?? '';
          if (chunk) setContent(prev => prev + chunk);
        } catch {
          // incomplete SSE frame — skip
        }
      },
      onComplete: () => {
        setGenState('done');
        setEditedContent(''); // reset edit buffer on fresh generation
      },
      onError: (err: Error) => {
        const msg = err.message || '';
        const friendly = msg.includes('429')
          ? 'Too many requests — please wait a moment and try again.'
          : msg.includes('402')
            ? 'Service temporarily unavailable. Please try again later.'
            : 'Failed to generate cover letter. Please try again.';
        setErrorMsg(friendly);
        setGenState('error');
      },
      signal: abortRef.current.signal,
    });
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setGenState('done');
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setContent('');
    setEditedContent('');
    setEditing(false);
    setErrorMsg('');
    setGenState('idle');
  };

  const displayText = editing ? editedContent : content;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displayText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success('Cover letter copied to clipboard');
    } catch {
      toast.error('Failed to copy — please select and copy manually');
    }
  };

  const handleUse = () => {
    onUseLetter(displayText);
    onOpenChange(false);
    toast.success('Cover letter inserted into your application');
  };

  const handleStartEdit = () => {
    setEditedContent(content);
    setEditing(true);
  };

  const company = (job.profiles as { company_name?: string } | undefined)?.company_name ?? 'the company';

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) abortRef.current?.abort(); onOpenChange(v); }}>
      <DialogContent className="max-w-[calc(100%-2rem)] md:max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Cover Letter Generator
          </DialogTitle>
        </DialogHeader>

        {/* Job context */}
        <div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm space-y-0.5">
          <p className="font-semibold text-foreground">{job.title}</p>
          <p className="text-xs text-muted-foreground">{company} · {job.location}</p>
        </div>

        {/* Resume warning */}
        {!hasResume && (
          <div className="flex items-start gap-2 rounded-md border border-warning/40 bg-warning/10/10 p-3">
            <AlertCircle className="h-4 w-4 text-warning mt-0.5 shrink-0" />
            <p className="text-sm text-warning dark:text-warning">
              Your resume is empty. <a href="/resume" className="underline font-medium">Add some info</a> for a more tailored letter.
            </p>
          </div>
        )}

        {/* Action toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          {genState === 'idle' || genState === 'error' ? (
            <Button onClick={handleGenerate} size="sm" className="gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              {genState === 'error' ? 'Retry' : 'Generate Cover Letter'}
            </Button>
          ) : genState === 'streaming' ? (
            <Button onClick={handleStop} variant="outline" size="sm" className="gap-2">
              <StopCircle className="h-3.5 w-3.5" /> Stop
            </Button>
          ) : (
            <Button onClick={handleReset} variant="outline" size="sm" className="gap-2">
              <RefreshCw className="h-3.5 w-3.5" /> Regenerate
            </Button>
          )}

          {genState === 'streaming' && (
            <Badge variant="secondary" className="text-xs animate-pulse gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block" />
              Writing…
            </Badge>
          )}
          {genState === 'done' && (
            <Badge variant="outline" className="text-xs border-emerald-400 text-success">
              ✓ Ready
            </Badge>
          )}
        </div>

        {/* Error */}
        {genState === 'error' && errorMsg && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
            <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-destructive">{errorMsg}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {genState === 'streaming' && !content && (
          <div className="space-y-2 animate-pulse py-2">
            {[95, 85, 100, 78, 90, 60].map((w, i) => (
              <div key={i} className="h-3 rounded bg-muted" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}

        {/* Generated letter — view or edit mode */}
        {(genState === 'streaming' || genState === 'done') && content && (
          <div className="space-y-2">
            {editing ? (
              <Textarea
                value={editedContent}
                onChange={e => setEditedContent(e.target.value)}
                className="min-h-[280px] text-sm leading-relaxed font-mono"
              />
            ) : (
              <div className="rounded-md border border-border bg-muted/10 p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground max-h-72 overflow-y-auto">
                {content}
              </div>
            )}

            {/* Edit / Copy / Use actions */}
            {genState === 'done' && (
              <div className="flex items-center gap-2 flex-wrap pt-1">
                {!editing ? (
                  <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={handleStartEdit}>
                    <PenLine className="h-3.5 w-3.5" /> Edit
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setEditing(false)}>
                    Preview
                  </Button>
                )}
                <Button variant="outline" size="sm" className="gap-1.5 h-8 text-xs" onClick={handleCopy}>
                  {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
                <Button size="sm" className="gap-1.5 h-8 text-xs ml-auto" onClick={handleUse}>
                  <Sparkles className="h-3.5 w-3.5" /> Use as Cover Letter
                </Button>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
