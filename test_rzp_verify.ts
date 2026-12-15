import { createClient } from "npm:@supabase/supabase-js@2";
import crypto from "node:crypto";

const supabaseUrl = "https://cgllthcndpakmetixgyq.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjY0NDk3NywiZXhwIjoyMDk4MjIwOTc3fQ.jU52Lwtzlf2Lkj0TGucJacMFy9zVUQWt7oWcVmSLNR4";
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const rzpOrderId = "order_THIFeUVuG9yMVC";
  const rzpPaymentId = "pay_dummy_" + Date.now();
  
  // Create a signature using the live secret
  const secret = "Dk0x66Txe6LO8850butEJBH8";
  const payload = rzpOrderId + "|" + rzpPaymentId;
  const signature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  console.log("Invoking verify Edge Function...");

  const email = "test_rzp_verify_" + Date.now() + "@example.com";
  await supabase.auth.admin.createUser({ email, password: "password123", email_confirm: true });
  const { data: sessionData } = await supabase.auth.signInWithPassword({
    email, 
    password: "password123"
  });

  const token = sessionData?.session?.access_token;
  console.log("Token:", !!token);

  const res = await supabase.functions.invoke('razorpay_verify_payment', {
    body: { 
      razorpay_order_id: rzpOrderId,
      razorpay_payment_id: rzpPaymentId,
      razorpay_signature: signature
    },
    headers: { Authorization: `Bearer ${token}` }
  });

  console.log("Verify Res:", res);
}

test();