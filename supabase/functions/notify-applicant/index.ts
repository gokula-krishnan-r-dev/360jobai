import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const NOTIFIED_STATUSES = new Set(['shortlisted', 'rejected']);

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicationId, newStatus } = await req.json() as {
      applicationId: string;
      newStatus: string;
    };

    if (!applicationId || !newStatus) {
      return new Response(JSON.stringify({ error: 'Missing applicationId or newStatus' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Only send for shortlisted / rejected
    if (!NOTIFIED_STATUSES.has(newStatus)) {
      return new Response(JSON.stringify({ ok: true, skipped: 'status_not_notified' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey = Deno.env.get('RESEND_API_KEY');

    if (!resendKey) {
      console.error('RESEND_API_KEY not configured');
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Fetch application with job + employer profile + applicant profile
    const { data: app, error: appErr } = await admin
      .from('applications')
      .select(`
        id, status, applicant_id,
        jobs!job_id(
          id, title, location, category,
          profiles!employer_id(company_name, full_name)
        ),
        profiles!applicant_id(id, full_name, email)
      `)
      .eq('id', applicationId)
      .single();

    if (appErr || !app) {
      console.error('Application fetch error:', appErr);
      return new Response(JSON.stringify({ error: 'Application not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const job = (app as any).jobs as {
      id: string;
      title: string;
      location: string;
      category: string;
      profiles: { company_name?: string; full_name?: string } | null;
    } | null;

    const applicant = (app as any).profiles as {
      id: string;
      full_name?: string;
      email?: string;
    } | null;

    const seekerEmail = applicant?.email;
    const seekerName = applicant?.full_name || 'there';
    const jobTitle = job?.title || 'the position';
    const jobLocation = job?.location || '';
    const companyName = job?.profiles?.company_name || job?.profiles?.full_name || 'the company';
    const isShortlisted = newStatus === 'shortlisted';

    if (!seekerEmail) {
      console.warn('Seeker email not found for application', applicationId);
      return new Response(JSON.stringify({ ok: true, skipped: 'no_seeker_email' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const appUrl = req.headers.get('origin') || 'https://your-app.com';
    const applicationsUrl = `${appUrl}/applications`;

    // Status-specific copy
    const statusLabel = isShortlisted ? '🎉 You\'ve Been Shortlisted!' : 'Application Update';
    const accentColor = isShortlisted ? '#22c55e' : '#f59e0b';
    const badgeBg = isShortlisted ? '#052e16' : '#1c1008';
    const badgeText = isShortlisted ? '#4ade80' : '#fbbf24';
    const statusBadge = isShortlisted ? 'Shortlisted ✓' : 'Not Moving Forward';

    const bodyIntro = isShortlisted
      ? `Great news! Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been reviewed and you've been <strong style="color:#4ade80;">shortlisted</strong> for the next stage.`
      : `Thank you for applying for <strong>${jobTitle}</strong> at <strong>${companyName}</strong>. After careful review, the employer has decided not to move forward with your application at this time.`;

    const bodyOutro = isShortlisted
      ? `The employer may reach out to you directly to arrange the next steps. Make sure your profile and contact details are up to date.`
      : `Don't be discouraged — the right opportunity is out there. Keep exploring and applying to roles that match your skills.`;

    const ctaLabel = isShortlisted ? 'View My Applications' : 'Browse More Jobs';
    const ctaUrl = isShortlisted ? applicationsUrl : `${appUrl}/jobs`;

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${statusLabel}</title>
</head>
<body style="margin:0;padding:0;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0d1a;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#13132a;border-radius:12px;overflow:hidden;border:1px solid #2a2a4a;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#6c2ef2,#4a1db0);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">360<span style="color:#c084fc;">Job</span>AI</p>
            <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7);">Application Status Update</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 8px;font-size:16px;color:#e2e2f0;">Hi <strong>${seekerName}</strong>,</p>
            <p style="margin:0 0 24px;font-size:14px;color:#a0a0c0;line-height:1.6;">${bodyIntro}</p>

            <!-- Job card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e1e3a;border-radius:8px;border:1px solid #2a2a4a;margin-bottom:20px;">
              <tr><td style="padding:20px;">
                <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#7c7ca0;text-transform:uppercase;letter-spacing:0.8px;">Position</p>
                <p style="margin:0 0 12px;font-size:17px;font-weight:700;color:#e2e2f0;">${jobTitle}</p>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td width="50%" style="padding:4px 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">🏢 Company</p>
                      <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${companyName}</p>
                    </td>
                    <td width="50%" style="padding:4px 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">📍 Location</p>
                      <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${jobLocation}</p>
                    </td>
                  </tr>
                </table>
                <!-- Status badge -->
                <table cellpadding="0" cellspacing="0" style="margin-top:16px;">
                  <tr><td style="background:${badgeBg};border:1px solid ${accentColor};border-radius:6px;padding:6px 14px;">
                    <p style="margin:0;font-size:13px;font-weight:600;color:${badgeText};">${statusBadge}</p>
                  </td></tr>
                </table>
              </td></tr>
            </table>

            <p style="margin:0 0 28px;font-size:14px;color:#a0a0c0;line-height:1.6;">${bodyOutro}</p>

            <!-- CTA -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center">
                <a href="${ctaUrl}" style="display:inline-block;background:linear-gradient(135deg,#6c2ef2,#4a1db0);color:#fff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 32px;border-radius:8px;">
                  ${ctaLabel} →
                </a>
              </td></tr>
            </table>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 32px;border-top:1px solid #2a2a4a;">
            <p style="margin:0;font-size:12px;color:#5a5a7a;text-align:center;">
              You're receiving this because you applied for a job on 360JobAI.<br/>
              <a href="${appUrl}" style="color:#6c2ef2;text-decoration:none;">Visit 360JobAI</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

    const emailSubject = isShortlisted
      ? `🎉 You've been shortlisted for ${jobTitle} at ${companyName}`
      : `Application update: ${jobTitle} at ${companyName}`;

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: '360JobAI <notifications@360jobai.com>',
        to: [seekerEmail],
        subject: emailSubject,
        html,
      }),
    });

    if (!emailRes.ok) {
      const errBody = await emailRes.text();
      console.error('Resend error:', errBody);
      return new Response(JSON.stringify({ error: 'Failed to send email', detail: errBody }), {
        status: 502,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const result = await emailRes.json();
    console.log('Applicant notification sent, id:', result.id, 'status:', newStatus);

    return new Response(JSON.stringify({ ok: true, emailId: result.id }), {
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
