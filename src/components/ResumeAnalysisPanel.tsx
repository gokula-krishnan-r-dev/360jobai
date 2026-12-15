import React, { useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, StopCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { Streamdown } from 'streamdown';
import { sendStreamRequest } from '@/lib/sse';
import type { Resume } from '@/types/types';
import { toast } from 'sonner';

interface Props {
  resume: Partial<Resume>;
}

type AnalysisState = 'idle' | 'streaming' | 'done' | 'error';

export default function ResumeAnalysisPanel({ resume }: Props) {
  const [state, setState] = useState<AnalysisState>('idle');
  const [content, setContent] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const hasEnoughData =
    (resume.summary?.trim() || '').length > 0 ||
    (resume.work_experience?.length ?? 0) > 0 ||
    (resume.skills?.length ?? 0) > 0;

  const handleAnalyze = async () => {
    if (!hasEnoughData) {
      toast.error('Please add some resume content (summary, work experience, or skills) before analyzing.');
      return;
    }

    setContent('');
    setErrorMsg('');
    setState('streaming');
    abortRef.current = new AbortController();

    await sendStreamRequest({
      functionName: 'analyze-resume',
      requestBody: { resume },
      onData: (data: string) => {
        // Handle OpenAI-compatible streaming format (NVIDIA NIM)
        if (data === '[DONE]') return;
        try {
          const parsed = JSON.parse(data);
          // OpenAI delta format: choices[0].delta.content
          const chunk = parsed?.choices?.[0]?.delta?.content ?? '';
          if (chunk) setContent(prev => prev + chunk);
        } catch {
          // incomplete SSE frame — skip
        }
      },
      onComplete: () => setState('done'),
      onError: (err: Error) => {
        const msg = err.message || 'Analysis failed';
        const friendly = msg.includes('429')
          ? 'Too many requests — please wait a moment and try again.'
          : msg.includes('402')
            ? 'Service temporarily unavailable. Please try again later.'
            : 'Failed to analyze resume. Please try again.';
        setErrorMsg(friendly);
        setState('error');
      },
      signal: abortRef.current.signal,
    });
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setState('done');
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setContent('');
    setErrorMsg('');
    setState('idle');
  };

  return (
    <Card className="border border-border">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            AI Resume Analysis
          </CardTitle>
          <div className="flex items-center gap-2">
            {state === 'streaming' && (
              <Badge variant="secondary" className="text-xs animate-pulse gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-primary inline-block" />
                Analyzing…
              </Badge>
            )}
            {state === 'done' && (
              <Badge variant="outline" className="text-xs border-emerald-400 text-success">
                ✓ Analysis complete
              </Badge>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          Get specific, actionable tips to improve your resume and beat ATS filters.
        </p>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Action buttons */}
        <div className="flex gap-2 flex-wrap">
          {state === 'idle' || state === 'error' ? (
            <Button
              onClick={handleAnalyze}
              disabled={!hasEnoughData}
              className="gap-2"
              size="sm"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {state === 'error' ? 'Retry Analysis' : 'Analyze My Resume'}
            </Button>
          ) : state === 'streaming' ? (
            <Button onClick={handleStop} variant="outline" size="sm" className="gap-2">
              <StopCircle className="h-3.5 w-3.5" /> Stop
            </Button>
          ) : (
            <Button onClick={handleReset} variant="outline" size="sm" className="gap-2">
              <RefreshCw className="h-3.5 w-3.5" /> Re-analyze
            </Button>
          )}
          {!hasEnoughData && state === 'idle' && (
            <p className="text-xs text-muted-foreground self-center">
              Add summary, work experience, or skills first.
            </p>
          )}
        </div>

        {/* Error state */}
        {state === 'error' && errorMsg && (
          <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
            <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-destructive">{errorMsg}</p>
          </div>
        )}

        {/* Streaming / done output */}
        {(state === 'streaming' || state === 'done') && content && (
          <div className="rounded-md border border-border bg-muted/20 p-4 text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none
            prose-headings:text-foreground prose-headings:font-semibold prose-headings:mt-4 prose-headings:mb-2
            prose-p:text-muted-foreground prose-p:my-1
            prose-li:text-muted-foreground prose-li:my-0.5
            prose-strong:text-foreground
            prose-ul:my-1 prose-ol:my-1">
            <Streamdown parseIncompleteMarkdown isAnimating={state === 'streaming'}>
              {content}
            </Streamdown>
          </div>
        )}

        {/* Skeleton while waiting for first token */}
        {state === 'streaming' && !content && (
          <div className="space-y-2 animate-pulse">
            {[100, 80, 90, 70, 85].map((w, i) => (
              <div key={i} className="h-3 rounded bg-muted" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
