import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = "https://cgllthcndpakmetixgyq.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjY0NDk3NywiZXhwIjoyMDk4MjIwOTc3fQ.jU52Lwtzlf2Lkj0TGucJacMFy9zVUQWt7oWcVmSLNR4";
const supabase = createClient(supabaseUrl, supabaseKey);

async function test() {
  const email = "test_rzp3_" + Date.now() + "@example.com";
  await supabase.auth.admin.createUser({ email, password: "password123", email_confirm: true });
  const { data: sessionData } = await supabase.auth.signInWithPassword({
    email, 
    password: "password123"
  });

  const token = sessionData?.session?.access_token;

  const res = await supabase.functions.invoke('razorpay_create_order', {
    body: { plan: "INVALID_PLAN" }, // This will cause fail("Invalid plan", 200)
    headers: { Authorization: `Bearer ${token}` }
  });

  console.log("Res:", res);
}

test();
