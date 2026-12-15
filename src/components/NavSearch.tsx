import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Briefcase, Loader2, Search, Sparkles, X } from 'lucide-react';
import { supabase } from '@/db/supabase';

interface JobResult {
  id: string;
  slug: string | null;
  title: string;
  company_name: string | null;
  location: string | null;
  category: string | null;
}

interface AISuggestion {
  text: string;
  query: string;
}

// Debounce helper
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function NavSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [jobs, setJobs] = useState<JobResult[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 280);

  // Cmd+K / Ctrl+K shortcut to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80);
  }, [open]);

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Search jobs in Supabase
  useEffect(() => {
    if (!debouncedQuery.trim()) { setJobs([]); return; }
    setLoadingJobs(true);
    void (async () => {
      try {
        const { data } = await supabase
          .from('jobs')
          .select('id, slug, title, category, location, profiles!employer_id(company_name)')
          .eq('status', 'active')
          .or(`title.ilike.%${debouncedQuery}%,description.ilike.%${debouncedQuery}%`)
          .order('created_at', { ascending: false })
          .limit(5);
        setJobs(
          ((data ?? []) as unknown as (JobResult & { profiles?: { company_name: string } })[]).map(j => ({
            id: j.id,
            slug: j.slug,
            title: j.title,
            company_name: j.profiles?.company_name ?? null,
            location: j.location,
            category: j.category,
          }))
        );
      } catch {
        /* ignore */
      } finally {
        setLoadingJobs(false);
      }
    })();
  }, [debouncedQuery]);

  // AI suggestions via LLM edge function
  const fetchAISuggestions = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 3) { setAiSuggestions([]); return; }
    setLoadingAI(true);
    try {
      const { data } = await supabase.functions.invoke('large-language-model', {
        body: {
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `You are a job search assistant. Given this partial job search query: "${q}"
Return exactly 3 smart, distinct job search refinement suggestions as a JSON array.
Each object must have "text" (short label ≤ 30 chars) and "query" (refined search term ≤ 40 chars).
Return ONLY the JSON array, no explanation or markdown.
Example: [{"text":"Senior React Developer","query":"senior react developer"},{"text":"Remote Frontend Jobs","query":"remote frontend engineer"},{"text":"React + Node Full Stack","query":"react node full stack developer"}]`,
                },
              ],
            },
          ],
        },
      });
      const raw = data?.text ?? data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed: AISuggestion[] = JSON.parse(match[0]);
        setAiSuggestions(Array.isArray(parsed) ? parsed.slice(0, 3) : []);
      }
    } catch {
      setAiSuggestions([]);
    }
    setLoadingAI(false);
  }, []);

  // Trigger AI suggestions with longer debounce
  const debouncedAI = useDebounce(query, 700);
  useEffect(() => {
    fetchAISuggestions(debouncedAI);
  }, [debouncedAI, fetchAISuggestions]);

  const handleSearch = (q: string) => {
    if (!q.trim()) return;
    setOpen(false);
    setQuery('');
    navigate(`/jobs?search=${encodeURIComponent(q.trim())}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch(query);
  };

  const hasResults = jobs.length > 0 || aiSuggestions.length > 0 || loadingJobs || loadingAI;

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger button: icon-only at md→lg, full pill at lg+ */}
      <button
        onClick={() => setOpen(v => !v)}
        className="group flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2 lg:px-3 py-1.5 text-[13px] text-white/60 transition-all hover:border-cyan-500/40 hover:bg-white/8 hover:text-white/90 hover:shadow-[0_0_14px_rgba(6,182,212,0.25)] shrink-0"
        aria-label="Open AI search"
      >
        <Search className="h-3.5 w-3.5 shrink-0" />
        <span className="hidden lg:inline whitespace-nowrap">Search jobs…</span>
        <kbd className="hidden lg:flex items-center gap-0.5 rounded border border-white/15 bg-white/8 px-1 py-0.5 text-[10px] font-mono text-white/40 leading-none shrink-0">
          <span>⌘</span><span>K</span>
        </kbd>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-[min(90vw,440px)] rounded-2xl border border-cyan-500/20 bg-slate-950/95 shadow-[0_8px_40px_rgba(6,182,212,0.18)] backdrop-blur-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-top-2 duration-150">
            {/* Input row */}
            <div className="flex items-center gap-2 border-b border-white/8 px-3 py-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-cyan-400 animate-pulse" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask AI: frontend jobs in Bangalore…"
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/35 outline-none min-w-0"
              />
              {query && (
                <button onClick={() => setQuery('')} className="text-white/40 hover:text-white/80 transition-colors shrink-0">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Results */}
            {query.trim() ? (
              <div className="max-h-72 overflow-y-auto overscroll-contain">
                {/* AI suggestions */}
                {(loadingAI || aiSuggestions.length > 0) && (
                  <div className="px-3 pt-2.5 pb-1">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-cyan-400/70 mb-1.5">
                      <Bot className="h-3 w-3" /> AI Suggestions
                      {loadingAI && <Loader2 className="h-3 w-3 ml-1 animate-spin" />}
                    </p>
                    {aiSuggestions.map(s => (
                      <button
                        key={s.query}
                        onClick={() => handleSearch(s.query)}
                        className="group flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/75 hover:bg-cyan-500/10 hover:text-cyan-100 transition-colors text-left"
                      >
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-400/60 group-hover:text-cyan-300" />
                        {s.text}
                      </button>
                    ))}
                  </div>
                )}

                {/* Job results */}
                {(loadingJobs || jobs.length > 0) && (
                  <div className="px-3 pt-2 pb-2.5">
                    <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/40 mb-1.5">
                      <Briefcase className="h-3 w-3" /> Jobs
                      {loadingJobs && <Loader2 className="h-3 w-3 ml-1 animate-spin" />}
                    </p>
                    {jobs.map(job => (
                      <button
                        key={job.id}
                        onClick={() => { setOpen(false); navigate(`/jobs/${job.slug || job.id}`); }}
                        className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 hover:bg-white/5 transition-colors text-left"
                      >
                        <Briefcase className="h-3.5 w-3.5 mt-0.5 shrink-0 text-white/30" />
                        <div className="min-w-0">
                          <p className="text-sm text-white/85 truncate leading-snug">{job.title}</p>
                          <p className="text-[11px] text-white/40 truncate">
                            {[job.company_name, job.location].filter(Boolean).join(' · ')}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Empty state */}
                {!loadingJobs && !loadingAI && !hasResults && (
                  <p className="px-4 py-6 text-center text-sm text-white/35">No results found. Press Enter to search all jobs.</p>
                )}
              </div>
            ) : (
              /* Default state — no query */
              <div className="px-4 py-4 text-center">
                <Sparkles className="mx-auto h-6 w-6 text-cyan-400/50 mb-2" />
                <p className="text-sm text-white/50">Type to search jobs, companies, or skills</p>
                <p className="text-xs text-white/25 mt-1">Press Enter to see all results</p>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/8 px-3 py-2">
              <span className="text-[10px] text-white/25">Powered by NVIDIA NIM</span>
              <button
                onClick={() => handleSearch(query)}
                className="text-[11px] text-cyan-400/70 hover:text-cyan-300 transition-colors"
              >
                Search all →
              </button>
            </div>
          </div>
        )}
    </div>
  );
}
