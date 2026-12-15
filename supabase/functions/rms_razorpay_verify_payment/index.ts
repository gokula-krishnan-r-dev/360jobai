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

  const limiter = createRateLimiter(req);
  if (!(await limiter.check("rms_razorpay_verify_payment", 10, 600))) {
    return rateLimitResponse(corsHeaders);
  }

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
    } = await req.json() as {
      razorpay_order_id:  string;
      razorpay_payment_id: string;
      razorpay_signature:  string;
      bookingId?: string;   // supplied by client after creating booking post-payment
    };

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return fail("Missing required fields");
    }

    const keySecret = Deno.env.get("RAZORPAY_KEY_SECRET")?.trim();
    if (!keySecret) return fail("Razorpay not configured", 500);

    // Verify HMAC signature
    const body        = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSig = createHmac("sha256", keySecret).update(body).digest("hex");
    if (expectedSig !== razorpay_signature) {
      return fail("Invalid payment signature", 400);
    }

    // Load RMS order
    const { data: order, error: fetchErr } = await supabase
      .from("rms_orders")
      .select("id, status, booking_id, user_id, total_amount")
      .eq("razorpay_order_id", razorpay_order_id)
      .single();

    if (fetchErr || !order) return fail("Order not found", 404);
    if (order.status === "completed") {
      return ok({ verified: true, status: "paid", alreadyProcessed: true, bookingId: order.booking_id ?? bookingId });
    }

    // Mark order completed (optimistic lock on pending→completed)
    await supabase
      .from("rms_orders")
      .update({
        status:              "completed",
        completed_at:        new Date().toISOString(),
        razorpay_payment_id,
        razorpay_signature,
        booking_id:          bookingId ?? order.booking_id, // link booking if supplied
      })
      .eq("id", order.id)
      .eq("status", "pending");

    // Confirm the booking — prefer body bookingId, fall back to order row
    const finalBookingId = bookingId ?? order.booking_id;
    if (finalBookingId) {
      await supabase
        .from("rms_bookings")
        .update({ status: "confirmed" })
        .eq("id", finalBookingId)
        .eq("status", "pending");
    }

    return ok({
      verified:           true,
      status:             "paid",
      bookingId:          finalBookingId,
      razorpayOrderId:    razorpay_order_id,
      razorpayPaymentId:  razorpay_payment_id,
    });
  } catch (err) {
    console.error("[rms_razorpay_verify_payment]", err);
    return fail(err instanceof Error ? err.message : "Verification failed", 500);
  }
});
