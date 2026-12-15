import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// NVIDIA NIM — OpenAI-compatible endpoint
const NIM_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const NIM_MODEL = "nvidia/gpt-oss-120b";

interface JobInput {
  id: string;
  title: string;
  description: string;
  requirements: string | null;
  category: string;
  experience_level: string;
  location: string;
  salary_min: number | null;
  salary_max: number | null;
}

interface ProfileInput {
  full_name: string | null;
  skills: string[];
  experience_years: number;
  desired_role: string | null;
  desired_salary_min: number | null;
  desired_salary_max: number | null;
  location: string | null;
  bio: string | null;
}

interface ResumeInput {
  title: string | null;
  summary: string | null;
  skills: string[];
  work_experience: Array<{
    title: string;
    company: string;
    description: string;
    current: boolean;
    start_date: string;
    end_date: string | null;
  }>;
  education: Array<{
    degree: string;
    field: string;
    institution: string;
  }>;
  certifications: Array<{ name: string; issuer: string }>;
}

interface MatchResult {
  job_id: string;
  score: number;
  reason: string;
  highlights: string[];
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
  }

  // Rate limit: 20 AI job-match requests per user/IP per 5 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("ai-job-match", 20, 300))) {
    return rateLimitResponse(CORS_HEADERS);
  }

  let profile: ProfileInput;
  let resume: ResumeInput | null;
  let jobs: JobInput[];

  try {
    const body = await req.json();
    profile = body.profile;
    resume = body.resume ?? null;
    jobs = body.jobs;
    if (!profile || !Array.isArray(jobs) || jobs.length === 0) {
      throw new Error("Missing required fields: profile and jobs");
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 400,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const nimApiKey = Deno.env.get("NVIDIA_NIM_API_KEY");
  if (!nimApiKey) {
    return new Response(JSON.stringify({ error: "Server configuration error: NIM key missing" }), {
      status: 500,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  // Build a rich candidate context string
  const skillsAll = Array.from(
    new Set([...(profile.skills ?? []), ...(resume?.skills ?? [])])
  ).filter(Boolean);

  const workSummary = resume?.work_experience?.slice(0, 4)
    .map(w => `${w.title} at ${w.company} (${w.start_date}–${w.end_date ?? "present"}): ${w.description?.slice(0, 120)}`)
    .join("\n") ?? "No work history provided.";

  const eduSummary = resume?.education?.slice(0, 3)
    .map(e => `${e.degree} in ${e.field} at ${e.institution}`)
    .join("; ") ?? "";

  const certSummary = resume?.certifications?.slice(0, 5)
    .map(c => `${c.name} (${c.issuer})`)
    .join(", ") ?? "";

  const candidateBlock = `
CANDIDATE PROFILE:
- Skills: ${skillsAll.length ? skillsAll.join(", ") : "Not specified"}
- Years of experience: ${profile.experience_years ?? 0}
- Desired role: ${profile.desired_role ?? "Open"}
- Location preference: ${profile.location ?? "Flexible"}
- Desired salary range: ${profile.desired_salary_min ? `$${profile.desired_salary_min}–$${profile.desired_salary_max}` : "Flexible"}
- Bio/Summary: ${profile.bio ?? resume?.summary ?? "Not provided"}

WORK HISTORY:
${workSummary}

EDUCATION: ${eduSummary || "Not provided"}
CERTIFICATIONS: ${certSummary || "None"}`.trim();

  const jobsBlock = jobs.map((j, i) =>
    `JOB ${i + 1} (id: ${j.id}):
Title: ${j.title}
Category: ${j.category} | Level: ${j.experience_level} | Location: ${j.location}
Salary: ${j.salary_min ? `$${j.salary_min}–$${j.salary_max}` : "Not disclosed"}
Description: ${j.description?.slice(0, 300)}
Requirements: ${j.requirements?.slice(0, 200) ?? "Not specified"}`
  ).join("\n\n");

  const requestBody = {
    model: NIM_MODEL,
    messages: [
      {
        role: "system",
        content: "You are an expert AI job-matching engine. Respond ONLY with valid JSON — no markdown fences, no extra text.",
      },
      {
        role: "user",
        content: `Analyze how well the candidate matches each job.

${candidateBlock}

JOBS TO EVALUATE:
${jobsBlock}

For EACH job, output a match score from 0–100 and a concise reason (1–2 sentences) explaining the fit or gaps. Also list up to 3 brief highlight tags (e.g., "Skills match", "Location fit", "Salary aligned", "Level mismatch", "Missing experience").

Respond ONLY with valid JSON in this exact structure:
{
  "results": [
    {
      "job_id": "<exact id from input>",
      "score": <integer 0-100>,
      "reason": "<1-2 sentence explanation>",
      "highlights": ["<tag1>", "<tag2>", "<tag3>"]
    }
  ]
}`,
      },
    ],
    max_tokens: 2048,
    temperature: 0.2,
    stream: true,  // enable streaming
  };

  let raw: Response;
  try {
    raw = await fetch(NIM_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${nimApiKey}`,
      },
      body: JSON.stringify(requestBody),
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Failed to reach AI service" }), {
      status: 502,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  if (!raw.ok) {
    const errText = await raw.text();
    console.error("NIM upstream error:", raw.status, errText);
    return new Response(errText, {
      status: raw.status,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  if (!raw.body) {
    return new Response(JSON.stringify({ error: "No response body from AI service" }), {
      status: 502,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  // Collect full streamed text, then emit individual job results as they complete
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  (async () => {
    const writer = writable.getWriter();
    const reader = raw.body!.getReader();
    let accumulated = "";
    const emitted = new Set<string>();

    const tryEmitResults = async () => {
      // Extract JSON array content between "results": [ ... ]
      const match = accumulated.match(/"results"\s*:\s*\[([^]*)/);
      if (!match) return;
      const arrayChunk = match[1];

      // Find each complete result object
      let depth = 0;
      let objStart = -1;
      for (let i = 0; i < arrayChunk.length; i++) {
        const c = arrayChunk[i];
        if (c === "{") { if (depth === 0) objStart = i; depth++; }
        else if (c === "}") {
          depth--;
          if (depth === 0 && objStart !== -1) {
            const objStr = arrayChunk.slice(objStart, i + 1);
            try {
              const result = JSON.parse(objStr);
              if (result.job_id && !emitted.has(result.job_id)) {
                emitted.add(result.job_id);
                const sseEvent = `data: ${JSON.stringify(result)}\n\n`;
                await writer.write(encoder.encode(sseEvent));
              }
            } catch { /* partial object — skip */ }
            objStart = -1;
          }
        }
      }
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        // Parse OpenAI SSE delta chunks
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6).trim();
          if (payload === "[DONE]") continue;
          try {
            const parsed = JSON.parse(payload);
            const delta = parsed?.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              accumulated += delta;
              await tryEmitResults();
            }
          } catch { /* partial line — skip */ }
        }
      }
      // Final flush after stream completes
      await tryEmitResults();
    } finally {
      await writer.write(encoder.encode("data: [DONE]\n\n"));
      await writer.close();
    }
  })();

  return new Response(readable, {
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
});
