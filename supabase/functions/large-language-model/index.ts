import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// NVIDIA NIM — OpenAI-compatible streaming endpoint
const NIM_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
// Primary model; fallback used if primary returns 404/model-not-found
const NIM_MODEL_PRIMARY  = "nvidia/llama-3.1-nemotron-ultra-253b-v1";
const NIM_MODEL_FALLBACK = "meta/llama-3.1-8b-instruct";

interface GeminiPart { text: string; }
interface GeminiContent { role: string; parts: GeminiPart[]; }

/** Convert Gemini contents[] format to OpenAI messages[] format */
function contentsToMessages(contents: GeminiContent[]): { role: string; content: string }[] {
  return contents.map(c => ({
    // Gemini uses "model", OpenAI uses "assistant"
    role: c.role === "model" ? "assistant" : c.role,
    content: c.parts.map(p => p.text ?? "").join(""),
  }));
}

async function callNIM(
  nimApiKey: string,
  messages: { role: string; content: string }[],
  model: string,
): Promise<Response> {
  return await fetch(NIM_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${nimApiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 2048,
      temperature: 0.7,
      stream: true,
    }),
  });
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
  }

  // Rate limit: 20 AI chat requests per user/IP per minute
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("large-language-model", 20, 60))) {
    return rateLimitResponse(CORS_HEADERS);
  }

  let contents: GeminiContent[];
  try {
    const body = await req.json();
    contents = body.contents;
    if (!Array.isArray(contents) || contents.length === 0) {
      throw new Error("Missing or empty contents");
    }
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const nimApiKey = Deno.env.get("NVIDIA_NIM_API_KEY");
  if (!nimApiKey) {
    console.error("[LLM] NVIDIA_NIM_API_KEY secret is not set");
    return new Response(JSON.stringify({ error: "Server configuration error: AI key not configured" }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const messages = contentsToMessages(contents);

  // Try primary model first, then fallback
  let upstream = await callNIM(nimApiKey, messages, NIM_MODEL_PRIMARY);

  // If primary model not found, retry with fallback
  if (upstream.status === 404 || upstream.status === 400) {
    const errText = await upstream.text().catch(() => "");
    console.warn(`[LLM] Primary model failed (${upstream.status}): ${errText.slice(0, 200)} — retrying with fallback`);
    upstream = await callNIM(nimApiKey, messages, NIM_MODEL_FALLBACK);
  }

  if (upstream.status === 429) {
    return new Response(JSON.stringify({ error: "Rate limit exceeded — please wait and try again." }), {
      status: 429,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  if (upstream.status === 401) {
    console.error("[LLM] NIM API key rejected (401) — check NVIDIA_NIM_API_KEY secret");
    return new Response(JSON.stringify({ error: "AI service authentication failed. Please contact support." }), {
      status: 502,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  if (upstream.status === 402) {
    return new Response(JSON.stringify({ error: "Service temporarily unavailable. Please try again later." }), {
      status: 402,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  if (!upstream.ok || !upstream.body) {
    const errText = await upstream.text().catch(() => "");
    console.error("[LLM] NIM upstream error:", upstream.status, errText.slice(0, 300));
    return new Response(
      JSON.stringify({ error: `AI service error (${upstream.status}). Please try again.` }),
      { status: 502, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }

  // Stream OpenAI-compatible SSE directly to the client
  return new Response(upstream.body, {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
