import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// NVIDIA NIM — OpenAI-compatible endpoint
const NIM_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const NIM_MODEL = 'nvidia/gpt-oss-120b';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // Rate limit: 30 auto-replies per IP per 5 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("chat-auto-reply", 30, 300))) {
    return rateLimitResponse(corsHeaders);
  }

  try {
    const { conversation_id, message_content, employer_id, context } = await req.json() as {
      conversation_id: string;
      message_content: string;
      employer_id: string;
      context?: { role?: string; company_name?: string; job_title?: string };
    };

    if (!conversation_id || !message_content || !employer_id) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      })
    }

    const nimApiKey = Deno.env.get('NVIDIA_NIM_API_KEY');
    if (!nimApiKey) {
      return new Response(JSON.stringify({ error: 'Server configuration error: NIM key missing' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Build context-aware system prompt
    const companyCtx = context?.company_name ? `You represent ${context.company_name}.` : 'You represent a hiring company on a job portal.';
    const jobCtx = context?.job_title ? ` The conversation is about the role: ${context.job_title}.` : '';

    const systemPrompt = `You are a professional hiring assistant responding on behalf of an employer on a job portal. ${companyCtx}${jobCtx}
Keep replies short (2–3 sentences), warm, and professional. Never make promises about hiring decisions. Do not invent specific dates or salaries unless they were mentioned. Always end on an encouraging note.`;

    const nim = await fetch(NIM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${nimApiKey}`,
      },
      body: JSON.stringify({
        model: NIM_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message_content },
        ],
        max_tokens: 200,
        temperature: 0.7,
        stream: false,
      }),
    });

    let replyContent: string;

    if (!nim.ok) {
      console.error('NIM error:', nim.status, await nim.text().catch(() => ''));
      // Graceful fallback — still insert a sensible reply rather than failing silently
      replyContent = "Thank you for your message! Our hiring team has received it and will get back to you shortly.";
    } else {
      const nimJson = await nim.json();
      replyContent = (nimJson?.choices?.[0]?.message?.content ?? '').trim()
        || "Thank you for your message! We'll review it and get back to you soon.";
    }

    // Initialize Supabase client with SERVICE_ROLE key to bypass RLS for bot insertion
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { error } = await supabaseAdmin.from('messages').insert({
      conversation_id,
      content: replyContent,
      sender_id: employer_id,
    });

    if (error) throw error;

    await supabaseAdmin
      .from('conversations')
      .update({ last_message_at: new Date().toISOString() })
      .eq('id', conversation_id);

    return new Response(JSON.stringify({ success: true, reply: replyContent }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 400,
    })
  }
})
