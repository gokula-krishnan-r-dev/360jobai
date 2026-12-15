
CREATE TABLE public.ai_match_cache (
  user_id     uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  results     jsonb NOT NULL DEFAULT '[]'::jsonb,
  analyzed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_match_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own cache"
  ON public.ai_match_cache FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own cache"
  ON public.ai_match_cache FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own cache"
  ON public.ai_match_cache FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users delete own cache"
  ON public.ai_match_cache FOR DELETE
  USING (auth.uid() = user_id);
