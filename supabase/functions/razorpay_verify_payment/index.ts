import { createClient } from "jsr:@supabase/supabase-js@2";
import { createHmac } from "node:crypto";
import { createRateLimiter, rateLimitResponse } from "../_shared/rateLimiter.ts";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type PlanKey = "basic" | "gold" | "premium" | "basic_yearly" | "gold_yearly" | "premium_yearly";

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

  // Rate limit: 10 payment verifications per user/IP per 10 minutes
  const limiter = createRateLimiter(req);
  if (!(await limiter.check("razorpay_verify_payment", 10, 600))) {
    return rateLimitResponse(corsHeaders);
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await req.json() as {
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return fail("Missing required fields");
    }

    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET")?.trim();
    if (!keySecret) return fail("Razorpay not configured", 500);

    // ── Verify HMAC signature ───────────────────────────────────────────────
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSig = createHmac("sha256", keySecret)
      .update(body)
      .digest("hex");

    if (expectedSig !== razorpay_signature) {
      return fail("Invalid payment signature", 400);
    }

    // ── Load order from DB ──────────────────────────────────────────────────
    const { data: order, error: fetchErr } = await supabase
      .from("orders")
      .select("id, status, user_id, plan")
      .eq("razorpay_order_id", razorpay_order_id)
      .single();

    if (fetchErr || !order) return fail("Order not found", 404);
    if (order.status === "completed") {
      return ok({ verified: true, status: "paid", alreadyProcessed: true });
    }

    // ── Mark order completed ────────────────────────────────────────────────
    await supabase.from("orders").update({
      status: "completed",
      completed_at: new Date().toISOString(),
      razorpay_payment_id,
    }).eq("id", order.id).eq("status", "pending");

    // ── Provision subscription ──────────────────────────────────────────────
    const plan = order.plan as PlanKey | null;
    if (plan && order.user_id) {
      // Cancel any existing active subscription
      await supabase.from("subscriptions")
        .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
        .eq("user_id", order.user_id)
        .eq("status", "active");

      const now = new Date();
      const periodEnd = new Date(now);
      const isYearly = plan.endsWith("_yearly");
      if (isYearly) {
        periodEnd.setFullYear(periodEnd.getFullYear() + 1);
      } else {
        periodEnd.setDate(periodEnd.getDate() + 30);
      }

      await supabase.from("subscriptions").insert({
        user_id: order.user_id,
        plan,
        status: "active",
        razorpay_payment_id,
        applications_used: 0,
        bids_used: 0,
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
      });
    }

    return ok({
      verified: true,
      status: "paid",
      plan,
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error("[razorpay_verify_payment]", err);
    return fail(err instanceof Error ? err.message : "Verification failed", 500);
  }
});
