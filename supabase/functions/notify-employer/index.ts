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
    const { jobId, applicantId } = await req.json() as { jobId: string; applicantId: string };

    if (!jobId || !applicantId) {
      return new Response(JSON.stringify({ error: 'Missing jobId or applicantId' }), {
        status: 400,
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

    // Fetch job + employer profile in parallel
    const [jobRes, applicantRes] = await Promise.all([
      admin
        .from('jobs')
        .select('id, title, location, category, employer_id, profiles!employer_id(id, full_name, company_name, email)')
        .eq('id', jobId)
        .single(),
      admin
        .from('profiles')
        .select('id, full_name, email')
        .eq('id', applicantId)
        .single(),
    ]);

    if (jobRes.error || !jobRes.data) {
      console.error('Job fetch error:', jobRes.error);
      return new Response(JSON.stringify({ error: 'Job not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const job = jobRes.data as {
      id: string;
      title: string;
      location: string;
      category: string;
      employer_id: string;
      profiles: { id: string; full_name: string | null; company_name: string | null; email: string } | null;
    };

    const applicant = applicantRes.data as { id: string; full_name: string | null; email: string } | null;

    const employerEmail = job.profiles?.email;
    const employerName = job.profiles?.company_name || job.profiles?.full_name || 'Employer';
    const applicantName = applicant?.full_name || applicant?.email || 'A candidate';
    const applicantEmail = applicant?.email || '';
    const jobTitle = job.title;
    const jobLocation = job.location;
    const jobCategory = job.category;

    if (!employerEmail) {
      console.warn('Employer email not found for job', jobId);
      return new Response(JSON.stringify({ ok: true, skipped: 'no_employer_email' }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const appUrl = req.headers.get('origin') || 'https://your-app.com';
    const reviewUrl = `${appUrl}/employer/jobs`;

    // Build the HTML email
    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Application — ${jobTitle}</title>
</head>
<body style="margin:0;padding:0;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0d1a;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#13132a;border-radius:12px;overflow:hidden;border:1px solid #2a2a4a;">
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#6c2ef2,#4a1db0);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">360<span style="color:#c084fc;">Job</span>AI</p>
            <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7);">New Application Received</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            <p style="margin:0 0 8px;font-size:16px;color:#e2e2f0;">Hi <strong>${employerName}</strong>,</p>
            <p style="margin:0 0 24px;font-size:14px;color:#a0a0c0;line-height:1.6;">
              Someone just applied to your job posting. Here are the details:
            </p>

            <!-- Job details card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e1e3a;border-radius:8px;border:1px solid #2a2a4a;margin-bottom:20px;">
              <tr><td style="padding:20px;">
                <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#7c7ca0;text-transform:uppercase;letter-spacing:0.8px;">Position Applied For</p>
                <p style="margin:0 0 16px;font-size:17px;font-weight:700;color:#e2e2f0;">${jobTitle}</p>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td width="50%" style="padding:4px 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">📍 Location</p>
                      <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${jobLocation}</p>
                    </td>
                    <td width="50%" style="padding:4px 0;">
                      <p style="margin:0;font-size:12px;color:#7c7ca0;">🏷 Category</p>
                      <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${jobCategory}</p>
                    </td>
                  </tr>
                </table>
              </td></tr>
            </table>

            <!-- Applicant card -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e1e3a;border-radius:8px;border:1px solid #2a2a4a;margin-bottom:28px;">
              <tr><td style="padding:20px;">
                <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#7c7ca0;text-transform:uppercase;letter-spacing:0.8px;">Applicant</p>
                <p style="margin:0 0 4px;font-size:16px;font-weight:600;color:#e2e2f0;">${applicantName}</p>
                <p style="margin:0;font-size:13px;color:#7c7ca0;">${applicantEmail}</p>
              </td></tr>
            </table>

            <!-- CTA button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr><td align="center">
                <a href="${reviewUrl}" style="display:inline-block;background:linear-gradient(135deg,#6c2ef2,#4a1db0);color:#fff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 32px;border-radius:8px;">
                  Review Application →
                </a>
              </td></tr>
            </table>
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:20px 32px;border-top:1px solid #2a2a4a;">
            <p style="margin:0;font-size:12px;color:#5a5a7a;text-align:center;">
              You're receiving this because you're an employer on 360JobAI.<br/>
              <a href="${appUrl}" style="color:#6c2ef2;text-decoration:none;">Visit 360JobAI</a>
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
        to: [employerEmail],
        subject: `New Application: ${applicantName} applied for ${jobTitle}`,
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
    console.log('Email sent, id:', result.id);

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
