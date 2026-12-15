import React, { useState, useRef, KeyboardEvent, useEffect } from 'react';
import { Bell, X, CheckCircle2, Loader2, Sparkles, Mail, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';

const SUGGESTED_KEYWORDS = [
  'React', 'Python', 'Data Science', 'UI/UX', 'Node.js',
  'DevOps', 'Machine Learning', 'Product Manager', 'Java', 'Cloud',
];

const FREQUENCY_OPTIONS = [
  { value: 'daily',  label: 'Daily Digest' },
  { value: 'weekly', label: 'Weekly Digest' },
];

export default function JobAlertSubscription() {
  const { user, profile } = useAuth();
  const [email, setEmail] = useState(profile?.email ?? user?.email ?? '');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [kwInput, setKwInput] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync email when profile loads asynchronously (logged-in user lands on page)
  useEffect(() => {
    const resolved = profile?.email ?? user?.email;
    if (resolved && !email) setEmail(resolved);
  }, [profile, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const addKeyword = (kw: string) => {
    const trimmed = kw.trim().replace(/,+$/, '').trim();
    if (!trimmed || keywords.includes(trimmed) || keywords.length >= 10) return;
    setKeywords(prev => [...prev, trimmed]);
    setKwInput('');
  };

  const removeKeyword = (kw: string) => setKeywords(prev => prev.filter(k => k !== kw));

  const handleKwKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addKeyword(kwInput);
    } else if (e.key === 'Backspace' && !kwInput && keywords.length > 0) {
      setKeywords(prev => prev.slice(0, -1));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (keywords.length === 0) {
      setError('Add at least one keyword to receive relevant alerts.');
      return;
    }
    setLoading(true);
    try {
      // Upsert: if email already exists, update keywords + frequency
      const { error: dbErr } = await supabase
        .from('email_job_alerts')
        .upsert(
          { email: email.trim().toLowerCase(), keywords, frequency, active: true },
          { onConflict: 'email' }
        );
      if (dbErr) throw new Error(dbErr.message);
      setDone(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="border-y border-border bg-gradient-to-br from-primary/5 via-background to-accent/5 py-14">
      <div className="mx-auto max-w-3xl px-4 md:px-6">
        {/* Heading */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <Bell className="h-3.5 w-3.5" /> Job Alerts
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-balance">Never Miss the Right Opportunity</h2>
          <p className="text-sm text-muted-foreground mt-2 text-pretty max-w-md mx-auto">
            Enter your email and keywords — we'll send matching new jobs straight to your inbox.
          </p>
        </div>

        {done ? (
          /* Success state */
          <div className="rounded-xl border border-success/30 bg-success/10 px-8 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/20 mx-auto mb-4">
              <CheckCircle2 className="h-7 w-7 text-success" />
            </div>
            <h3 className="text-base font-semibold text-foreground">You're subscribed!</h3>
            <p className="text-sm text-muted-foreground mt-1 text-pretty">
              We'll send <span className="font-medium text-foreground">{frequency}</span> job digests for{' '}
              <span className="font-medium text-foreground">{keywords.join(', ')}</span> to{' '}
              <span className="font-medium text-foreground">{email}</span>.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-5 gap-1.5"
              onClick={() => { setDone(false); setKeywords([]); setKwInput(''); }}
            >
              <Sparkles className="h-3.5 w-3.5" /> Add another alert
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
              <div className="p-6 space-y-5">

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-primary" /> Your email address
                  </label>
                  <Input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-10"
                    required
                  />
                </div>

                {/* Keywords tag input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-primary" /> Keywords
                    <span className="text-muted-foreground font-normal">(press Enter or comma to add — max 10)</span>
                  </label>
                  {/* Tag pills + input */}
                  <div
                    className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background px-3 py-2 cursor-text focus-within:ring-1 focus-within:ring-ring"
                    onClick={() => inputRef.current?.focus()}
                  >
                    {keywords.map(kw => (
                      <span
                        key={kw}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2 py-0.5 text-xs font-medium text-primary"
                      >
                        {kw}
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); removeKeyword(kw); }}
                          className="hover:text-destructive transition-colors"
                          aria-label={`Remove ${kw}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                    {keywords.length < 10 && (
                      <input
                        ref={inputRef}
                        value={kwInput}
                        onChange={e => setKwInput(e.target.value)}
                        onKeyDown={handleKwKeyDown}
                        onBlur={() => { if (kwInput.trim()) addKeyword(kwInput); }}
                        placeholder={keywords.length === 0 ? 'e.g. React, Python, DevOps…' : ''}
                        className="flex-1 min-w-24 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                      />
                    )}
                  </div>

                  {/* Suggested keywords */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {SUGGESTED_KEYWORDS.filter(k => !keywords.includes(k)).slice(0, 8).map(kw => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => addKeyword(kw)}
                        className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] text-muted-foreground hover:border-primary/40 hover:text-primary transition-colors"
                      >
                        + {kw}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frequency */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Alert frequency</label>
                  <div className="flex gap-2">
                    {FREQUENCY_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFrequency(opt.value as 'daily' | 'weekly')}
                        className={cn(
                          'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                          frequency === opt.value
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border bg-muted/30 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <p className="text-xs text-destructive">{error}</p>
                )}
              </div>

              {/* Footer CTA */}
              <div className="flex items-center justify-between gap-4 border-t border-border bg-muted/30 px-6 py-4">
                <p className="text-[11px] text-muted-foreground text-pretty">
                  No spam. Unsubscribe anytime. Matching jobs only.
                </p>
                <Button type="submit" disabled={loading} className="gap-2 shrink-0">
                  {loading
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Subscribing…</>
                    : <><Bell className="h-4 w-4" /> Get Job Alerts</>}
                </Button>
              </div>
            </div>
          </form>
        )}

        {/* Social proof */}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Join <span className="font-semibold text-foreground">12,000+</span> professionals already receiving daily alerts
        </p>
      </div>
    </section>
  );
}
