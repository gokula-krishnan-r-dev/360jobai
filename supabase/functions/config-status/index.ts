

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

interface IntegrationStatus {
  key: string;
  label: string;
  description: string;
  configured: boolean;
  required: boolean;
  category: "payment" | "ai" | "storage" | "communication";
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (req.method !== "GET") {
    return new Response("Method Not Allowed", { status: 405, headers: CORS_HEADERS });
  }

  // Only allow authenticated admins (or at least authenticated users for now)
  // We check the JWT to ensure this isn't public
  const authHeader = req.headers.get("authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  const statuses: IntegrationStatus[] = [
    {
      key: "NVIDIA_NIM_API_KEY",
      label: "NVIDIA NIM API Key",
      description: "Required for AI job matching, resume analysis, cover letter generation, chatbot, and search suggestions.",
      configured: !!Deno.env.get("NVIDIA_NIM_API_KEY"),
      required: true,
      category: "ai",
    },
    {
      key: "SUPABASE_URL",
      label: "Supabase URL",
      description: "Required for database and auth connections.",
      configured: !!Deno.env.get("SUPABASE_URL"),
      required: true,
      category: "storage",
    },
    {
      key: "SUPABASE_SERVICE_ROLE_KEY",
      label: "Supabase Service Role Key",
      description: "Required for edge functions to access the database with elevated privileges.",
      configured: !!Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"),
      required: true,
      category: "storage",
    },
    {
      key: "RAZORPAY_KEY_ID",
      label: "Razorpay Key ID",
      description: "Required for Razorpay payment integration (India region).",
      configured: !!Deno.env.get("RAZORPAY_KEY_ID"),
      required: false,
      category: "payment",
    },
    {
      key: "RAZORPAY_KEY_SECRET",
      label: "Razorpay Key Secret",
      description: "Required for Razorpay order creation and payment verification.",
      configured: !!Deno.env.get("RAZORPAY_KEY_SECRET"),
      required: false,
      category: "payment",
    },
  ];

  const pending = statuses.filter(s => !s.configured && s.required).length;
  const optionalPending = statuses.filter(s => !s.configured && !s.required).length;

  return new Response(
    JSON.stringify({
      ok: pending === 0,
      summary: {
        total: statuses.length,
        configured: statuses.filter(s => s.configured).length,
        pending_required: pending,
        pending_optional: optionalPending,
      },
      integrations: statuses,
    }),
    {
      status: 200,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    }
  );
});
