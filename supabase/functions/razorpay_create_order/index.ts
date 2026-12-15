import { createClient } from "jsr:@supabase/supabase-js@2";
import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Server-authoritative plan definitions (amounts in paise)
const PLANS = {
  basic:          { name: "Starter Monthly",     totalPaise: 24000,   applications: 10,  bids: 5  },
  gold:           { name: "Professional Monthly",totalPaise: 72100,   applications: 50,  bids: 25 },
  premium:        { name: "Enterprise Monthly",  totalPaise: 240600,  applications: -1,  bids: -1 },
  basic_yearly:   { name: "Starter Yearly",      totalPaise: 239500,  applications: 10,  bids: 5  },
  gold_yearly:    { name: "Professional Yearly", totalPaise: 721000,  applications: 50,  bids: 25 },
  premium_yearly: { name: "Enterprise Yearly",   totalPaise: 2406000, applications: -1,  bids: -1 },
} as const;
type PlanKey = keyof typeof PLANS;

function ok(data: unknown): Response {
  return new Response(JSON.stringify({ code: "SUCCESS", data }), {
    status: 200,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}
function fail(msg: string, status = 200): Response {
  return new Response(JSON.stringify({ code: "FAIL", message: msg }), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return fail("Method not allowed", 405);

  // Rate limit: 10 order creation attempts per user/IP per 10 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("razorpay_create_order", 10, 600))) {
    return rateLimitResponse(corsHeaders);
  }

  try {
    // Parse body + validate credentials up front — fail fast before any DB work
    const { plan } = await req.json() as { plan: PlanKey };
    if (!plan || !PLANS[plan]) return fail("Invalid plan");

    const keyId     = Deno.env.get("RAZORPAY_KEY_ID")?.trim();
    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET")?.trim();
    if (!keyId || !keySecret) return fail("Razorpay not configured", 500);

    // Authenticate caller
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return fail("Unauthorized", 401);
    const { data: { user }, error: authErr } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", ""),
    );
    if (authErr || !user) return fail("Unauthorized", 401);

    const planDef = PLANS[plan];

    // ── OPTIMISATION: run DB insert and Razorpay API call in parallel ────────
    // Both operations are independent — no need to wait for the DB row before
    // calling Razorpay, and vice versa.  We use a temporary receipt key and
    // back-fill the razorpay_order_id afterwards in a fire-and-forget update.
    const tempReceipt = `${user.id.slice(0, 8)}-${Date.now()}`;

    const [orderResult, rzpRes] = await Promise.all([
      supabase
        .from("orders")
        .insert({
          user_id: user.id,
          items: [{ name: planDef.name, price: planDef.totalPaise, quantity: 1 }],
          total_amount: planDef.totalPaise / 100,
          currency: "INR",
          status: "pending",
          plan,
        })
        .select("id")
        .single(),
      fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
        },
        body: JSON.stringify({
          amount:   planDef.totalPaise,
          currency: "INR",
          receipt:  tempReceipt,
          notes:    { user_id: user.id, plan },
        }),
      }),
    ]);

    if (orderResult.error) throw new Error(orderResult.error.message);

    if (!rzpRes.ok) {
      const errText = await rzpRes.text();
      let errMsg = errText;
      try {
        const errObj = JSON.parse(errText);
        if (errObj.error?.description) errMsg = errObj.error.description;
      } catch { /* ignore */ }
      if (errMsg.includes("Authentication failed")) {
        throw new Error(`Razorpay API Keys are invalid. (${keyId.substring(0, 6)}...)`);
      }
      throw new Error(`Razorpay order creation failed: ${errMsg}`);
    }

    const rzpOrder = await rzpRes.json() as { id: string; amount: number; currency: string };
    const orderId  = orderResult.data.id;

    // Back-fill the razorpay_order_id — fire-and-forget, not on the critical path
    supabase.from("orders")
      .update({ razorpay_order_id: rzpOrder.id })
      .eq("id", orderId)
      .then(() => {/* intentionally ignored */});

    return ok({
      razorpayOrderId: rzpOrder.id,
      amount:          rzpOrder.amount,
      currency:        rzpOrder.currency,
      keyId,                          // safe — this is the public key
      orderId,
      planName:        planDef.name,
    });
  } catch (err) {
    console.error("[razorpay_create_order]", err);
    return fail(err instanceof Error ? err.message : "Internal error", 500);
  }
});
