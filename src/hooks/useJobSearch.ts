import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';

export interface JobResult {
  id: string;
  slug: string | null;
  title: string;
  company_name: string | null;
  location: string | null;
  category: string | null;
}

export interface AISuggestion {
  text: string;
  query: string;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export function useJobSearch(query: string) {
  const [jobs, setJobs] = useState<JobResult[]>([]);
  const [aiSuggestions, setAiSuggestions] = useState<AISuggestion[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);

  const debouncedQuery = useDebounce(query, 280);
  const debouncedAI = useDebounce(query, 700);

  // Supabase job search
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
      } catch { /* ignore */ }
      finally { setLoadingJobs(false); }
    })();
  }, [debouncedQuery]);

  // AI suggestions via NVIDIA NIM LLM edge function
  const fetchAI = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 3) { setAiSuggestions([]); return; }
    setLoadingAI(true);
    try {
      const { data } = await supabase.functions.invoke('large-language-model', {
        body: {
          contents: [{
            role: 'user',
            parts: [{
              text: `You are a job search assistant. Given this partial job search query: "${q}"
Return exactly 3 smart, distinct job search refinement suggestions as a JSON array.
Each object must have "text" (short label ≤ 30 chars) and "query" (refined search term ≤ 40 chars).
Return ONLY the JSON array, no explanation or markdown.
Example: [{"text":"Senior React Developer","query":"senior react developer"},{"text":"Remote Frontend Jobs","query":"remote frontend engineer"},{"text":"React + Node Full Stack","query":"react node full stack developer"}]`,
            }],
          }],
        },
      });
      const raw = data?.text ?? data?.choices?.[0]?.message?.content ?? '';
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed: AISuggestion[] = JSON.parse(match[0]);
        setAiSuggestions(Array.isArray(parsed) ? parsed.slice(0, 3) : []);
      } else {
        setAiSuggestions([]);
      }
    } catch { setAiSuggestions([]); }
    finally { setLoadingAI(false); }
  }, []);

  useEffect(() => { fetchAI(debouncedAI); }, [debouncedAI, fetchAI]);

  const hasResults = jobs.length > 0 || aiSuggestions.length > 0 || loadingJobs || loadingAI;

  return { jobs, aiSuggestions, loadingJobs, loadingAI, hasResults };
}
