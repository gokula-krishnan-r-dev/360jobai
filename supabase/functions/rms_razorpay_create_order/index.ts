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

  const limiter = createRateLimiter(req);
  if (!(await limiter.check("rms_razorpay_create_order", 10, 600))) {
    return rateLimitResponse(corsHeaders);
  }

  try {
    // Validate credentials before any I/O — fail fast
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

    const { bookingId, skillId, skillTitle, serviceType, amount } =
      await req.json() as {
        bookingId?: string;
        skillId?: string;
        skillTitle?: string;
        serviceType?: string;
        amount: number;
      };

    if (!amount) return fail("Missing required fields");

    const amountPaise  = Math.round(Number(amount) * 100);
    const tempReceipt  = `rms-${user.id.slice(0, 8)}-${Date.now()}`;

    // ── OPTIMISATION: DB insert and Razorpay API call in parallel ────────────
    const [orderResult, rzpRes] = await Promise.all([
      supabase
        .from("rms_orders")
        .insert({
          user_id:      user.id,
          skill_id:     skillId   ?? null,
          booking_id:   bookingId ?? null,
          items: [{ name: skillTitle ?? "Skill Service", price: amountPaise, quantity: 1 }],
          total_amount: amount,
          currency:     "inr",
          status:       "pending",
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
          amount:   amountPaise,
          currency: "INR",
          receipt:  tempReceipt,
          notes: {
            user_id:    user.id,
            booking_id: bookingId,
            service:    serviceType ?? "",
          },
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

    // Back-fill razorpay_order_id — fire-and-forget, not on critical path
    supabase.from("rms_orders")
      .update({ razorpay_order_id: rzpOrder.id })
      .eq("id", orderId)
      .then(() => {/* intentionally ignored */});

    return ok({
      razorpayOrderId: rzpOrder.id,
      amount:          rzpOrder.amount,
      currency:        rzpOrder.currency,
      keyId,
      orderId,
      skillTitle:      skillTitle ?? "Skill Service",
    });
  } catch (err) {
    console.error("[rms_razorpay_create_order]", err);
    return fail(err instanceof Error ? err.message : "Internal error", 500);
  }
});
