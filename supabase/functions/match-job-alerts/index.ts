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
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey   = Deno.env.get('RESEND_API_KEY');

    if (!resendKey) {
      console.error('RESEND_API_KEY not configured');
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Fetch the new job with employer profile
    const { data: job, error: jobErr } = await admin
      .from('jobs')
      .select('id, title, description, location, category, salary_min, salary_max, experience_level, created_at, profiles!employer_id(company_name)')
      .eq('id', jobId)
      .single();

    if (jobErr || !job) {
      console.error('Job fetch error:', jobErr);
      return new Response(JSON.stringify({ error: 'Job not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const jobTitle: string       = (job as any).title ?? '';
    const jobDesc: string        = ((job as any).description ?? '').toLowerCase();
    const jobCategory: string    = (job as any).category ?? '';
    const jobLocation: string    = (job as any).location ?? '';
    const companyName: string    = (job as any).profiles?.company_name ?? 'A company';
    const salaryMin: number|null = (job as any).salary_min ?? null;
    const salaryMax: number|null = (job as any).salary_max ?? null;

    const fmtSalary = (min: number|null, max: number|null) => {
      if (!min && !max) return null;
      const f = (n: number) => n >= 1000 ? `$${(n/1000).toFixed(0)}k` : `$${n}`;
      if (min && max) return `${f(min)} – ${f(max)} / year`;
      return min ? `${f(min)}+ / year` : `up to ${f(max!)} / year`;
    };
    const salaryStr = fmtSalary(salaryMin, salaryMax);

    // Fetch all active instant alerts
    const { data: alerts, error: alertErr } = await admin
      .from('job_alerts')
      .select('id, user_id, keywords, category, profiles!user_id(full_name, email)')
      .eq('active', true)
      .eq('frequency', 'instant');

    if (alertErr) {
      console.error('Alerts fetch error:', alertErr);
      return new Response(JSON.stringify({ error: 'Failed to fetch alerts' }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!alerts || alerts.length === 0) {
      return new Response(JSON.stringify({ ok: true, matched: 0 }), {
        status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const appUrl = req.headers.get('origin') || 'https://your-app.com';
    const jobUrl = `${appUrl}/jobs/${jobId}`;

    const matched: string[] = [];

    const sendEmail = async (to: string, name: string, matchedOn: string) => {
      const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>New Job Alert</title></head>
<body style="margin:0;padding:0;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0d1a;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#13132a;border-radius:12px;overflow:hidden;border:1px solid #2a2a4a;">
        <tr>
          <td style="background:linear-gradient(135deg,#6c2ef2,#4a1db0);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;">360<span style="color:#c084fc;">Job</span>AI</p>
            <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7);">🔔 New Job Alert</p>
          </td>
        </tr>
        <tr><td style="padding:32px;">
          <p style="margin:0 0 6px;font-size:15px;color:#e2e2f0;">Hi <strong>${name}</strong>,</p>
          <p style="margin:0 0 24px;font-size:13px;color:#a0a0c0;line-height:1.6;">A new job matching your alert <strong>"${matchedOn}"</strong> was just posted.</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e1e3a;border-radius:8px;border:1px solid #2a2a4a;margin-bottom:28px;">
            <tr><td style="padding:20px;">
              <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#7c7ca0;text-transform:uppercase;letter-spacing:0.8px;">New Opportunity</p>
              <p style="margin:0 0 14px;font-size:18px;font-weight:700;color:#e2e2f0;">${jobTitle}</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="padding:4px 0;">
                  <p style="margin:0;font-size:12px;color:#7c7ca0;">🏢 Company</p>
                  <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${companyName}</p>
                </td></tr>
                <tr><td style="padding:4px 0;">
                  <p style="margin:0;font-size:12px;color:#7c7ca0;">📍 Location</p>
                  <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${jobLocation}</p>
                </td></tr>
                <tr><td style="padding:4px 0;">
                  <p style="margin:0;font-size:12px;color:#7c7ca0;">📂 Category</p>
                  <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${jobCategory}</p>
                </td></tr>
                ${salaryStr ? `<tr><td style="padding:4px 0;">
                  <p style="margin:0;font-size:12px;color:#7c7ca0;">💰 Salary</p>
                  <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${salaryStr}</p>
                </td></tr>` : ''}
              </table>
            </td></tr>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center">
              <a href="${jobUrl}" style="display:inline-block;background:linear-gradient(135deg,#6c2ef2,#4a1db0);color:#fff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 32px;border-radius:8px;">View Job →</a>
            </td></tr>
          </table>
        </td></tr>
        <tr>
          <td style="padding:20px 32px;border-top:1px solid #2a2a4a;">
            <p style="margin:0;font-size:12px;color:#5a5a7a;text-align:center;">
              Manage your alerts at <a href="${appUrl}/alerts" style="color:#6c2ef2;text-decoration:none;">360JobAI Alerts</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: '360JobAI <notifications@360jobai.com>',
          to: [to],
          subject: `New Job Alert: ${jobTitle} at ${companyName}`,
          html,
        }),
      });
      if (!res.ok) console.error(`Resend error to ${to}:`, await res.text());
      else console.log(`Alert email sent to ${to}`);
    };

    const alertsToUpdate: string[] = [];
    const emailTasks: Promise<void>[] = [];

    for (const alert of (alerts as any[])) {
      const profile = alert.profiles;
      const email: string = profile?.email;
      const name: string  = profile?.full_name || 'Job Seeker';
      if (!email) continue;

      const keywords: string[] = (alert.keywords ?? []).map((k: string) => k.toLowerCase());
      const alertCategory: string = (alert.category ?? '').toLowerCase();

      // Match if category matches OR any keyword appears in title or description
      const categoryMatch = alertCategory && jobCategory.toLowerCase() === alertCategory;
      const keywordMatch  = keywords.length > 0 && keywords.some(kw =>
        jobTitle.toLowerCase().includes(kw) || jobDesc.includes(kw)
      );

      if (!categoryMatch && !keywordMatch) continue;

      const matchedOn = categoryMatch ? jobCategory : keywords.find(kw =>
        jobTitle.toLowerCase().includes(kw) || jobDesc.includes(kw)
      ) ?? 'your criteria';

      emailTasks.push(sendEmail(email, name, matchedOn));
      alertsToUpdate.push(alert.id);
      matched.push(email);
    }

    await Promise.all(emailTasks);

    // Update last_sent_at for matched alerts
    if (alertsToUpdate.length > 0) {
      await admin
        .from('job_alerts')
        .update({ last_sent_at: new Date().toISOString() })
        .in('id', alertsToUpdate);
    }

    return new Response(JSON.stringify({ ok: true, matched: matched.length }), {
      status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (err) {
    console.error('match-job-alerts error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
