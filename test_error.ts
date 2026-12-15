import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || "https://cgllthcndpakmetixgyq.supabase.co";
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnbGx0aGNuZHBha21ldGl4Z3lxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2NDQ5NzcsImV4cCI6MjA5ODIyMDk3N30.kfSMm3qN_a4_7JAP_zuVyFN3kn48B8q61vZqPkDzup4";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function run() {
  const { data: { user }, error: authErr } = await supabase.auth.signUp({
    email: `ai_test_${Date.now()}@example.com`,
    password: "TestPassword123!",
  });
  const { data: { session } } = await supabase.auth.getSession();
  
  const res = await supabase.functions.invoke("razorpay_create_order", {
    body: { plan: "basic" },
    headers: { Authorization: `Bearer ${session.access_token}` },
  });
  
  if (res.error) {
     console.log("Error Status:", res.error.context?.status);
  } else {
     console.log("Success! Data:", res.data);
  }
}
run();
