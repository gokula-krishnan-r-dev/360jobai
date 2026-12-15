import { serve } from "https://deno.land/std/http/server.ts";

serve(async (req: Request): Promise<Response> => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });

  let prompt: string;
  let model_name: string | undefined;
  let negative_prompt: string | undefined;
  let cfg_scale: number | undefined;
  let aspect_ratio: string | undefined;
  let duration: string | undefined;
  let external_task_id: string | undefined;
  try {
    const body = await req.json();
    prompt = body.prompt;
    if (!prompt) throw new Error("Missing prompt");
    model_name       = body.model_name;
    negative_prompt  = body.negative_prompt;
    cfg_scale        = body.cfg_scale;
    aspect_ratio     = body.aspect_ratio;
    duration         = body.duration;
    external_task_id = body.external_task_id;
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request body" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const apiKey = Deno.env.get("INTEGRATIONS_API_KEY");
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Server configuration error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const requestBody: Record<string, unknown> = { prompt };
  if (model_name)              requestBody.model_name       = model_name;
  if (negative_prompt)         requestBody.negative_prompt  = negative_prompt;
  if (cfg_scale !== undefined) requestBody.cfg_scale        = cfg_scale;
  if (aspect_ratio)            requestBody.aspect_ratio     = aspect_ratio;
  if (duration)                requestBody.duration         = duration;
  if (external_task_id)        requestBody.external_task_id = external_task_id;

  const upstream = await fetch(
    "https://app-cngywefmqxvl-api-qYGWo8XA7JVY.gateway.appmedo.com/v1/videos/text2video",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Gateway-Authorization": `Bearer ${apiKey}` },
      body: JSON.stringify(requestBody),
    }
  );

  if (upstream.status === 429 || upstream.status === 402) {
    const errText = await upstream.text();
    return new Response(errText, { status: upstream.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: `Upstream error: ${upstream.status}` }), {
      status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const data = await upstream.json();
  return new Response(JSON.stringify(data), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
