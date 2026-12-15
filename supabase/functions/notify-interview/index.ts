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
    const { bookingId } = await req.json() as { bookingId: string };
    if (!bookingId) {
      return new Response(JSON.stringify({ error: 'Missing bookingId' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const resendKey = Deno.env.get('RESEND_API_KEY');

    if (!resendKey) {
      console.error('RESEND_API_KEY not configured');
      return new Response(JSON.stringify({ error: 'Email service not configured' }), {
        status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Fetch full booking details in one query
    const { data: booking, error: bErr } = await admin
      .from('interview_bookings')
      .select(`
        id, status, seeker_notes, created_at,
        interview_slots!slot_id(
          id, start_time, end_time, notes,
          jobs!job_id(
            id, title,
            profiles!employer_id(company_name, full_name, email)
          )
        ),
        profiles!applicant_id(id, full_name, email)
      `)
      .eq('id', bookingId)
      .single();

    if (bErr || !booking) {
      console.error('Booking fetch error:', bErr);
      return new Response(JSON.stringify({ error: 'Booking not found' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const slot = (booking as any).interview_slots as any;
    const job = slot?.jobs as any;
    const employer = job?.profiles as any;
    const applicant = (booking as any).profiles as any;

    const seekerEmail: string = applicant?.email;
    const seekerName: string = applicant?.full_name || 'Applicant';
    const employerEmail: string = employer?.email;
    const employerName: string = employer?.company_name || employer?.full_name || 'the company';
    const jobTitle: string = job?.title || 'the position';
    const startTime: string = slot?.start_time;
    const endTime: string = slot?.end_time;

    const formatDt = (iso: string) =>
      new Date(iso).toLocaleString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
      });

    const startFormatted = startTime ? formatDt(startTime) : 'TBD';
    const endFormatted = endTime
      ? new Date(endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
      : '';

    const appUrl = req.headers.get('origin') || 'https://your-app.com';

    const buildEmail = (recipient: 'seeker' | 'employer') => {
      const toName = recipient === 'seeker' ? seekerName : employerName;
      const ctaUrl = recipient === 'seeker' ? `${appUrl}/applications` : `${appUrl}/employer/jobs`;
      const ctaLabel = recipient === 'seeker' ? 'View My Applications' : 'Review Applicants';
      const intro = recipient === 'seeker'
        ? `Your interview for <strong>${jobTitle}</strong> at <strong>${employerName}</strong> has been confirmed.`
        : `<strong>${seekerName}</strong> has booked an interview slot for <strong>${jobTitle}</strong>.`;

      return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>Interview Confirmed</title></head>
<body style="margin:0;padding:0;background:#0d0d1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0d1a;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#13132a;border-radius:12px;overflow:hidden;border:1px solid #2a2a4a;">
        <tr>
          <td style="background:linear-gradient(135deg,#6c2ef2,#4a1db0);padding:28px 32px;">
            <p style="margin:0;font-size:22px;font-weight:700;color:#fff;letter-spacing:-0.5px;">360<span style="color:#c084fc;">Job</span>AI</p>
            <p style="margin:8px 0 0;font-size:13px;color:rgba(255,255,255,0.7);">Interview Confirmed 🎉</p>
          </td>
        </tr>
        <tr><td style="padding:32px;">
          <p style="margin:0 0 8px;font-size:16px;color:#e2e2f0;">Hi <strong>${toName}</strong>,</p>
          <p style="margin:0 0 24px;font-size:14px;color:#a0a0c0;line-height:1.6;">${intro}</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#1e1e3a;border-radius:8px;border:1px solid #2a2a4a;margin-bottom:28px;">
            <tr><td style="padding:20px;">
              <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#7c7ca0;text-transform:uppercase;letter-spacing:0.8px;">Interview Details</p>
              <p style="margin:0 0 16px;font-size:17px;font-weight:700;color:#e2e2f0;">${jobTitle}</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="padding:6px 0;">
                    <p style="margin:0;font-size:12px;color:#7c7ca0;">📅 Date &amp; Time</p>
                    <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${startFormatted}${endFormatted ? ` – ${endFormatted}` : ''}</p>
                  </td>
                </tr>
                ${recipient === 'employer' ? `<tr><td style="padding:6px 0;">
                  <p style="margin:0;font-size:12px;color:#7c7ca0;">👤 Applicant</p>
                  <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${seekerName} (${seekerEmail})</p>
                </td></tr>` : `<tr><td style="padding:6px 0;">
                  <p style="margin:0;font-size:12px;color:#7c7ca0;">🏢 Company</p>
                  <p style="margin:2px 0 0;font-size:13px;color:#c0c0e0;">${employerName}</p>
                </td></tr>`}
              </table>
              <table cellpadding="0" cellspacing="0" style="margin-top:16px;">
                <tr><td style="background:#052e16;border:1px solid #22c55e;border-radius:6px;padding:6px 14px;">
                  <p style="margin:0;font-size:13px;font-weight:600;color:#4ade80;">✓ Confirmed</p>
                </td></tr>
              </table>
            </td></tr>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center">
              <a href="${ctaUrl}" style="display:inline-block;background:linear-gradient(135deg,#6c2ef2,#4a1db0);color:#fff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 32px;border-radius:8px;">${ctaLabel} →</a>
            </td></tr>
          </table>
        </td></tr>
        <tr>
          <td style="padding:20px 32px;border-top:1px solid #2a2a4a;">
            <p style="margin:0;font-size:12px;color:#5a5a7a;text-align:center;">
              You're receiving this from 360JobAI.<br/>
              <a href="${appUrl}" style="color:#6c2ef2;text-decoration:none;">Visit 360JobAI</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
    };

    const emails: Promise<void>[] = [];

    const send = async (to: string, subject: string, html: string) => {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: '360JobAI <notifications@360jobai.com>', to: [to], subject, html }),
      });
      if (!res.ok) {
        const err = await res.text();
        console.error(`Resend error to ${to}:`, err);
      } else {
        const r = await res.json();
        console.log(`Email sent to ${to}, id:`, r.id);
      }
    };

    if (seekerEmail) {
      emails.push(send(
        seekerEmail,
        `Interview confirmed: ${jobTitle} at ${employerName}`,
        buildEmail('seeker'),
      ));
    }
    if (employerEmail) {
      emails.push(send(
        employerEmail,
        `Interview booked by ${seekerName} for ${jobTitle}`,
        buildEmail('employer'),
      ));
    }

    await Promise.all(emails);

    return new Response(JSON.stringify({ ok: true }), {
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
