/**
 * Razorpay Webhook Handler
 *
 * Supported events:
 *   payment.captured      → provision subscription (server-authoritative backup)
 *   payment.failed        → mark order failed; expire any pending subscription
 *   subscription.charged  → renew active subscription by 30 days
 *   subscription.cancelled / subscription.expired / subscription.halted
 *                         → expire the matching subscription
 *
 * Security: HMAC-SHA256 of raw body with RAZORPAY_WEBHOOK_SECRET
 * Idempotency: events are logged in webhook_events; duplicates are silently skipped.
 *
 * Register this URL in Razorpay Dashboard → Settings → Webhooks:
 *   https://<project>.supabase.co/functions/v1/razorpay_webhook
 */

import { createClient } from "jsr:@supabase/supabase-js@2";
import { createHmac } from "node:crypto";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

type PlanKey = "basic" | "gold" | "premium" | "basic_yearly" | "gold_yearly" | "premium_yearly";

// ── Response helpers ──────────────────────────────────────────────────────────
function respond(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// ── Signature verification ────────────────────────────────────────────────────
function verifySignature(rawBody: string, signature: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  return expected === signature;
}

// ── Idempotency: log event; returns false if already processed ────────────────
async function logEvent(eventId: string, eventType: string, payload: unknown): Promise<boolean> {
  const { error } = await supabase.from("webhook_events").insert({
    source: "razorpay",
    event_id: eventId,
    event_type: eventType,
    payload,
  });
  // Unique constraint violation → already processed
  if (error?.code === "23505") return false;
  if (error) throw new Error(`Failed to log webhook event: ${error.message}`);
  return true;
}

// ── Event handlers ────────────────────────────────────────────────────────────

/** payment.captured → provision subscription (backup path if verify_payment missed it) */
async function handlePaymentCaptured(payment: Record<string, unknown>): Promise<void> {
  const razorpayOrderId  = payment.order_id  as string | undefined;
  const razorpayPaymentId = payment.id as string | undefined;
  if (!razorpayOrderId || !razorpayPaymentId) return;

  // Load matching order
  const { data: order } = await supabase
    .from("orders")
    .select("id, status, user_id, plan")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (!order || order.status === "completed") return; // already provisioned

  // Mark order completed
  await supabase.from("orders").update({
    status: "completed",
    completed_at: new Date().toISOString(),
    razorpay_payment_id: razorpayPaymentId,
  }).eq("id", order.id).eq("status", "pending");

  // Cancel existing active subscriptions
  await supabase.from("subscriptions")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("user_id", order.user_id)
    .eq("status", "active");

  const now = new Date();
  const periodEnd = new Date(now);
  const isYearly = (order.plan as string)?.endsWith("_yearly");
  if (isYearly) {
    periodEnd.setFullYear(periodEnd.getFullYear() + 1);
  } else {
    periodEnd.setDate(periodEnd.getDate() + 30);
  }

  await supabase.from("subscriptions").insert({
    user_id: order.user_id,
    plan: order.plan as PlanKey,
    status: "active",
    razorpay_payment_id: razorpayPaymentId,
    applications_used: 0,
    bids_used: 0,
    current_period_start: now.toISOString(),
    current_period_end: periodEnd.toISOString(),
  });

  console.log(`[webhook] payment.captured: provisioned subscription for order ${order.id}`);
}

/** payment.failed → mark order failed; expire any open pending subscription for the user */
async function handlePaymentFailed(payment: Record<string, unknown>): Promise<void> {
  const razorpayOrderId = payment.order_id as string | undefined;
  if (!razorpayOrderId) return;

  const { data: order } = await supabase
    .from("orders")
    .select("id, status, user_id")
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();

  if (!order || order.status !== "pending") return;

  await supabase.from("orders")
    .update({ status: "cancelled" })
    .eq("id", order.id)
    .eq("status", "pending");

  console.log(`[webhook] payment.failed: order ${order.id} marked cancelled`);
}

/** subscription.charged → renew the subscription for another 30 days */
async function handleSubscriptionCharged(subscription: Record<string, unknown>, payment: Record<string, unknown> | undefined): Promise<void> {
  const razorpaySubId = subscription.id as string | undefined;
  if (!razorpaySubId) return;

  // Find the subscription by razorpay_subscription_id
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("id, user_id, plan, current_period_end")
    .eq("razorpay_subscription_id", razorpaySubId)
    .eq("status", "active")
    .maybeSingle();

  if (!sub) {
    // May not have razorpay_subscription_id set — log and skip
    console.warn(`[webhook] subscription.charged: no active subscription found for razorpay_subscription_id=${razorpaySubId}`);
    return;
  }

  const now = new Date();
  const prevEnd = sub.current_period_end ? new Date(sub.current_period_end) : now;
  // Extend from previous period end (handles early/late charges gracefully)
  const newEnd = new Date(prevEnd > now ? prevEnd : now);
  const isYearlyRenewal = (sub.plan as string)?.endsWith("_yearly");
  if (isYearlyRenewal) {
    newEnd.setFullYear(newEnd.getFullYear() + 1);
  } else {
    newEnd.setDate(newEnd.getDate() + 30);
  }

  await supabase.from("subscriptions").update({
    status: "active",
    current_period_start: now.toISOString(),
    current_period_end: newEnd.toISOString(),
    applications_used: 0,
    bids_used: 0,
    razorpay_payment_id: payment?.id as string | undefined,
    expired_at: null,
  }).eq("id", sub.id);

  console.log(`[webhook] subscription.charged: renewed sub ${sub.id} until ${newEnd.toISOString()}`);
}

/** subscription.cancelled / subscription.expired / subscription.halted → expire */
async function handleSubscriptionExpired(subscription: Record<string, unknown>): Promise<void> {
  const razorpaySubId = subscription.id as string | undefined;
  if (!razorpaySubId) return;

  await supabase.from("subscriptions")
    .update({ status: "expired", expired_at: new Date().toISOString() })
    .eq("razorpay_subscription_id", razorpaySubId)
    .eq("status", "active");

  console.log(`[webhook] subscription expired: razorpay_subscription_id=${razorpaySubId}`);
}

// ── Main handler ──────────────────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return respond(405, { error: "Method not allowed" });
  }

  const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
  if (!webhookSecret) {
    console.error("[webhook] RAZORPAY_WEBHOOK_SECRET not set");
    return respond(500, { error: "Webhook secret not configured" });
  }

  // Read raw body for signature verification
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";

  if (!verifySignature(rawBody, signature, webhookSecret)) {
    console.warn("[webhook] Invalid signature — rejecting request");
    return respond(400, { error: "Invalid signature" });
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return respond(400, { error: "Invalid JSON payload" });
  }

  const eventId   = event.id   as string | undefined;
  const eventType = event.event as string | undefined;

  if (!eventId || !eventType) {
    return respond(400, { error: "Missing event id or type" });
  }

  // Idempotency check
  let isNew: boolean;
  try {
    isNew = await logEvent(eventId, eventType, event);
  } catch (err) {
    console.error("[webhook] Failed to log event:", err);
    return respond(500, { error: "Database error" });
  }

  if (!isNew) {
    console.log(`[webhook] Duplicate event ${eventId} (${eventType}) — skipping`);
    return respond(200, { status: "duplicate" });
  }

  // Dispatch to handler
  try {
    const payload = (event.payload ?? {}) as Record<string, Record<string, unknown>>;
    const paymentEntity     = payload.payment?.entity     as Record<string, unknown> | undefined;
    const subscriptionEntity = payload.subscription?.entity as Record<string, unknown> | undefined;

    switch (eventType) {
      case "payment.captured":
        if (paymentEntity) await handlePaymentCaptured(paymentEntity);
        break;

      case "payment.failed":
        if (paymentEntity) await handlePaymentFailed(paymentEntity);
        break;

      case "subscription.charged":
        if (subscriptionEntity) await handleSubscriptionCharged(subscriptionEntity, paymentEntity);
        break;

      case "subscription.cancelled":
      case "subscription.expired":
      case "subscription.halted":
      case "subscription.completed":
        if (subscriptionEntity) await handleSubscriptionExpired(subscriptionEntity);
        break;

      default:
        console.log(`[webhook] Unhandled event type: ${eventType}`);
    }

    return respond(200, { status: "ok", event: eventType });
  } catch (err) {
    console.error(`[webhook] Error handling ${eventType}:`, err);
    // Return 500 so Razorpay retries the event
    return respond(500, { error: "Handler error" });
  }
});
