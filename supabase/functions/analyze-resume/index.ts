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

  // Rate limit: 10 resume analyses per user/IP per 5 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("analyze-resume", 10, 300))) {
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

    const { resume } = await req.json() as { resume: Record<string, unknown> };
    if (!resume) {
      return new Response(JSON.stringify({ error: 'Missing resume data' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const resumeText = JSON.stringify(resume, null, 2);

    const systemPrompt = `You are a professional career coach and resume expert. Analyze resumes and provide specific, actionable improvement suggestions in Markdown format. Be encouraging, specific, and reference actual content from the resume.`;

    const userPrompt = `Analyze the following resume data and provide improvement suggestions.

**Resume Data (JSON):**
\`\`\`json
${resumeText}
\`\`\`

Provide your analysis in this structured Markdown format:

## Overall Score
Give a score out of 10 with a one-sentence explanation.

## ✅ Strengths
List 2–3 things the resume does well.

## 🔧 Professional Summary
Specific tips to improve the summary/bio section (or note if it's missing).

## 💼 Work Experience
Specific tips for each role — focus on action verbs, quantifiable achievements, impact statements.

## 🎓 Education & Certifications
Tips or confirmation that this section is solid.

## 🛠 Skills
Suggest missing in-demand skills based on their experience, or flag if the list is too generic.

## 📈 ATS & Keywords
Identify missing industry keywords that would help pass Applicant Tracking Systems.

## 🏆 Top 3 Priority Actions
List the 3 most impactful improvements the candidate should make first.`;

    const upstream = await fetch(NIM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${nimApiKey}`,
      },
      body: JSON.stringify({
        model: NIM_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 2048,
        temperature: 0.4,
        stream: true,
      }),
    });

    if (upstream.status === 429) {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded — please wait and try again.' }), {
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
    console.error('analyze-resume error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
