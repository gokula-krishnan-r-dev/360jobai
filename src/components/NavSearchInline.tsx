import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Briefcase, Loader2, Search, Sparkles, X } from 'lucide-react';
import { useJobSearch } from '@/hooks/useJobSearch';

interface NavSearchInlineProps {
  /** Called after user navigates so the drawer can close */
  onNavigate?: () => void;
}

export default function NavSearchInline({ onNavigate }: NavSearchInlineProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { jobs, aiSuggestions, loadingJobs, loadingAI, hasResults } = useJobSearch(query);

  const handleSearch = (q: string) => {
    if (!q.trim()) return;
    onNavigate?.();
    setQuery('');
    navigate(`/jobs?search=${encodeURIComponent(q.trim())}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch(query);
  };

  return (
    <div className="px-4 pb-3 shrink-0">
      {/* Input */}
      <div className="flex items-center gap-2 rounded-xl border border-cyan-500/25 bg-white/5 px-3 py-2">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-cyan-400 animate-pulse" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="AI search: jobs, skills, companies…"
          className="flex-1 bg-transparent text-sm text-white placeholder:text-white/35 outline-none min-w-0"
        />
        {query ? (
          <button onClick={() => setQuery('')} className="text-white/40 hover:text-white/80 transition-colors shrink-0">
            <X className="h-3.5 w-3.5" />
          </button>
        ) : (
          <Search className="h-3.5 w-3.5 text-white/25 shrink-0" />
        )}
      </div>

      {/* Results — only show when there's a query */}
      {query.trim() && (
        <div className="overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="mt-2 rounded-xl border border-white/8 bg-slate-900/80 overflow-hidden max-h-60 overflow-y-auto">
              {/* AI Suggestions */}
              {(loadingAI || aiSuggestions.length > 0) && (
                <div className="px-3 pt-2.5 pb-1">
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-cyan-400/70 mb-1">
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
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-white/40 mb-1">
                    <Briefcase className="h-3 w-3" /> Jobs
                    {loadingJobs && <Loader2 className="h-3 w-3 ml-1 animate-spin" />}
                  </p>
                  {jobs.map(job => (
                    <button
                      key={job.id}
                      onClick={() => { onNavigate?.(); navigate(`/jobs/${job.slug || job.id}`); }}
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

              {/* Empty */}
              {!loadingJobs && !loadingAI && !hasResults && (
                <p className="px-4 py-4 text-center text-sm text-white/35">No results — press Enter to search all jobs</p>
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
          </div>
        )}
    </div>
  );
}
