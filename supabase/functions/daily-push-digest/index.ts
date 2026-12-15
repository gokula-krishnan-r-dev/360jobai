import { createClient } from 'npm:@supabase/supabase-js@2';
import webPush from 'npm:web-push';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const supabaseUrl  = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey   = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const vapidPublic  = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
  const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
  const vapidSubject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@360jobai.com';

  if (!vapidPublic || !vapidPrivate) {
    return new Response(JSON.stringify({ error: 'VAPID keys not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  webPush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  // ── 1. Fetch active daily-frequency alerts ────────────────────────────────
  const { data: alerts, error: alertErr } = await admin
    .from('job_alerts')
    .select('user_id, keywords, category, location')
    .eq('active', true)
    .eq('frequency', 'daily');

  if (alertErr) {
    console.error('Failed to fetch daily alerts:', alertErr);
    return new Response(JSON.stringify({ error: alertErr.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!alerts || alerts.length === 0) {
    return new Response(JSON.stringify({ ok: true, users: 0, pushed: 0 }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // ── 2. Fetch jobs posted in the last 24 h ────────────────────────────────
  const { data: recentJobs, error: jobsErr } = await admin
    .from('jobs')
    .select('id, title, category, location, required_skills, salary_min, salary_max, created_at')
    .eq('status', 'active')
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(500);

  if (jobsErr) {
    console.error('Failed to fetch recent jobs:', jobsErr);
    return new Response(JSON.stringify({ error: jobsErr.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  if (!recentJobs || recentJobs.length === 0) {
    return new Response(JSON.stringify({ ok: true, users: 0, pushed: 0, reason: 'no new jobs in 24h' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  // ── 3. Per-user: find top-3 matching jobs ────────────────────────────────
  // Group alerts by user
  const alertsByUser = new Map<string, { keywords: string[]; categories: string[]; locations: string[] }>();
  for (const a of (alerts as any[])) {
    const uid = a.user_id as string;
    if (!alertsByUser.has(uid)) {
      alertsByUser.set(uid, { keywords: [], categories: [], locations: [] });
    }
    const entry = alertsByUser.get(uid)!;
    for (const kw of (a.keywords ?? []) as string[]) entry.keywords.push(kw.toLowerCase());
    if (a.category) entry.categories.push((a.category as string).toLowerCase());
    if (a.location) entry.locations.push((a.location as string).toLowerCase());
  }

  // Score a job for a user's criteria (higher = better match)
  const scoreJob = (
    job: any,
    { keywords, categories }: { keywords: string[]; categories: string[]; locations: string[] }
  ): number => {
    let score = 0;
    const titleLower = (job.title as string).toLowerCase();
    const catLower   = ((job.category as string) ?? '').toLowerCase();
    const skills     = ((job.required_skills as string[]) ?? []).map((s: string) => s.toLowerCase());

    if (categories.includes(catLower)) score += 10;
    for (const kw of keywords) {
      if (titleLower.includes(kw)) score += 5;
      if (skills.some((s: string) => s.includes(kw) || kw.includes(s))) score += 3;
    }
    return score;
  };

  // ── 4. Fetch push subscriptions for daily-alert users ───────────────────
  const userIds = [...alertsByUser.keys()];
  const { data: allSubs } = await admin
    .from('push_subscriptions')
    .select('id, user_id, endpoint, subscription')
    .in('user_id', userIds);

  const subsByUser = new Map<string, any[]>();
  for (const sub of (allSubs ?? []) as any[]) {
    if (!subsByUser.has(sub.user_id)) subsByUser.set(sub.user_id, []);
    subsByUser.get(sub.user_id)!.push(sub);
  }

  // ── 5. Build and send digest per user ────────────────────────────────────
  let totalPushed = 0;
  let totalRemoved = 0;
  let usersNotified = 0;

  for (const [userId, criteria] of alertsByUser.entries()) {
    const subs = subsByUser.get(userId);
    if (!subs || subs.length === 0) continue; // no push device registered

    // Score and rank jobs, take top 3
    const scored = (recentJobs as any[])
      .map(job => ({ job, score: scoreJob(job, criteria) }))
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score || new Date(b.job.created_at).getTime() - new Date(a.job.created_at).getTime())
      .slice(0, 3)
      .map(({ job }) => job);

    if (scored.length === 0) continue; // no matches for this user today

    // Build push body — list job titles
    const titlesList = scored.map((j: any, i: number) => `${i + 1}. ${j.title}`).join(' · ');
    const bodyText   = scored.length === 1
      ? `Today's top match: ${scored[0].title} in ${scored[0].location ?? 'India'}`
      : `${scored.length} new matches: ${titlesList}`;

    // Link to jobs page filtered by first match's category
    const url = scored[0]?.category
      ? `/jobs?category=${encodeURIComponent(scored[0].category)}`
      : '/jobs';

    const payload = JSON.stringify({
      title: `Your daily job digest — ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`,
      body:  bodyText,
      url,
      tag:   `daily-digest-${new Date().toISOString().slice(0, 10)}`,
    });

    // Send to all devices for this user
    let sentAtLeastOne = false;
    for (const sub of subs) {
      try {
        await webPush.sendNotification(sub.subscription as webPush.PushSubscription, payload);
        totalPushed += 1;
        sentAtLeastOne = true;
      } catch (err: any) {
        const status = err.statusCode || err.status || 0;
        if (status === 410 || status === 404) {
          await admin.from('push_subscriptions').delete().eq('id', sub.id);
          totalRemoved += 1;
        } else {
          console.error(`Push failed user=${userId} sub=${sub.id}:`, err.message);
        }
      }
    }
    if (sentAtLeastOne) usersNotified += 1;
  }

  console.log(`daily-push-digest: users=${usersNotified} pushed=${totalPushed} removed=${totalRemoved}`);

  return new Response(
    JSON.stringify({ ok: true, users: usersNotified, pushed: totalPushed, removed: totalRemoved }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  );
});
