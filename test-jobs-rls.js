import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
// Use ANON key to simulate a public user
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const employer_id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
  const { data, error } = await supabase
    .from('jobs')
    .select('*')
    .eq('employer_id', employer_id)
    .eq('status', 'active');
  console.log("Jobs length via ANON:", data?.length, "Error:", error);
}
run();
