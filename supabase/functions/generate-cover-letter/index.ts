import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// NVIDIA NIM — OpenAI-compatible streaming endpoint
const NIM_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const NIM_MODEL = 'nvidia/gpt-oss-120b';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  // Rate limit: 10 cover letter generations per user/IP per 5 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("generate-cover-letter", 10, 300))) {
    return rateLimitResponse(corsHeaders);
  }

  try {
    const nimApiKey = Deno.env.get('NVIDIA_NIM_API_KEY');
    if (!nimApiKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error: NIM key missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { resume, job } = await req.json() as {
      resume: Record<string, unknown>;
      job: Record<string, unknown>;
    };

    if (!resume || !job) {
      return new Response(JSON.stringify({ error: 'Missing resume or job data' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Distill key resume info for a concise prompt
    const resumeSummary = JSON.stringify({
      full_name: resume.full_name ?? null,
      summary: resume.summary ?? null,
      skills: resume.skills ?? [],
      work_experience: (resume.work_experience as unknown[]) ?? [],
      education: (resume.education as unknown[]) ?? [],
      certifications: (resume.certifications as unknown[]) ?? [],
    }, null, 2);

    const jobSummary = JSON.stringify({
      title: job.title ?? '',
      company: (job.profiles as Record<string, unknown>)?.company_name ?? job.company_name ?? '',
      location: job.location ?? '',
      category: job.category ?? '',
      experience_level: job.experience_level ?? '',
      description: job.description ?? '',
      requirements: job.requirements ?? '',
    }, null, 2);

    const userPrompt = `Write a tailored, compelling cover letter for the following job application.

**Candidate Resume:**
\`\`\`json
${resumeSummary}
\`\`\`

**Job Posting:**
\`\`\`json
${jobSummary}
\`\`\`

**Instructions:**
- Write a complete, professional cover letter (3–4 paragraphs)
- Open with a strong hook that references the specific company and role
- Highlight 2–3 of the candidate's most relevant skills/experiences that directly match the job requirements
- Quantify achievements from the resume wherever possible
- Show genuine enthusiasm for the company/role without being generic
- Close with a clear call to action
- Use professional but warm tone
- Address it to "Hiring Manager" if no specific name is available
- Use the candidate's name from the resume in the sign-off; if unavailable use "[Your Name]"
- Keep it to one page (300–400 words)
- Output ONLY the cover letter text — no extra commentary, no markdown headers, just the letter itself`;

    const upstream = await fetch(NIM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${nimApiKey}`,
      },
      body: JSON.stringify({
        model: NIM_MODEL,
        messages: [
          {
            role: 'system',
            content: 'You are an expert career coach and professional writer. Output only the cover letter text with no extra commentary.',
          },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 1024,
        temperature: 0.6,
        stream: true,
      }),
    });

    if (upstream.status === 429) {
      return new Response(JSON.stringify({ error: 'Too many requests — please wait and try again.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (upstream.status === 402) {
      return new Response(JSON.stringify({ error: 'Service temporarily unavailable. Please try again later.' }), {
        status: 402,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text().catch(() => '');
      console.error('NIM upstream error:', upstream.status, errText);
      return new Response(
        JSON.stringify({ error: `Upstream error: ${upstream.status}` }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    // Stream OpenAI-compatible SSE directly to the client
    return new Response(upstream.body, {
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('generate-cover-letter error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
