
-- App releases table — tracks all APK/IPA releases
CREATE TABLE IF NOT EXISTS public.app_releases (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  version         text        NOT NULL,                        -- e.g. "1.2.3"
  platform        text        NOT NULL CHECK (platform IN ('android', 'ios', 'all')),
  file_path       text        NOT NULL,                        -- path inside releases bucket
  file_size_bytes bigint,                                      -- optional display size
  release_notes   text,
  is_latest       boolean     NOT NULL DEFAULT false,
  downloads       bigint      NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now(),
  created_by      uuid        REFERENCES auth.users(id)
);

-- Only one row per platform can be latest
CREATE UNIQUE INDEX IF NOT EXISTS app_releases_latest_platform
  ON public.app_releases (platform)
  WHERE is_latest = true;

-- RLS
ALTER TABLE public.app_releases ENABLE ROW LEVEL SECURITY;

-- Anyone can read releases (for the public download page)
CREATE POLICY "Public read app_releases"
  ON public.app_releases FOR SELECT
  USING (true);

-- Only admins can insert/update/delete
CREATE POLICY "Admin manage app_releases"
  ON public.app_releases FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Index for fast latest lookup
CREATE INDEX IF NOT EXISTS app_releases_platform_latest
  ON public.app_releases (platform, is_latest, created_at DESC);
