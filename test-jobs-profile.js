import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env' });
const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
async function run() {
  const { data } = await supabase
    .from('jobs')
    .select('*, profiles!employer_id(id, full_name, company_name, avatar_url, location)')
    .eq('status', 'active')
    .limit(1);
  console.log("Job data:", JSON.stringify(data, null, 2));
}
run();
