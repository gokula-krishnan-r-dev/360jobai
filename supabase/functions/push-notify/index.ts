import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import webPush from 'npm:web-push';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface PushPayload {
  title?: string;
  body?: string;
  url?: string;
  tag?: string;
  user_id?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
  const subject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@360jobai.com';

  if (!publicKey || !privateKey) {
    return new Response(JSON.stringify({ error: 'VAPID keys not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  webPush.setVapidDetails(subject, publicKey, privateKey);

  let payload: PushPayload = {
    title: '360JobAI',
    body: 'You have a new update.',
    url: 'https://360jobai.com/',
  };

  try {
    if (req.method === 'POST') {
      payload = { ...payload, ...(await req.json()) };
    }
  } catch {
    // ignore invalid JSON and use defaults
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  });

  let query = supabase.from('push_subscriptions').select('id, endpoint, subscription');
  if (payload.user_id) {
    query = query.eq('user_id', payload.user_id);
  }

  const { data: subscriptions, error: fetchError } = await query;

  if (fetchError) {
    return new Response(JSON.stringify({ error: fetchError.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const results = { sent: 0, failed: 0, removed: 0, errors: [] as string[] };

  await Promise.all(
    (subscriptions ?? []).map(async (sub) => {
      try {
        await webPush.sendNotification(
          sub.subscription as webPush.PushSubscription,
          JSON.stringify(payload)
        );
        results.sent += 1;
      } catch (err: any) {
        results.failed += 1;
        const status = err.statusCode || err.status || 0;
        // 410 / 404 means the subscription is expired or invalid — clean it up
        if (status === 410 || status === 404) {
          await supabase.from('push_subscriptions').delete().eq('id', sub.id);
          results.removed += 1;
        } else {
          results.errors.push(err.message || String(err));
        }
      }
    })
  );

  return new Response(JSON.stringify(results), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});
