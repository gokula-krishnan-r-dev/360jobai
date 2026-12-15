import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = "https://cgllthcndpakmetixgyq.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjY0NDk3NywiZXhwIjoyMDk4MjIwOTc3fQ.jU52Lwtzlf2Lkj0TGucJacMFy9zVUQWt7oWcVmSLNR4";
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  console.log("Creating dummy user...");
  // 1. Create a dummy user
  const email = "test_rzp2_" + Date.now() + "@example.com";
  const { data: userAuth, error: authErr } = await supabase.auth.admin.createUser({
    email: email,
    password: "password123",
    email_confirm: true,
  });

  console.log("Signing in...");
  const { data: sessionData, error: loginErr } = await supabase.auth.signInWithPassword({
    email: email,
    password: "password123"
  });

  const token = sessionData.session.access_token;
  console.log("Got token! Invoking Edge Function...");

  const res = await fetch("https://cgllthcndpakmetixgyq.supabase.co/functions/v1/razorpay_create_order", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`
    },
    body: JSON.stringify({ plan: "basic" })
  });

  const body = await res.text();
  console.log("Status:", res.status);
  console.log("Body:", body);
}

test();
