import { createClient } from "jsr:@supabase/supabase-js@2";

// Shared rate-limiter for all Supabase Edge Functions.
// Uses the rate_limit_buckets table + check_rate_limit() RPC (fixed-window counter).
//
// Usage:
//   const limiter = createRateLimiter(req);
//   const allowed = await limiter.check('register', 5, 900);   // 5 req / 15 min
//   if (!allowed) return rateLimitResponse();

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

/** Extract the best available identifier: authenticated user ID, then IP. */
function extractIdentifier(req: Request): string {
  // Try to get the user ID from the JWT in Authorization header
  const authHeader = req.headers.get("authorization") ?? "";
  if (authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.slice(7);
      const payloadB64 = token.split(".")[1];
      if (payloadB64) {
        const decoded = JSON.parse(atob(payloadB64));
        if (decoded?.sub) return `uid:${decoded.sub}`;
      }
    } catch {
      // Malformed JWT — fall through to IP
    }
  }
  // Fall back to IP address
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  return `ip:${ip}`;
}

export interface RateLimiter {
  /** Returns true if the request is allowed, false if blocked. */
  check(fnName: string, maxRequests: number, windowSeconds: number): Promise<boolean>;
}

export function createRateLimiter(req: Request): RateLimiter {
  const identifier = extractIdentifier(req);
  return {
    async check(fnName: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
      try {
        const key = `${fnName}:${identifier}`;
        const { data, error } = await supabase.rpc("check_rate_limit", {
          p_key: key,
          p_max: maxRequests,
          p_window_seconds: windowSeconds,
        });
        if (error) {
          // On DB error, fail open (allow the request) to avoid blocking legitimate traffic
          console.error("[rate-limiter] RPC error:", error.message);
          return true;
        }
        return data === true;
      } catch {
        return true; // fail open
      }
    },
  };
}

/** Standard 429 response with Retry-After header. */
export function rateLimitResponse(corsHeaders: Record<string, string> = {}): Response {
  return new Response(
    JSON.stringify({ error: "Too many requests. Please slow down and try again shortly." }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": "60",
        ...corsHeaders,
      },
    }
  );
}
