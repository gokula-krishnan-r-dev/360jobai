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

  try {
    const body = await req.json() as { jobId: string; broadcast?: boolean };
    const { jobId, broadcast = false } = body;
    if (!jobId) {
      return new Response(JSON.stringify({ error: 'Missing jobId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl   = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey    = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const vapidPublic   = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
    const vapidPrivate  = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
    const vapidSubject  = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@360jobai.com';

    if (!vapidPublic || !vapidPrivate) {
      console.error('VAPID keys not configured');
      return new Response(JSON.stringify({ error: 'VAPID keys not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    webPush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false },
    });

    // ── 1. Fetch job details ─────────────────────────────────────────────────
    const { data: job, error: jobErr } = await admin
      .from('jobs')
      .select('id, title, description, location, category, required_skills, employer_id')
      .eq('id', jobId)
      .eq('status', 'active')
      .single();

    if (jobErr || !job) {
      console.error('Job fetch error or not active:', jobErr);
      return new Response(JSON.stringify({ error: 'Job not found or inactive' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const jobTitle     = (job as any).title as string;
    const jobCategory  = ((job as any).category as string) ?? '';
    const jobLocation  = ((job as any).location as string) ?? 'India';
    const jobSkills    = ((job as any).required_skills as string[]) ?? [];
    const jobDesc      = ((job as any).description as string).toLowerCase();
    const employerId   = (job as any).employer_id as string;

    // Normalise for matching
    const titleLower = jobTitle.toLowerCase();
    const skillsLower = jobSkills.map((s: string) => s.toLowerCase());
    const categoryLower = jobCategory.toLowerCase();

    // ── 2. Collect target subscriptions ─────────────────────────────────────
    let subs: any[] | null = null;
    let matchedCount = 0;

    if (broadcast) {
      // Broadcast mode: send to ALL push subscribers (except the employer)
      const { data } = await admin
        .from('push_subscriptions')
        .select('id, endpoint, subscription, user_id')
        .neq('user_id', employerId);
      subs = data;
      matchedCount = subs?.length ?? 0;
    } else {
      // Targeted mode: only matched users (skill/alert overlap)
      const matchedUserIds = new Set<string>();

      // Path A: profile-based skill match
      const { data: seekers } = await admin
        .from('profiles')
        .select('id, skills')
        .eq('role', 'job_seeker')
        .neq('id', employerId)
        .not('skills', 'is', null);

      for (const seeker of (seekers ?? []) as any[]) {
        const profileSkills: string[] = (seeker.skills ?? []).map((s: string) => s.toLowerCase());
        if (profileSkills.length === 0) continue;
        const hasOverlap = profileSkills.some(ps =>
          skillsLower.includes(ps) || titleLower.includes(ps) ||
          categoryLower.includes(ps) || jobDesc.includes(ps)
        );
        if (hasOverlap) matchedUserIds.add(seeker.id);
      }

      // Path B: job_alerts match — keyword or category (instant frequency only)
      const { data: alerts } = await admin
        .from('job_alerts')
        .select('user_id, keywords, category')
        .eq('active', true)
        .eq('frequency', 'instant')
        .neq('user_id', employerId);

      for (const alert of (alerts ?? []) as any[]) {
        const alertKeywords: string[] = (alert.keywords ?? []).map((k: string) => k.toLowerCase());
        const alertCategory: string   = (alert.category ?? '').toLowerCase();
        const categoryMatch = alertCategory && alertCategory === categoryLower;
        const keywordMatch  = alertKeywords.some(kw =>
          titleLower.includes(kw) || jobDesc.includes(kw)
        );
        if (categoryMatch || keywordMatch) matchedUserIds.add(alert.user_id);
      }

      matchedCount = matchedUserIds.size;

      if (matchedUserIds.size === 0) {
        return new Response(JSON.stringify({ ok: true, matched: 0, pushed: 0 }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const { data } = await admin
        .from('push_subscriptions')
        .select('id, endpoint, subscription, user_id')
        .in('user_id', [...matchedUserIds]);
      subs = data;
    }

    if (!subs || subs.length === 0) {
      return new Response(JSON.stringify({ ok: true, matched: matchedCount, pushed: 0 }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // ── 3. Build push payload ────────────────────────────────────────────────
    const skillSnippet = jobSkills.slice(0, 3).join(', ');
    const bodyText = broadcast
      ? `${jobCategory} · ${jobLocation} — Apply now on 360JobAI!`
      : skillSnippet
        ? `${jobCategory} role in ${jobLocation} — ${skillSnippet}`
        : `${jobCategory} role in ${jobLocation} — apply now!`;

    const notifTitle = broadcast
      ? `🆕 New Job Posted: ${jobTitle}`
      : `New job match: ${jobTitle}`;

    const payload = JSON.stringify({
      title: notifTitle,
      body:  bodyText,
      url:   `/jobs/${jobId}`,
      tag:   `job-new-${jobId}`,
    });

    // ── 4. Send push notifications, clean up stale subs ─────────────────────
    let pushed = 0;
    let removed = 0;

    await Promise.all(
      (subs as any[]).map(async (sub) => {
        try {
          await webPush.sendNotification(
            sub.subscription as webPush.PushSubscription,
            payload
          );
          pushed += 1;
        } catch (err: any) {
          const status = err.statusCode || err.status || 0;
          if (status === 410 || status === 404) {
            await admin.from('push_subscriptions').delete().eq('id', sub.id);
            removed += 1;
          } else {
            console.error(`Push failed for sub ${sub.id}:`, err.message);
          }
        }
      })
    );

    console.log(`job-push-alert: job=${jobId} broadcast=${broadcast} matched=${matchedCount} pushed=${pushed} removed=${removed}`);

    // ── 5. Create in-app notification rows for all target users ─────────────
    // Collect distinct user_ids from the subs we attempted (broadcast) or matchedUserIds (targeted)
    const notifUserIds: string[] = [...new Set((subs as any[]).map((s) => s.user_id as string))];

    if (notifUserIds.length > 0) {
      const inAppBody = broadcast
        ? `${jobCategory} · ${jobLocation} — Check it out and apply now!`
        : skillSnippet
          ? `Matches your skills: ${skillSnippet}. ${jobCategory} role in ${jobLocation}.`
          : `${jobCategory} role in ${jobLocation} — matches your profile!`;

      const inAppRows = notifUserIds.map((uid) => ({
        user_id: uid,
        type: 'new_job',
        title: `New Job: ${jobTitle}`,
        message: inAppBody,
        link: `/jobs/${jobId}`,
      }));

      const { error: inAppErr } = await admin.from('notifications').insert(inAppRows);
      if (inAppErr) console.error('In-app notification insert error:', inAppErr.message);
      else console.log(`job-push-alert: in-app notifications inserted for ${inAppRows.length} users`);
    }

    return new Response(
      JSON.stringify({ ok: true, broadcast, matched: matchedCount, pushed, removed, in_app: notifUserIds.length }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('job-push-alert error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
