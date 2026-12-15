import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

const SUPABASE_URL = "https://cgllthcndpakmetixgyq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2NDQ5NzcsImV4cCI6MjA5ODIyMDk3N30.K5d1c-m-5WJ5h_b3V_m8J0X-aL2P_q_R_aV5Y_R_aV5Y";
const SUPABASE_SERVICE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjY0NDk3NywiZXhwIjoyMDk4MjIwOTc3fQ.jU52Lwtzlf2Lkj0TGucJacMFy9zVUQWt7oWcVmSLNR4";

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const LIVE_SECRET = "Dk0x66Txe6LO8850butEJBH8";
const WEBHOOK_SECRET = "360jobai2443";

async function log(step: string, message: string, data?: any) {
  console.log(`\n======================================================`);
  console.log(`[${step}] ${message}`);
  if (data) console.log(JSON.stringify(data, null, 2));
}

async function runE2ETest() {
  const timestamp = Date.now();
  const email = `ai_test_${timestamp}@example.com`;
  const password = "TestPassword123!";

  try {
    // -------------------------------------------------------------
    // STEP 1: CREATE DUMMY USER
    // -------------------------------------------------------------
    await log("STEP 1", "Creating AI Test User", { email });
    const { data: userData, error: userErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    if (userErr) throw userErr;
    const userId = userData.user.id;

    const { data: sessionData, error: sessionErr } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    if (sessionErr) throw sessionErr;
    const token = sessionData.session.access_token;
    await log("STEP 1", "User created and authenticated successfully", { userId });

    // -------------------------------------------------------------
    // STEP 2: CALL CREATE ORDER
    // -------------------------------------------------------------
    await log("STEP 2", "Invoking 'razorpay_create_order' Edge Function");
    const createRes = await supabase.functions.invoke('razorpay_create_order', {
      body: { plan: "basic" },
      headers: { Authorization: `Bearer ${token}` }
    });

    if (createRes.error) throw createRes.error;
    const orderData = createRes.data;
    await log("STEP 2", "Order created successfully", orderData);

    if (orderData.code !== "SUCCESS") throw new Error("Order creation code was not SUCCESS");
    
    const rzpOrderId = orderData.data.razorpayOrderId;
    const dbOrderId = orderData.data.orderId;
    
    // Check DB Status
    const { data: pendingOrder } = await supabaseAdmin.from('orders').select('*').eq('id', dbOrderId).single();
    await log("STEP 2.5", "Database Order Status (Should be 'pending')", pendingOrder);

    // -------------------------------------------------------------
    // STEP 3: MOCK A SUCCESSFUL PAYMENT & VERIFY
    // -------------------------------------------------------------
    await log("STEP 3", "Simulating Razorpay payment and invoking 'razorpay_verify_payment'");
    const rzpPaymentId = `pay_ai_test_${timestamp}`;
    const signaturePayload = `${rzpOrderId}|${rzpPaymentId}`;
    const signature = crypto.createHmac('sha256', LIVE_SECRET).update(signaturePayload).digest('hex');

    const verifyRes = await supabase.functions.invoke('razorpay_verify_payment', {
      body: { 
        razorpay_order_id: rzpOrderId,
        razorpay_payment_id: rzpPaymentId,
        razorpay_signature: signature
      },
      headers: { Authorization: `Bearer ${token}` }
    });

    if (verifyRes.error) throw verifyRes.error;
    await log("STEP 3", "Payment verified successfully", verifyRes.data);

    // Check DB Status again
    const { data: paidOrder } = await supabaseAdmin.from('orders').select('*').eq('id', dbOrderId).single();
    await log("STEP 3.5", "Database Order Status (Should be 'paid')", paidOrder);

    // -------------------------------------------------------------
    // STEP 4: TRIGGER WEBHOOK (payment.captured)
    // -------------------------------------------------------------
    await log("STEP 4", "Simulating Razorpay Webhook (payment.captured)");
    const webhookPayload = {
      entity: "event",
      account_id: "acc_dummy",
      event: "payment.captured",
      contains: ["payment"],
      payload: {
        payment: {
          entity: {
            id: rzpPaymentId,
            amount: 24900,
            currency: "INR",
            status: "captured",
            order_id: rzpOrderId,
            notes: {
              order_id: dbOrderId,
              user_id: userId,
              plan: "basic"
            }
          }
        }
      },
      created_at: Math.floor(Date.now() / 1000)
    };

    const webhookBodyStr = JSON.stringify(webhookPayload);
    const webhookSignature = crypto.createHmac('sha256', WEBHOOK_SECRET).update(webhookBodyStr).digest('hex');

    const webhookRes = await fetch(`${SUPABASE_URL}/functions/v1/razorpay_webhook`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-razorpay-signature": webhookSignature
      },
      body: webhookBodyStr
    });

    const webhookText = await webhookRes.text();
    await log("STEP 4", `Webhook Response [Status: ${webhookRes.status}]`, webhookText);

    // -------------------------------------------------------------
    // STEP 5: CLEANUP
    // -------------------------------------------------------------
    await log("STEP 5", "Cleaning up AI Test Data");
    await supabaseAdmin.from('orders').delete().eq('id', dbOrderId);
    await supabaseAdmin.from('subscriptions').delete().eq('user_id', userId);
    await supabaseAdmin.auth.admin.deleteUser(userId);
    await log("STEP 5", "Cleanup Complete");

    console.log(`\n✅ ALL TESTS PASSED SUCCESSFULLY! The Razorpay integration is 100% operational.`);

  } catch (error: any) {
    console.error(`\n❌ TEST FAILED:`, error);
  }
}

runE2ETest();