import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { jobId } = await req.json() as { jobId: string };
    if (!jobId) {
      return new Response(JSON.stringify({ error: 'Missing jobId' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey = Deno.env.get('RESEND_API_KEY');

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Fetch job + employer info
    const { data: job, error: jobErr } = await admin
      .from('jobs')
      .select('id, title, location, category, salary_min, salary_max, experience_level, employer_id, profiles!employer_id(id, company_name, full_name, avatar_url)')
      .eq('id', jobId)
      .single();

    if (jobErr || !job) {
      console.error('Job fetch error:', jobErr);
      return new Response(JSON.stringify({ error: 'Job not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const employer = (job as { profiles: { company_name: string | null; full_name: string | null } | null }).profiles;
    const companyName = employer?.company_name || employer?.full_name || 'A company';

    // Fetch all followers of this employer with their emails
    const { data: follows, error: followErr } = await admin
      .from('company_follows')
      .select('follower_id, profiles!follower_id(id, full_name, email)')
      .eq('employer_id', job.employer_id);

    if (followErr) {
      console.error('Follows fetch error:', followErr);
      return new Response(JSON.stringify({ error: 'Failed to fetch followers' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!follows || follows.length === 0) {
      return new Response(JSON.stringify({ ok: true, notified: 0 }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!resendKey) {
      console.warn('RESEND_API_KEY not configured — skipping emails');
      return new Response(JSON.stringify({ ok: true, notified: 0, skipped: 'no_resend_key' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const appUrl = req.headers.get('origin') || 'https://your-app.com';
    const jobUrl = `${appUrl}/jobs/${job.id}`;
    const companyUrl = `${appUrl}/company/${job.employer_id}`;

    const formatSalary = (min: number | null, max: number | null) => {
      if (!min && !max) return null;
      const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(0)}k` : `$${n}`;
      if (min && max) return `${fmt(min)} – ${fmt(max)}`;
      if (min) return `${fmt(min)}+`;
      return `up to ${fmt(max!)}`;
    };
    const salary = formatSalary(job.salary_min, job.salary_max);

    let notified = 0;
    const errors: string[] = [];

    // Send individual emails to each follower
    for (const follow of follows) {
      const follower = (follow as { profiles: { full_name: string | null; email: string } | null }).profiles;
      if (!follower?.email) continue;

      const firstName = follower.full_name?.split(' ')[0] || 'there';

      const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Job at ${companyName}</title>
</head>
<body style="margin:0;padding:0;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0d1a;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#13132a;border-radius:12px;overflow:hidden;border:1px solid #2a2a4a;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#6c2ef2,#4a1db0);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">360<span style="color:#c084fc;">Job</span>AI</p>
            <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7);">New Job Alert from a Company You Follow</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 8px;font-size:16px;color:#e2e2f0;">Hi <strong>${firstName}</strong> 👋</p>
            <p style="margin:0 0 24px;font-size:14px;color:#a0a0c0;line-height:1.6;">
              <strong style="color:#c084fc;">${companyName}</strong> just posted a new position you might be interested in:
            </p>

            <!-- Job card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e1e3a;border-radius:10px;border:1px solid #2a2a4a;margin-bottom:24px;">
              <tr><td style="padding:24px;">
                <p style="margin:0 0 6px;font-size:20px;font-weight:700;color:#e2e2f0;">${job.title}</p>
                <p style="margin:0 0 16px;font-size:14px;color:#7c7ca0;">${companyName}</p>
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                  <tr>
                    <td width="50%" style="padding:4px 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">📍 Location</p>
                      <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${job.location}</p>
                    </td>
                    <td width="50%" style="padding:4px 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">🏷 Category</p>
                      <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${job.category}</p>
                    </td>
                  </tr>
                  ${salary ? `
                  <tr>
                    <td colspan="2" style="padding:8px 0 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">💰 Salary</p>
                      <p style="margin:2px 0 0;font-size:14px;font-weight:600;color:#fbbf24;">${salary}</p>
                    </td>
                  </tr>` : ''}
                </table>
                <a href="${jobUrl}" style="display:inline-block;background:linear-gradient(135deg,#6c2ef2,#4a1db0);color:#fff;font-weight:600;font-size:13px;text-decoration:none;padding:10px 24px;border-radius:7px;">
                  View Job →
                </a>
              </td></tr>
            </table>

            <p style="margin:0 0 16px;font-size:13px;color:#7c7ca0;text-align:center;">
              You're following <strong style="color:#c084fc;">${companyName}</strong>.
              <a href="${companyUrl}" style="color:#6c2ef2;text-decoration:none;">View company profile</a>
            </p>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 32px;border-top:1px solid #2a2a4a;">
            <p style="margin:0;font-size:12px;color:#5a5a7a;text-align:center;">
              You received this because you follow ${companyName} on 360JobAI.<br/>
              <a href="${appUrl}/followed-companies" style="color:#6c2ef2;text-decoration:none;">Manage followed companies</a>
              &nbsp;·&nbsp;
              <a href="${appUrl}" style="color:#6c2ef2;text-decoration:none;">360JobAI</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: '360JobAI <notifications@360jobai.com>',
          to: [follower.email],
          subject: `New job at ${companyName}: ${job.title}`,
          html,
        }),
      });

      if (emailRes.ok) {
        notified++;
      } else {
        const errText = await emailRes.text();
        console.error(`Failed to notify ${follower.email}:`, errText);
        errors.push(follower.email);
      }
    }

    console.log(`Notified ${notified} followers for job ${jobId}`);
    return new Response(JSON.stringify({ ok: true, notified, errors }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
