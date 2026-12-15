/**
 * get-latest-release
 * Returns metadata + public URL for the latest APK release.
 * Public endpoint — no auth required.
 */
import { createClient } from 'jsr:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const url = new URL(req.url);
  const platform = url.searchParams.get('platform') ?? 'android';

  // Fetch latest release row
  const { data, error } = await supabase
    .from('app_releases')
    .select('id, version, platform, file_path, file_size_bytes, release_notes, downloads, created_at')
    .eq('platform', platform)
    .eq('is_latest', true)
    .maybeSingle();

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  if (!data) {
    return new Response(JSON.stringify({ release: null }), {
      status: 200, headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  // Build public storage URL
  const { data: urlData } = supabase.storage.from('releases').getPublicUrl(data.file_path);

  // Increment download count (fire-and-forget)
  supabase.from('app_releases')
    .update({ downloads: (data.downloads ?? 0) + 1 })
    .eq('id', data.id)
    .then(() => {});

  return new Response(
    JSON.stringify({
      release: {
        ...data,
        download_url: urlData.publicUrl,
      },
    }),
    { status: 200, headers: { ...CORS, 'Content-Type': 'application/json' } }
  );
});
